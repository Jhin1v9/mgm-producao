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
    version: 1,                    // versão do formato
    exportedAt: new Date().toISOString(),
    factoryId: await getCurrentFactoryId(),  // validação de fábrica
    profileId: await getCurrentProfileId(),  // validação de usuário
    deviceId: await getDeviceId(),
    operationCount: ops.length,
    operations: ops.map(op => ({
      syncId: op.syncId,           // ID único — preservado
      type: op.type,
      payload: op.payload,
      retryCount: op.retryCount, // metadados de retry
      lastError: op.lastError,
      createdAt: op.createdAt,   // ordem preservada
      alertSent: op.alertSent
    }))
  }

  // Serializa + comprime + checksum
  const json = JSON.stringify(exportData)
  const compressed = await gzipCompress(json)
  const checksum = await calculateChecksum(json)

  return base64Encode(compressed + '|' + checksum)
}
```

**Garantias da exportação:**
- ✅ Preserva todos os IDs (`syncId`)
- ✅ Preserva ordem (`createdAt`)
- ✅ Preserva metadados de retry (`retryCount`, `lastError`)
- ✅ **NÃO apaga dados originais** — fila permanece no celular antigo
- ✅ Inclui checksum de integridade
- ✅ Inclui `factoryId` e `profileId` para validação

---

### Importação (celular novo)

```ts
// Importa fila — idempotente, valida antes de processar
async function importSyncQueue(code: string): Promise<ImportResult> {
  // 1. Decodifica e valida checksum
  const decoded = base64Decode(code)
  const [compressed, checksum] = decoded.split('|')
  const json = await gzipDecompress(compressed)

  if (await calculateChecksum(json) !== checksum) {
    return { success: false, error: 'Arquivo corrompido — checksum inválido' }
  }

  const data = JSON.parse(json)

  // 2. Valida versão do formato
  if (data.version !== 1) {
    return { success: false, error: `Versão não suportada: ${data.version}` }
  }

  // 3. Valida identidade — SÓ processa se for o MESMO usuário e MESMA fábrica
  const currentFactoryId = await getCurrentFactoryId()
  const currentProfileId = await getCurrentProfileId()

  if (data.factoryId !== currentFactoryId) {
    return { success: false, error: 'Fábrica diferente — não pode importar' }
  }

  if (data.profileId !== currentProfileId) {
    return { success: false, error: 'Usuário diferente — não pode importar' }
  }

  // 4. Importa idempotentemente — ignora duplicatas por syncId
  let imported = 0
  let skipped = 0

  for (const op of data.operations) {
    const exists = await db.syncQueue.get(op.syncId)
    if (exists) {
      skipped++  // já existe — não duplica
      continue
    }

    await db.syncQueue.add({
      ...op,
      importedAt: new Date().toISOString(),  // marca como importado
      originalDeviceId: data.deviceId        // rastreabilidade
    })
    imported++
  }

  // 5. NÃO processa automaticamente — retorna resumo e aguarda confirmação
  return {
    success: true,
    imported,
    skipped,
    totalOperations: data.operationCount,
    message: `${imported} operações importadas. Revise antes de sincronizar.`
  }
}

// Processamento manual após revisão
async function confirmAndSync(): Promise<void> {
  await syncEngine.processQueue()
}
```

**Garantias da importação:**
- ✅ **Idempotente** — ignora `syncId` já existentes
- ✅ **Valida checksum** — rejeita arquivo corrompido
- ✅ **Valida versão** — rejeita formato desconhecido
- ✅ **Valida identidade** — só importa se MESMO usuário + MESMA fábrica
- ✅ **Preserva ordem** — `createdAt` mantido
- ✅ **NÃO processa automaticamente** — aguarda confirmação do usuário
- ✅ **NÃO apaga originais** — celular antigo mantém dados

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
