# 11-FAQ.md — Perguntas Frequentes do Swarm

> **Status:** ACTIVE
> **Última atualização:** 2026-12-21

---

## Geral

### Posso mudar o nome de um campo do banco?

Não diretamente. Crie uma migration que renomeia:

```sql
ALTER TABLE production_records RENAME COLUMN qty TO quantity;
```

Depois regenere os tipos TypeScript.

### Posso usar uma biblioteca que não está na stack?

Só se for gratuita e o Security Engineer aprovar. Adicione ao PR a justificativa.

### O que faço se a documentação não cobre meu caso?

1. Verifique se é similar a algum caso existente
2. Se não for, pergunte ao Coordinator → Owner
3. NUNCA invente

---

## Arquitetura

### Por que duas apps separadas e não responsivo?

Decreto do owner (ADR-005): "No mobile vai ser de um jeito e no PC não quero responsivo, quero que vire outro app totalmente designado pra PC."

### Por que Supabase e não Firebase?

Dados relacionais (produção, operários, turnos, células) se encaixam melhor em PostgreSQL. RLS nativo. Edge Functions com Deno.

### Por que offline-first?

WiFi de fábrica é instável. Operário não pode parar produção por queda de rede.

---

## Implementação

### Como funciona a idempotência do sync?

Todo registro offline gera um `sync_id` (UUID v4) único. O servidor tem `UNIQUE(sync_id)`. Se o mesmo sync_id chegar duas vezes, o segundo é ignorado (`ON CONFLICT DO NOTHING`).

### O que acontece se dois operários escanearem o mesmo device?

Offline: ambos gravam local. Quando sincronizam, o primeiro grava no servidor. O segundo recebe `conflict` e o registro fica com `needs_review` para o Admin resolver.

### Como o PIN é validado?

Edge Function `login-operator`:
1. Busca operário pela matrícula
2. Compara PIN com `crypt(pin_attempt, pin_hash)` (bcrypt via pgcrypto)
3. Se falhar, incrementa `pin_attempts`
4. Se 5 falhas, bloqueia por 15 minutos

### Por que não dá pra inserir direto no banco pelo client?

RLS bloqueia INSERT no client. Toda escrita passa por Edge Function com service role. Isso garante:
- Validação de negócio no servidor
- Auditoria (access_logs)
- Rate limiting

---

## Deploy

### Como faço deploy de uma Edge Function nova?

```bash
supabase functions deploy nome-da-function
```

### Como faço rollback de um deploy ruim?

Vercel: `vercel rollback [url-do-deploy-anterior]`
Supabase: migration de rollback (ver 04-data-security/07-DATA-MIGRATIONS.md)

---

## Processo

### Quem pode aprovar um PR?

- 1 aprovação mínimo (2 se tocou auth/RLS/API)
- Security Engineer pode bloquear por questão de segurança
- QA pode bloquear se faltam testes

### O que é "aceite E2E ao vivo"?

O owner usa a feature no ambiente real e confirma que funciona. Não basta "tests passam".

### Posso pular um teste se estou com pressa?

Não. Teste é parte do Definition of Done. Sem teste, a tarefa não fecha.

---

## Adicionar nova pergunta

Formato:

```markdown
### [Pergunta curta]

[Resposta direta, com exemplo se necessário]
```
