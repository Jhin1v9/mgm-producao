# 02-SECURITY-TESTING.md — Testes de Segurança

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Checklist de segurança (rodar antes de cada release)

### 1. Secrets no código

```bash
# Grep por padrões de segredo
grep -r "sk_live\|pk_live\|service_role\|SERVICE_ROLE\|password\|secret" apps/ packages/ --include="*.ts" --include="*.vue" | grep -v ".env" | grep -v "test"

# Deve retornar ZERO resultados (exceto em comentários/documentação)
```

### 2. RLS habilitado em todas as tabelas

```sql
-- Query de verificação
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND rowsecurity = false;

-- Deve retornar ZERO linhas
```

### 3. Testes de penetração manual (básicos)

| Teste | Como | Esperado |
|---|---|---|
| SQL Injection | `' OR 1=1 --` em campos de formulário | Rejeitado (Zod + prepared statements) |
| XSS | `<script>alert(1)</script>` em campos | Escapado (Vue template) |
| IDOR | Trocar UUID na URL por outro | 403 (RLS bloqueia) |
| PIN brute force | 6 tentativas erradas | Bloqueio 15min |
| Token expirado | Usar JWT de 2025 | 401 + redirect login |

### 4. Headers de segurança

```ts
// vercel.json — CSP e headers
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; img-src 'self' data: https://*.supabase.co; connect-src 'self' https://*.supabase.co wss://*.supabase.co" }
      ]
    }
  ]
}
```

## Teste de RLS automatizado

```ts
// security/rls.test.ts
import { describe, it, expect } from 'vitest'
import { createClient } from '@supabase/supabase-js'

const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY!
const URL = process.env.VITE_SUPABASE_URL!

describe('RLS Security', () => {
  it('usuário não autenticado não lê nada', async () => {
    const anon = createClient(URL, ANON_KEY)
    const { data, error } = await anon.from('operators').select('*')

    expect(error).not.toBeNull()
    expect(data).toBeNull()
  })

  it('operário não acessa tabela de profiles', async () => {
    const operator = await loginAs('0801', '1234')
    const { error } = await operator.from('profiles').select('*')

    expect(error?.code).toBe('42501')
  })

  it('operário não deleta production_records', async () => {
    const operator = await loginAs('0801', '1234')
    const { error } = await operator
      .from('production_records')
      .delete()
      .eq('id', 'some-uuid')

    expect(error).not.toBeNull()
  })
})
```

## Auditoria de dependências

```bash
# Rodar semanalmente no CI
pnpm audit

# Ou com mais detalhes
npx audit-ci --moderate
```

## Rate limiting (Edge Functions)

```ts
// supabase/functions/_shared/rateLimit.ts
const attempts = new Map<string, number>()

export function rateLimit(identifier: string, maxAttempts: number, windowMs: number): boolean {
  const now = Date.now()
  const record = attempts.get(identifier)

  if (!record || now - record.resetTime > windowMs) {
    attempts.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= maxAttempts) {
    return false  // exceeded
  }

  record.count++
  return true
}

// Uso no login-operator
if (!rateLimit(ipAddress, 5, 15 * 60 * 1000)) {
  return errorResponse('Too many attempts', 429)
}
```

## Backup e disaster recovery

| Cenário | RTO | RPO | Procedimento |
|---|---|---|---|
| Supabase indisponível | 4h | 24h | Aguardar restore da Supabase |
| Corrupção de dados | 1h | 24h | Restore de backup diário |
| Perda de conta Supabase | 1d | — | Contatar suporte Supabase |

```bash
# Backup diário automatizado (GitHub Actions)
supabase db dump --file backup_$(date +%Y%m%d).sql
# Upload para storage separado (S3/Backblaze)
```

## Incident response

1. **Detectar:** Log anômalo, alerta de usuário
2. **Conter:** Desativar usuário suspeito, revogar tokens
3. **Investigar:** Query access_logs, edge function logs
4. **Resolver:** Patch, migration de correção
5. **Documentar:** Post-mortem em `docs/incidents/`

*Próximo documento: `03-PERFORMANCE-RELIABILITY.md`*
