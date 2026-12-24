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
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 min
    factoryId: await getCurrentFactoryId(),
    profileId: await getCurrentProfileId(),
    deviceId: await getDeviceId(),
    operationCount: ops.length,
    operations: ops.map(op => ({
      syncId: op.syncId,           // ID único — preservado
      type: op.type,
      payload: op.payload,
      retryCount: op.retryCount,
      lastError: op.lastError,
      createdAt: op.createdAt,     // ordem preservada
      alertSent: op.alertSent,
      dependsOn: op.dependsOn      // dependências entre operações
    }))
  }

  // Serializa + comprime + converte para Base64
  const json = JSON.stringify(exportData)
  const compressedBytes = await gzipCompress(json)  // Uint8Array
  const compressedData = bytesToBase64(compressedBytes)  // Base64 string
  const checksum = await calculateChecksum(json)

  // Envelope final — checksum separado dos dados
  const envelope = {
    encoding: 'gzip+base64',
    compressedData: compressedData,  // Base64 string, não Uint8Array
    checksum: checksum
  }

  return base64Encode(JSON.stringify(envelope))
}

// Helper: converte bytes para Base64
function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
```

**Garantias da exportação:**
- ✅ Preserva todos os IDs (`syncId`)
- ✅ Preserva ordem (`createdAt`)
- ✅ Preserva metadados de retry (`retryCount`, `lastError`)
- ✅ Preserva dependências (`dependsOn`)
- ✅ **NÃO apaga dados originais** — fila permanece no celular antigo
- ✅ Dados binários convertidos explicitamente para Base64
- ✅ Checksum separado dos dados comprimidos
- ✅ Expiração de 10 minutos

---

### Importação (celular novo)

```ts
// Importa fila — idempotente, valida antes de processar
async function importSyncQueue(code: string): Promise<ImportResult> {
  // 1. Decodifica envelope com tratamento de erro
  let envelope: any
  try {
    envelope = JSON.parse(base64Decode(code))
  } catch (e) {
    return { success: false, error: 'Formato inválido — não é um código de exportação' }
  }

  // 2. Valida estrutura do envelope
  if (!envelope || typeof envelope !== 'object') {
    return { success: false, error: 'Envelope inválido' }
  }

  // 3. Valida encoding
  if (envelope.encoding !== 'gzip+base64') {
    return { success: false, error: `Encoding não suportado: ${envelope.encoding}` }
  }

  // 4. Converte Base64 de volta para bytes e descomprime com tratamento de erro
  let json: string
  try {
    const compressedBytes = base64ToBytes(envelope.compressedData)
    json = await gzipDecompress(compressedBytes)
  } catch (e) {
    return { success: false, error: 'Falha ao descomprimir dados' }
  }

  // 5. Valida checksum com tratamento de erro
  let checksumValid = false
  try {
    checksumValid = await calculateChecksum(json) === envelope.checksum
  } catch (e) {
    return { success: false, error: 'Falha ao validar checksum' }
  }

  if (!checksumValid) {
    return { success: false, error: 'Arquivo corrompido — checksum inválido' }
  }

  // 6. Parse do JSON com tratamento de erro
  let data: any
  try {
    data = JSON.parse(json)
  } catch (e) {
    return { success: false, error: 'JSON inválido após descompressão' }
  }

  // 7. Valida estrutura básica do data
  if (!data || typeof data !== 'object') {
    return { success: false, error: 'Dados inválidos' }
  }

  if (data.version !== 1) {
    return { success: false, error: `Versão não suportada: ${data.version}` }
  }

  // 8. Valida operations como array
  if (!Array.isArray(data.operations)) {
    return { success: false, error: 'Operations não é um array válido' }
  }

  // 9. Valida operationCount corresponde ao real
  if (data.operationCount !== data.operations.length) {
    return { success: false, error: `operationCount (${data.operationCount}) não corresponde ao número de operações (${data.operations.length})` }
  }

  // 10. Valida estrutura e campos de cada operação
  const validTypes = ['production_start', 'production_end', 'downtime', 'quality', 'photo']

  for (let i = 0; i < data.operations.length; i++) {
    const op = data.operations[i]
    const opLabel = `operação ${i + 1}`

    // 10a. Valida que op é um objeto válido (não null, não array, não primitivo)
    if (op === null || typeof op !== 'object' || Array.isArray(op)) {
      return { success: false, error: `${opLabel}: deve ser um objeto válido` }
    }

    // 10b. Valida campos obrigatórios presentes
    const requiredFields = ['syncId', 'type', 'payload', 'createdAt']
    for (const field of requiredFields) {
      if (!(field in op)) {
        return { success: false, error: `${opLabel}: campo obrigatório ausente: ${field}` }
      }
    }

    // 10c. Valida tipos dos campos obrigatórios
    if (typeof op.syncId !== 'string' || op.syncId.trim().length === 0) {
      return { success: false, error: `${opLabel}: syncId deve ser string não vazia` }
    }

    if (typeof op.type !== 'string' || !validTypes.includes(op.type)) {
      return { success: false, error: `${opLabel}: type inválido: ${op.type}` }
    }

    if (op.payload === null || typeof op.payload !== 'object' || Array.isArray(op.payload)) {
      return { success: false, error: `${opLabel}: payload deve ser um objeto válido` }
    }

    const createdAtTime = new Date(op.createdAt).getTime()
    if (!Number.isFinite(createdAtTime)) {
      return { success: false, error: `${opLabel}: createdAt deve ser data/timestamp válido` }
    }

    // 10d. Valida campos opcionais se presentes
    if (op.retryCount !== undefined && (!Number.isInteger(op.retryCount) || op.retryCount < 0)) {
      return { success: false, error: `${opLabel}: retryCount deve ser inteiro não negativo` }
    }

    if (op.dependsOn !== undefined && typeof op.dependsOn !== 'string') {
      return { success: false, error: `${opLabel}: dependsOn deve ser string` }
    }
  }

  // 11. Valida syncId duplicados DENTRO do arquivo
  const fileSyncIds = new Set<string>()
  for (const op of data.operations) {
    if (fileSyncIds.has(op.syncId)) {
      return { success: false, error: `syncId duplicado no arquivo: ${op.syncId}` }
    }
    fileSyncIds.add(op.syncId)
  }

  // 12. Valida expiração — data deve ser válida
  const expiresAt = new Date(data.expiresAt)
  if (!Number.isFinite(expiresAt.getTime())) {
    return { success: false, error: 'Data de expiração inválida' }
  }
  if (new Date() > expiresAt) {
    return { success: false, error: 'Código expirado — gere um novo no celular antigo' }
  }

  // 13. Valida identidade — SÓ processa se for o MESMO usuário e MESMA fábrica
  const currentFactoryId = await getCurrentFactoryId()
  const currentProfileId = await getCurrentProfileId()

  if (data.factoryId !== currentFactoryId) {
    return { success: false, error: 'Fábrica diferente — não pode importar' }
  }

  if (data.profileId !== currentProfileId) {
    return { success: false, error: 'Usuário diferente — não pode importar' }
  }

  // 14. Busca operações locais para validação de dependências combinadas
  const localOps = await db.syncQueue.toArray()
  const localSyncIds = new Set(localOps.map(op => op.syncId))

  // 15. Valida dependências — aceita no arquivo OU na fila local
  for (const op of data.operations) {
    // Rejeita autorreferência
    if (op.dependsOn === op.syncId) {
      return { success: false, error: `Autorreferência detectada: ${op.syncId}` }
    }

    // Aceita dependência se existe no arquivo OU na fila local
    if (op.dependsOn) {
      const existsInFile = fileSyncIds.has(op.dependsOn)
      const existsLocally = localSyncIds.has(op.dependsOn)

      if (!existsInFile && !existsLocally) {
        return { success: false, error: `Dependência não encontrada: ${op.dependsOn}` }
      }
    }
  }

  // 16. Detecta ciclos COMBINADOS (arquivo + fila local)
  const hasCycle = detectDependencyCyclesCombined(data.operations, localOps)
  if (hasCycle) {
    return { success: false, error: 'Ciclo de dependências detectado (arquivo + fila local)' }
  }

  // 17. Ordena operações: dependências antes dos dependentes (topological sort)
  const sortedOps = topologicalSort(data.operations, localOps)
  if (!sortedOps) {
    return { success: false, error: 'Falha ao ordenar dependências' }
  }

  // 18. Importa idempotentemente em transação única, na ordem correta
  let imported = 0
  let skipped = 0

  await db.transaction('rw', db.syncQueue, async () => {
    for (const op of sortedOps) {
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

  // 19. NÃO processa automaticamente — retorna resumo
  return {
    success: true,
    imported,
    skipped,
    totalOperations: data.operationCount,
    message: `${imported} operações importadas. Revise antes de sincronizar.`
  }
}

// Helper: detecta ciclos combinando operações do arquivo e da fila local
function detectDependencyCyclesCombined(
  fileOps: Operation[], 
  localOps: Operation[]
): boolean {
  // Constrói grafo combinado
  const graph = new Map<string, string[]>()
  const allOps = [...fileOps, ...localOps]

  for (const op of allOps) {
    if (op.dependsOn) {
      if (!graph.has(op.syncId)) graph.set(op.syncId, [])
      graph.get(op.syncId)!.push(op.dependsOn)
    }
  }

  const visited = new Set<string>()
  const recursionStack = new Set<string>()

  function hasCycle(node: string): boolean {
    if (recursionStack.has(node)) return true
    if (visited.has(node)) return false

    visited.add(node)
    recursionStack.add(node)

    const deps = graph.get(node) || []
    for (const dep of deps) {
      if (hasCycle(dep)) return true
    }

    recursionStack.delete(node)
    return false
  }

  // Verifica ciclos começando de todas as operações do arquivo
  for (const op of fileOps) {
    if (hasCycle(op.syncId)) return true
  }

  return false
}

// Helper: ordena topologicamente — dependências antes dos dependentes
function topologicalSort(
  fileOps: Operation[], 
  localOps: Operation[]
): Operation[] | null {
  const allOps = new Map<string, Operation>()
  const inDegree = new Map<string, number>()
  const adjacency = new Map<string, string[]>()

  // Inicializa com operações do arquivo
  for (const op of fileOps) {
    allOps.set(op.syncId, op)
    inDegree.set(op.syncId, 0)
  }

  // Constrói grafo de dependências
  for (const op of fileOps) {
    if (op.dependsOn) {
      // Se a dependência está no arquivo, adiciona aresta
      if (allOps.has(op.dependsOn)) {
        if (!adjacency.has(op.dependsOn)) adjacency.set(op.dependsOn, [])
        adjacency.get(op.dependsOn)!.push(op.syncId)
        inDegree.set(op.syncId, (inDegree.get(op.syncId) || 0) + 1)
      }
      // Se está só na fila local, não precisa ordenar (já existe)
    }
  }

  // Kahn's algorithm — fila de nós sem dependências
  const queue: string[] = []
  for (const [syncId, degree] of inDegree) {
    if (degree === 0) queue.push(syncId)
  }

  const result: Operation[] = []

  while (queue.length > 0) {
    const current = queue.shift()!
    const op = allOps.get(current)
    if (op) result.push(op)

    const dependents = adjacency.get(current) || []
    for (const dependent of dependents) {
      const newDegree = (inDegree.get(dependent) || 0) - 1
      inDegree.set(dependent, newDegree)
      if (newDegree === 0) queue.push(dependent)
    }
  }

  // Se não processou todas, há ciclo (não deveria chegar aqui após validação)
  if (result.length !== fileOps.length) return null

  return result
}

// Helper: converte Base64 para bytes
function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

// Helper: detecta ciclos em grafo de dependências
function detectDependencyCycles(operations: Operation[]): boolean {
  const graph = new Map<string, string[]>()
  const visited = new Set<string>()
  const recursionStack = new Set<string>()

  for (const op of operations) {
    if (op.dependsOn) {
      if (!graph.has(op.syncId)) graph.set(op.syncId, [])
      graph.get(op.syncId)!.push(op.dependsOn)
    }
  }

  function hasCycle(node: string): boolean {
    if (recursionStack.has(node)) return true
    if (visited.has(node)) return false

    visited.add(node)
    recursionStack.add(node)

    const deps = graph.get(node) || []
    for (const dep of deps) {
      if (hasCycle(dep)) return true
    }

    recursionStack.delete(node)
    return false
  }

  for (const op of operations) {
    if (hasCycle(op.syncId)) return true
  }

  return false
}
```

**Garantias da importação:**
- ✅ **Idempotente** — ignora `syncId` já existentes
- ✅ **Valida checksum** — rejeita arquivo corrompido
- ✅ **Valida versão** — rejeita formato desconhecido
- ✅ **Valida expiração** — rejeita data inválida ou expirada
- ✅ **Valida encoding** — só aceita `gzip+base64`
- ✅ **Valida identidade** — só mesmo usuário + mesma fábrica
- ✅ **Valida dependências** — aceita no arquivo OU na fila local
- ✅ **Rejeita autorreferências** — `dependsOn === syncId`
- ✅ **Rejeita ciclos** — detecta dependências circulares
- ✅ **Transação única** — importa tudo ou nada
- ✅ **NÃO processa automaticamente** — aguarda confirmação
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
| Formato inválido | ✅ Rejeita | "Não é um código de exportação" |
| Encoding incorreto | ✅ Rejeita | "Encoding não suportado" |
| Checksum inválido | ✅ Rejeita | "Arquivo corrompido" |
| Versão desconhecida | ✅ Rejeita | "Formato não suportado" |
| Data de expiração inválida | ✅ Rejeita | "Data de expiração inválida" |
| Código expirado | ✅ Rejeita | "Código expirado — gere um novo" |
| Fábrica diferente | ✅ Rejeita | "Dados de outra fábrica" |
| Usuário diferente | ✅ Rejeita | "Dados de outro usuário" |
| Autorreferência | ✅ Rejeita | "Autorreferência detectada" |
| Dependência não encontrada | ✅ Rejeita | "Dependência não encontrada" |
| Ciclo de dependências | ✅ Rejeita | "Ciclo de dependências detectado" |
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
