# 05-API-CONTRACTS.md — Contratos de API

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Convenções

- Base URL: `https://{project}.supabase.co/functions/v1/`
- Auth: `Authorization: Bearer {anon_key}` (client) ou service role (server)
- Content-Type: `application/json`
- Erros: `{error: string, code: string}` com HTTP status apropriado
- Timestamps: ISO 8601 UTC
- IDs: UUID v4

---

## POST /login-operator

**Request:**
```json
{
  "matricula": "0801",
  "pin": "1234",
  "deviceFingerprint": "a1b2c3d4..."
}
```

**Response 200:**
```json
{
  "session": {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "eyJhbGciOi...",
    "expires_in": 3600,
    "expires_at": 1703500800
  },
  "profile": {
    "id": "uuid",
    "matricula": "0801",
    "fullName": "Juan García",
    "role": "OPERARIO",
    "factory": {
      "id": "uuid",
      "name": "MGM-1"
    }
  },
  "webauthnChallenge": null
}
```

**Response 401:**
```json
{ "error": "Matrícula o PIN incorrectos", "code": "INVALID_CREDENTIALS", "attemptsRemaining": 3 }
```

**Response 423:**
```json
{ "error": "Cuenta bloqueada temporalmente", "code": "PIN_LOCKED", "retryAfter": 900 }
```

---

## POST /register-production

**Request:**
```json
{
  "syncId": "uuid-único-por-operação",
  "deviceQr": "DISP-042",
  "cellId": "uuid",
  "photo": "base64-da-foto",
  "quantity": 10,
  "startTime": "2026-12-21T10:30:00Z",
  "endTime": "2026-12-21T10:47:00Z"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "syncId": "uuid-único-por-operação",
  "status": "confirmed",
  "oeeImpact": {
    "availability": 0.9375,
    "performance": 0.9333
  }
}
```

**Response 409 (idempotência):**
```json
{
  "id": "uuid-original",
  "syncId": "uuid-único-por-operação",
  "status": "duplicate_ignored"
}
```

**Response 422 (validação):**
```json
{
  "error": "Validación fallida",
  "code": "VALIDATION_ERROR",
  "details": [
    { "field": "photo", "message": "Foto obligatoria" },
    { "field": "quantity", "message": "Cantidad debe ser > 0" }
  ]
}
```

---

## POST /sync-batch

**Request:**
```json
{
  "operations": [
    {
      "syncId": "uuid-1",
      "type": "production",
      "payload": { "...": "mesmo formato do register-production" }
    },
    {
      "syncId": "uuid-2",
      "type": "downtime_start",
      "payload": { "cellId": "uuid", "reason": "Falha" }
    }
  ]
}
```

**Response 200:**
```json
{
  "results": [
    { "syncId": "uuid-1", "status": "confirmed", "recordId": "uuid" },
    { "syncId": "uuid-2", "status": "confirmed", "recordId": "uuid" },
    { "syncId": "uuid-3", "status": "duplicate_ignored" },
    { "syncId": "uuid-4", "status": "error", "error": "Device not available" }
  ]
}
```

**Regras:**
- Processamento atômico por operação (uma falha não bloqueia as outras)
- Idempotência garantida por syncId (unique constraint no banco)
- Máximo 50 operações por batch

---

## GET /calculate-oee

**Request:**
```
GET /calculate-oee?factoryId=uuid&start=2026-12-21T00:00:00Z&end=2026-12-21T23:59:59Z
```

**Response 200:**
```json
{
  "period": { "start": "...", "end": "..." },
  "oee": 0.875,
  "availability": 0.9375,
  "performance": 0.9333,
  "quality": 1.0,
  "byHour": [
    { "hour": "2026-12-21T06:00:00Z", "oee": 0.92, "production": 12 },
    { "hour": "2026-12-21T07:00:00Z", "oee": 0.85, "production": 11 }
  ],
  "byCell": [
    { "cellId": "uuid", "cellName": "CÉLULA-03", "oee": 0.89 }
  ]
}
```

---

## POST /register-defect

**Request:**
```json
{
  "syncId": "uuid-único",
  "tableId": "uuid-da-mesa",
  "pieceType": "ALSINA",
  "reasonCode": "SOLD_FRIA",
  "description": "Solda não penetrou no canto direito",
  "photo": "base64-da-foto",
  "timestamp": "2026-12-21T14:32:00Z"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "syncId": "uuid-único",
  "status": "confirmed",
  "notified": true
}
```

**Notifica via Realtime:** canal `defects` recebe evento `new_defect`.

---

## GET /smart-shortcuts

**Request:**
```
GET /smart-shortcuts?pieceType=ALSINA&factoryId=uuid
```

**Response 200:**
```json
{
  "pieceType": "ALSINA",
  "shortcuts": [
    { "reasonCode": "SOLD_FRIA", "label": "Solda fria", "occurrences": 45 },
    { "reasonCode": "POROSIDAD", "label": "Porosidad", "occurrences": 32 },
    { "reasonCode": "SALPICADURA", "label": "Salpicadura", "occurrences": 18 }
  ]
}
```

---

## GET /problem-reasons

**Request:**
```
GET /problem-reasons?factoryId=uuid&search=solda
```

**Response 200:**
```json
{
  "reasons": [
    {
      "code": "SOLD_FRIA",
      "label": "Solda fria",
      "description": "Solda sem penetração completa",
      "examplePhotoUrl": "https://...signed-url...",
      "occurrences": 45
    }
  ]
}
```

---

## POST /create-piece

**Autorização (decisão owner 2026-12-24):**
| Papel | Pode criar? |
|---|---|
| OPERARIO | ✅ Sim |
| SOLDADOR | ✅ Sim |
| CHEFE_FABRICA | ✅ Sim |
| OWNER | ✅ Sim |
| SUPERVISOR | ❌ Não (sem decisão expressa) |
| MANTIMENTO | ❌ Não |

**Regras:**
- Criação imediata, sem aprovação prévia
- `created_by` = auth.uid(), `created_at` = now()
- Isolamento por factory_id
- Validação no backend (RLS policy), não só na UI
- NÃO concede permissões de edição/exclusão/admin automaticamente

**Request:**
```json
{
  "syncId": "uuid",
  "name": "ALSINA",
  "photo": "base64",
  "projectFile": "base64 (opcional)",
  "targetQuantity": 8000,
  "details": "texto opcional"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "syncId": "uuid",
  "status": "created",
  "name": "ALSINA"
}
```

---

## POST /create-utillaje

**Request:**
```json
{
  "syncId": "uuid",
  "pieceId": "uuid",
  "status": "criando",
  "photo": "base64 (se pronto)",
  "projectFile": "base64 (opcional)"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "syncId": "uuid",
  "status": "created",
  "feedEvent": "Marciel está criando utillaje pra ALSINA"
}
```

---

## POST /manual-production

**Request:**
```json
{
  "syncId": "uuid",
  "pieceId": "uuid",
  "quantity": 5,
  "status": "boa",
  "photo": "base64 (opcional)"
}
```

---

## POST /analyze-doubt

**Request:**
```json
{
  "productionDefectId": "uuid",
  "decision": "boa",
  "analystId": "uuid-do-soldador"
}
```

**Response 200:**
```json
{
  "status": "analyzed",
  "feedEvent": "Marciel marcou peça como BOA"
}
```

---

## POST /create-action

**Request:**
```json
{
  "syncId": "uuid",
  "type": "utillaje_quebrou",
  "description": "Gato quebrou",
  "tableId": "uuid",
  "needHelp": true
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "status": "created",
  "notified": ["soldador", "chefe de fábrica"],
  "feedEvent": "Utillaje quebrou · Mesa 03 · Léo"
}
```

---

## POST /time-estimate

**Request:**
```json
{
  "pieceId": "uuid",
  "tableId": "uuid",
  "totalTimeSec": 272,
  "steps": [
    {"step": "montar", "durationSec": 45},
    {"step": "soldar", "durationSec": 180},
    {"step": "guardar", "durationSec": 47}
  ]
}
```

**Response 200:**
```json
{
  "estimatedPerDay": 92,
  "calculation": "420 min úteis / 4:32 = 92 peças/dia"
}
```

---

## POST /create-request

**Request:**
```json
{
  "description": "Preciso de 50 ALSINA até 12h",
  "priority": "urgente",
  "assignedTo": "uuid-do-funcionario (ou null = qualquer)",
  "dueTime": "2026-12-21T12:00:00Z"
}
```

**Response 200:**
```json
{
  "id": "uuid",
  "status": "created",
  "notified": true
}
```

---

## POST /set-piece-priority

**Request:**
```json
{
  "pieceId": "uuid",
  "priority": 1
}
```

**Response 200:**
```json
{
  "pieceId": "uuid",
  "priority": 1,
  "feedEvent": "ALSINA definida como prioridade ALTA"
}
```

---

## POST /schedule-production

**Request:**
```json
{
  "date": "2026-12-22",
  "tableId": "uuid",
  "pieceId": "uuid",
  "operatorId": "uuid"
}
```

---

## POST /sign-shift

**Request:**
```json
{
  "shiftId": "uuid",
  "summary": {
    "production": {"ALSINA": 450, "CONTENEDOR": 89},
    "defects": 3,
    "downtimes": 2
  },
  "notes": "Tudo normal, 1 utillaje quebrou mas já resolvido"
}
```

**Response 200:**
```json
{
  "signatureId": "uuid",
  "pdfUrl": "https://...signed-url..."
}
```

---

## Realtime Channels

### Canal: production

```ts
supabase
  .channel('production:factory_id=eq.uuid')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'production_records',
    filter: `factory_id=eq.${factoryId}`
  }, payload => { /* atualiza dashboard */ })
  .subscribe()
```

### Canal: defects

```ts
supabase
  .channel('defects')
  .on('broadcast', { event: 'new_defect' }, payload => {
    // Admin/Supervisor vê em tempo real
    showDefectAlert(payload)
  })
  .subscribe()
```

### Canal: downtimes

```ts
supabase
  .channel('downtimes:active')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'downtimes',
    filter: `factory_id=eq.${factoryId} AND end_time=is.null`
  }, payload => { /* alerta parada ativa */ })
  .subscribe()
```

---

## Códigos de erro

| HTTP | Code | Descrição |
|---|---|---|
| 400 | VALIDATION_ERROR | Payload inválido (Zod) |
| 401 | INVALID_CREDENTIALS | Login falhou |
| 401 | TOKEN_EXPIRED | Refresh necessário |
| 403 | FORBIDDEN | RLS bloqueou |
| 404 | NOT_FOUND | Recurso não existe |
| 409 | DUPLICATE | syncId já processado |
| 422 | BUSINESS_RULE | Violação de BR-PROD/BR-TURNO |
| 423 | PIN_LOCKED | Muitas tentativas |
| 500 | INTERNAL | Erro não tratado |

*Próximo documento: `06-PWA-ARCHITECTURE.md`*


---

## Gerenciamento de Sessão

### Renovação automática

O Supabase Client renova automaticamente o `access_token` quando expira, usando o `refresh_token`. Não é necessário implementar mecanismo próprio.

```ts
// Client configura automaticamente
const supabase = createClient(url, anonKey)
// Renovação é transparente — todas as chamadas usam token válido
```

### Logout

```json
POST /auth/v1/logout
Authorization: Bearer {access_token}
```

**Response 204:** Sem conteúdo (sessão invalidada)

### Revogação (admin)

```json
POST /functions/v1/revoke-session
{
  "profileId": "uuid"
}
```

Usado quando: operário perde celular, demissão, suspeita de comprometimento.

### Comportamento do refresh token

| Situação | Resultado |
|---|---|
| Refresh token válido | Nova sessão emitida automaticamente |
| Refresh token expirado | Usuário redirecionado pro login |
| Refresh token revogado | Sessão invalidada imediatamente |
| Múltiplos dispositivos | Cada um tem sua própria sessão independente |

---

*Contrato validado com documentação oficial Supabase (2026-12-24).*
