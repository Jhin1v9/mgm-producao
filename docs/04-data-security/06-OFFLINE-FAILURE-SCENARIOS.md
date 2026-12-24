# 06-OFFLINE-FAILURE-SCENARIOS.md — Cenários de Falha Offline

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Filosofia

Falha offline NÃO é exceção — é o modo normal de operação. O sistema deve se comportar previsivelmente em TODOS esses cenários.

---

## Cenário 1: App fecha com produção ativa

**Situação:** Operário inicia produção, app fecha (bateria, crash, telefonema).

**Comportamento esperado:**
1. Produção fica gravada no IndexedDB com `status: 'em_producao'`
2. Ao reabrir o app, detecta produção ativa não finalizada
3. Mostra tela "Produção em andamento — continuar ou finalizar?"
4. Se operário não finalizar em 4h (BR-PROD-004), auto-finaliza com `needs_review`

**Implementação:**

```ts
// Ao abrir o app
onMounted(async () => {
  const active = await db.productions
    .where('status')
    .equals('em_producao')
    .first()

  if (active) {
    // Verifica timeout de 4h
    const elapsed = Date.now() - new Date(active.startTime).getTime()
    if (elapsed > 4 * 60 * 60 * 1000) {
      await autoFinalize(active, 'timeout')
    } else {
      router.push('/production/active')  // retoma onde parou
    }
  }
})
```

---

## Cenário 2: Sync falha repetidamente (servidor fora)

**Situação:** Supabase fora do ar por 2h. Operário continua produzindo.

**Comportamento esperado:**
1. Badge mostra "15 registros pendentes" (contagem cresce)
2. Retry automático a cada 1min, 2min, 4min, 8min, 16min (backoff)
3. Após 5 tentativas por operação, marca `needs_review` mas CONTINUA tentando
4. Quando servidor volta, sync em lote recupera tudo

**Limite de segurança:** se fila > 200 operações, avisar operário "Muitos registros pendentes — verifique conexão"

---

## Cenário 3: Dois operários escaneiam o mesmo device (offline)

**Situação:** Device DISP-042 pendente. Operário A escaneia (offline), inicia produção. Operário B escaneia (offline), inicia também.

**Comportamento esperado:**
1. Ambos gravam localmente (não há como saber do outro offline)
2. Primeiro a sincronizar grava no servidor
3. Segundo a sincronizar: Edge Function detecta conflito (device já `em_producao`)
4. Resposta: `{status: 'conflict', conflictWith: 'operator_name'}`
5. Client marca registro local como `needs_review`
6. Admin vê no dashboard e resolve manualmente

**Edge Function:**

```ts
// Dentro de sync-batch, ao processar production_start:
const { data: existing } = await supabase
  .from('production_records')
  .select('id, operator_id, profiles(full_name)')
  .eq('device_id', deviceId)
  .is('end_time', null)
  .single()

if (existing) {
  return {
    syncId,
    status: 'conflict',
    error: `Device já em produção por ${existing.profiles.full_name}`,
    needsReview: true
  }
}
```

---

## Cenário 4: Operário troca de celular

**Situação:** Celular quebrado, operário pega outro.

**Comportamento esperado:**
1. Novo celular = IndexedDB vazio = nenhuma produção pendente local
2. Login funciona normalmente
3. **Recuperação de emergência:** exportar fila do celular antigo, importar no novo

> **Nota:** A troca de celular é **recuperação de emergência**, não mecanismo principal de sync. O sync normal deve ser frequente o suficiente para que a janela de perda seja mínima.

---

### Exportação (celular antigo)

```ts
// Gera código compacto da fila pendente — NÃO apaga dados originais
async function exportSyncQueue(): Promise<string> {
  const ops = await db.syncQueue.orderBy('createdAt').toArray()

  if (ops.length === 0) {
    throw new Error('Nenhuma operação pendente para exportar')
  }

  // Metadados de validação
  const exportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutos
    factoryId: await getCurrentFactoryId(),
    profileId: await getCurrentProfileId(),
    deviceId: await getDeviceId(),
    operationCount: ops.length,
    operations: ops.map(op => ({
      syncId: op.syncId,
      type: op.type,
      payload: op.payload,
      retryCount: op.retryCount,
      lastError: op.lastError,
      createdAt: op.createdAt,
      alertSent: op.alertSent,
      // Preservar dependências se existirem
      dependsOn: op.dependsOn || null  // syncId da operação anterior, se houver
    }))
  }

  // Serializa o envelope completo
  const json = JSON.stringify(exportData)
  const checksum = await calculateChecksum(json)

  // Envelope com campos separados — NÃO concatena binário com texto
  const envelope = {
    version: 1,
    compressedData: await gzipCompress(json),  // dados comprimidos
    checksum: checksum,                         // checksum separado
    encoding: 'gzip+base64'
  }

  return base64Encode(JSON.stringify(envelope))
}
```

**Garantias da exportação:**
- ✅ Preserva todos os IDs (`syncId`)
- ✅ Preserva ordem (`createdAt`)
- ✅ Preserva dependências (`dependsOn`)
- ✅ Preserva metadados de retry (`retryCount`, `lastError`)
- ✅ **NÃO apaga dados originais** — fila permanece no celular antigo
- ✅ Inclui checksum de integridade
- ✅ Inclui `expiresAt` (10 minutos)
- ✅ Inclui `factoryId` e `profileId` para validação

---

### Importação (celular novo)

```ts
interface ImportResult {
  success: boolean
  imported?: number
  skipped?: number
  totalOperations?: number
  error?: string
  message?: string
}

// Importa fila — idempotente, valida TUDO antes de escrever
async function importSyncQueue(code: string): Promise<ImportResult> {
  // ═══════════════════════════════════════════════════════════
  // FASE 1: DECODIFICAÇÃO E VALIDAÇÃO ESTRUTURAL
  // ═══════════════════════════════════════════════════════════

  let envelope: any
  try {
    envelope = JSON.parse(base64Decode(code))
  } catch {
    return { success: false, error: 'Código inválido — não é um envelope válido' }
  }

  // Valida estrutura do envelope
  if (!envelope.version || !envelope.compressedData || !envelope.checksum) {
    return { success: false, error: 'Envelope incompleto — campos obrigatórios ausentes' }
  }

  if (envelope.version !== 1) {
    return { success: false, error: `Versão do envelope não suportada: ${envelope.version}` }
  }

  // ═══════════════════════════════════════════════════════════
  // FASE 2: DECOMPRESSÃO E VALIDAÇÃO DE INTEGRIDADE
  // ═══════════════════════════════════════════════════════════

  let data: any
  try {
    const json = await gzipDecompress(envelope.compressedData)

    // Valida checksum ANTES de parsear
    if (await calculateChecksum(json) !== envelope.checksum) {
      return { success: false, error: 'Checksum inválido — arquivo corrompido ou alterado' }
    }

    data = JSON.parse(json)
  } catch {
    return { success: false, error: 'Falha ao descomprimir — dados corrompidos' }
  }

  // ═══════════════════════════════════════════════════════════
  // FASE 3: VALIDAÇÃO SEMÂNTICA COMPLETA (antes de escrever)
  // ═══════════════════════════════════════════════════════════

  // 3.1: Valida metadados obrigatórios
  if (!data.version || !data.exportedAt || !data.expiresAt || !data.factoryId || !data.profileId) {
    return { success: false, error: 'Metadados obrigatórios ausentes' }
  }

  if (data.version !== 1) {
    return { success: false, error: `Versão do formato não suportada: ${data.version}` }
  }

  // 3.2: Valida expiração (10 minutos)
  const now = new Date()
  const expiresAt = new Date(data.expiresAt)
  if (now > expiresAt) {
    const expiredMinutes = Math.floor((now.getTime() - expiresAt.getTime()) / 60000)
    return { success: false, error: `Código expirado há ${expiredMinutes} minutos — gere um novo` }
  }

  // 3.3: Valida identidade — SÓ processa se for o MESMO usuário e MESMA fábrica
  const currentFactoryId = await getCurrentFactoryId()
  const currentProfileId = await getCurrentProfileId()

  if (data.factoryId !== currentFactoryId) {
    return { success: false, error: 'Fábrica diferente — não pode importar dados de outra fábrica' }
  }

  if (data.profileId !== currentProfileId) {
    return { success: false, error: 'Usuário diferente — não pode importar dados de outro usuário' }
  }

  // 3.4: Valida operationCount
  if (!Array.isArray(data.operations) || data.operations.length !== data.operationCount) {
    return { 
      success: false, 
      error: `operationCount (${data.operationCount}) não corresponde ao número real de operações (${data.operations?.length || 0})` 
    }
  }

  // 3.5: Valida TODAS as operações antes de importar
  const seenSyncIds = new Set<string>()
  const validationErrors: string[] = []

  for (let i = 0; i < data.operations.length; i++) {
    const op = data.operations[i]
    const prefix = `Operação ${i + 1}:`

    // Campos obrigatórios
    if (!op.syncId || typeof op.syncId !== 'string') {
      validationErrors.push(`${prefix} syncId ausente ou inválido`)
    }
    if (!op.type || typeof op.type !== 'string') {
      validationErrors.push(`${prefix} type ausente ou inválido`)
    }
    if (!op.payload || typeof op.payload !== 'object') {
      validationErrors.push(`${prefix} payload ausente ou inválido`)
    }
    if (typeof op.retryCount !== 'number') {
      validationErrors.push(`${prefix} retryCount deve ser número`)
    }
    if (!op.createdAt || isNaN(new Date(op.createdAt).getTime())) {
      validationErrors.push(`${prefix} createdAt inválido`)
    }

    // syncId único dentro do arquivo
    if (op.syncId && seenSyncIds.has(op.syncId)) {
      validationErrors.push(`${prefix} syncId duplicado no arquivo: ${op.syncId}`)
    }
    seenSyncIds.add(op.syncId)

    // Valida dependência se existir
    if (op.dependsOn !== null && op.dependsOn !== undefined) {
      if (typeof op.dependsOn !== 'string') {
        validationErrors.push(`${prefix} dependsOn deve ser string ou null`)
      } else if (!data.operations.some((o: any) => o.syncId === op.dependsOn)) {
        validationErrors.push(`${prefix} dependência não encontrada: ${op.dependsOn}`)
      }
    }
  }

  // Se qualquer operação for inválida, rejeita o arquivo INTEIRO
  if (validationErrors.length > 0) {
    return { 
      success: false, 
      error: `Arquivo inválido — ${validationErrors.length} erro(s) encontrado(s)`,
      details: validationErrors.slice(0, 5)  // mostra até 5 erros
    }
  }

  // ═══════════════════════════════════════════════════════════
  // FASE 4: IMPORTAÇÃO EM TRANSAÇÃO ÚNICA (atomicidade)
  // ═══════════════════════════════════════════════════════════

  let imported = 0
  let skipped = 0

  try {
    await db.transaction('rw', db.syncQueue, async () => {
      for (const op of data.operations) {
        const exists = await db.syncQueue.get(op.syncId)
        if (exists) {
          skipped++
          continue
        }

        await db.syncQueue.add({
          ...op,
          importedAt: new Date().toISOString(),
          originalDeviceId: data.deviceId
        })
        imported++
      }
    })
  } catch (err) {
    // Falha na transação — NENHUMA operação foi importada
    return { 
      success: false, 
      error: 'Falha na importação — nenhuma operação foi importada. Tente novamente.' 
    }
  }

  // ═══════════════════════════════════════════════════════════
  // FASE 5: RETORNO — NÃO processa automaticamente
  // ═══════════════════════════════════════════════════════════

  return {
    success: true,
    imported,
    skipped,
    totalOperations: data.operationCount,
    message: `${imported} operações importadas, ${skipped} já existiam. Revise antes de sincronizar.`
  }
}

// Processamento manual após revisão do usuário
async function confirmAndSync(): Promise<void> {
  // Usuário confirma que revisou os dados importados
  await syncEngine.processQueue()
}
```

**Garantias da importação:**
- ✅ **Atomicidade** — transação única IndexedDB, tudo ou nada
- ✅ **Validação integral** — todos os campos antes de escrever
- ✅ **Idempotente** — ignora `syncId` já existentes
- ✅ **Valida checksum** — rejeita arquivo corrompido ou alterado
- ✅ **Valida expiração** — rejeita código com mais de 10 minutos
- ✅ **Valida identidade** — só mesmo usuário + mesma fábrica
- ✅ **Valida dependências** — `dependsOn` deve existir no arquivo
- ✅ **Valida operationCount** — deve corresponder ao número real
- ✅ **NÃO processa automaticamente** — aguarda confirmação
- ✅ **NÃO apaga originais** — celular antigo mantém dados

---

### Limitação de segurança: checksum não é autenticação

> **Nota importante:** SHA-256 detecta corrupção acidental, mas **não impede adulteração intencional**. Um atacante pode modificar o conteúdo e recalcular o checksum.

**Mitigações adicionais:**
- Validação rigorosa de identidade (`factoryId`, `profileId`) no servidor
- Idempotência no servidor via `UNIQUE(sync_id)` no PostgreSQL
- Autorização verificada no Edge Function (não só no cliente)
- Registro de auditoria de operações importadas

---

---

### UI do fluxo de recuperação

```
┌─────────────────────────┐
│  RECUPERAR DADOS        │
│                         │
│  Celular antigo tem     │
│  X registros pendentes  │
│                         │
│  [GERAR CÓDIGO]         │  ← mostra QR ou código texto
│                         │
│  ─── ou ───             │
│                         │
│  [DIGITAR CÓDIGO]       │  ← no celular novo
│                         │
│  ⚠️ Código expira em    │
│     10 minutos          │
└─────────────────────────┘
```

---

### Matriz de validação

| Validação | Falha segura? | Mensagem |
|---|---|---|
| Checksum inválido | ✅ Rejeita | "Arquivo corrompido" |
| Versão desconhecida | ✅ Rejeita | "Formato não suportado" |
| Fábrica diferente | ✅ Rejeita | "Dados de outra fábrica" |
| Usuário diferente | ✅ Rejeita | "Dados de outro usuário" |
| syncId duplicado | ✅ Ignora | (conta como skipped) |
| Operação corrompida | ✅ Rejeita arquivo inteiro | "Dados inválidos" |

---

## Cenário 5: Foto grande demais para upload

**Situação:** Operário tira foto de 12MB. Rede 3G lenta. Upload trava.

**Comportamento esperado:**
1. Client comprime foto para < 2MB antes de enviar (canvas API)
2. Se ainda assim falhar, foto fica no IndexedDB e retry depois
3. Se retry falhar 5x, envia registro SEM foto e marca `needs_review` com "foto pendente"

```ts
async function compressPhoto(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!

  // Redimensiona para max 1280px
  const scale = Math.min(1, 1280 / Math.max(img.width, img.height))
  canvas.width = img.width * scale
  canvas.height = img.height * scale

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  return new Promise(resolve => 
    canvas.toBlob(resolve, 'image/jpeg', 0.8)
  )
}
```

---

## Cenário 6: Relógio do celular errado

**Situação:** Celular do operário com data/hora errada (ex: 2025 em vez de 2026).

**Comportamento esperado:**
1. Client envia `startTime` local
2. Edge Function valida: se `startTime` > server_now + 5min → rejeita, usa server_now
3. Se `startTime` < server_now - 1 dia → flag `needs_review` (possível fraude ou erro)
4. Resposta inclui `serverTime` para client corrigir drift

---

## Cenário 7: App atualiza (nova versão) com fila pendente

**Situação:** Nova versão do PWA deployada. Service worker atualiza. Operário tinha 10 registros na fila.

**Comportamento esperado:**
1. IndexedDB persiste entre versões (não é limpo por update do SW)
2. Novo código pode ter schema de DB diferente → Dexie version bump com upgrade function
3. Fila de sync é processada pelo novo código

```ts
// db/schema.ts — versionamento do Dexie
this.version(2).stores({
  productions: 'syncId, deviceId, operatorId, startTime, synced, status'
}).upgrade(tx => {
  // Migra dados da v1 pra v2
  return tx.table('productions').toCollection().modify(record => {
    record.status = record.status || 'em_producao'
  })
})
```

---

## Matriz de cenários × comportamento

| Cenário | Dados perdidos? | Intervenção manual? | Prioridade |
|---|---|---|---|
| App fecha | Não | Não (auto-resume) | Alta |
| Servidor fora | Não | Não (retry) | Alta |
| Conflito 2 operários | Não | Sim (Admin resolve) | Alta |
| Troca de celular | Possível (não syncado) | Não | Média |
| Foto grande | Não (comprime) | Talvez (foto pendente) | Média |
| Relógio errado | Não | Talvez (review) | Média |
| Update do app | Não | Não | Alta |

*Próximo documento: `07-DATA-MIGRATIONS.md`*
