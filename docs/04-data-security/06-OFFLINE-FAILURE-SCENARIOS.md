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
1. Novo celular = IndexedDB vazio = nenhuma produção pendente
2. Login funciona normalmente
3. **Produções não sincronizadas do celular antigo estão perdidas** (limitação conhecida)

**Mitigação (fase 2):** sync mais agressivo (toda vez que online, não só ao reconectar). Com sync frequente, janela de perda é pequena.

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
