# 08-INITIAL-SETUP.md — Setup Inicial do Sistema

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## Primeiro acesso (deploy inicial)

O sistema vem com **perfil de OWNER pré-criado** — o dono não precisa se cadastrar, só logar.

### Credenciais iniciais do owner

```
Email: owner@tasukete.app
Senha: (definida no primeiro deploy via variável de ambiente)
```

**Segurança:** o sistema força troca de senha no primeiro login.

---

## Criar perfis de funcionários

O owner (ou chefe de soldadura) pode criar perfis com **qualquer nível de permissão**:

### Passo a passo

```
1. Logar como OWNER
2. Menu → Pessoas → [+ Nova Pessoa]
3. Preencher:
   ┌─────────────────────────┐
   │  ➕ NOVA PESSOA         │
   ├─────────────────────────┤
   │                         │
   │  Nome: [____________]   │
   │  Matrícula: [______]    │  ← 4 dígitos únicos
   │  PIN: [____]            │  ← 4 dígitos
   │                         │
   │  Papel: [▼ SELECIONAR]  │
   │  ├─ OWNER               │
   │  ├─ CHEFE_SOLDADURA         │
   │  ├─ SUPERVISOR          │
   │  ├─ SOLDADOR            │
   │  ├─ OPERARIO            │
   │  └─ PARCEIRO            │
   │                         │
   │  Turno: [▼ SELECIONAR]  │
   │  ├─ Manhã               │
   │  ├─ Tarde               │
   │  └─ Noite               │
   │                         │
   │  [CRIAR PERFIL]         │
   │                         │
   └─────────────────────────┘
```

### Papéis disponíveis

| Papel | Descrição | Quem cria |
|---|---|---|
| **OWNER** | Dono, acesso total | Sistema (pré-criado) |
| **CHEFE_SOLDADURA** | Braço direito, administra tudo | Owner |
| **SUPERVISOR** | Gerente de turno | Owner/chefe de soldadura |
| **SOLDADOR** | Solda manual + análise | Owner/chefe de soldadura |
| **OPERARIO** | Trabalhador da máquina | Owner/chefe de soldadura |
| **PARCEIRO** | Terceiro autorizado | Owner/chefe de soldadura |

---

## Permissões por papel (resumo)

| Papel | Ver tudo | Administrar | Produzir | Analisar |
|---|---|---|---|---|
| OWNER | ✅ | ✅ | ❌ | ✅ |
| CHEFE_SOLDADURA | ✅ | ✅ | ❌ | ✅ |
| SUPERVISOR | ✅ (turno) | ❌ | ❌ | ✅ |
| SOLDADOR | ✅ | ❌ | ✅ (manual) | ✅ |
| OPERARIO | ❌ (só seu) | ❌ | ✅ (máquina) | ❌ |
| PARCEIRO | ❌ (só seu) | ❌ | ✅ (especial) | ❌ |

---

## Seed do banco (primeiro deploy)

```sql
-- 1. Factory padrão
INSERT INTO factories (id, name, code, timezone)
VALUES ('00000000-0000-0000-0000-000000000001', 'MGM Sabadell', 'MGM-1', 'Europe/Madrid');

-- 2. Owner pré-criado (requer auth.users existente)
-- O UUID do auth.users é criado no primeiro login do Supabase Auth
-- Este script assume que o owner já logou uma vez

INSERT INTO profiles (id, role, full_name, factory_id)
SELECT 
  id,
  'OWNER',
  'Abner (Owner)',
  '00000000-0000-0000-0000-000000000001'
FROM auth.users
WHERE email = 'owner@tasukete.app'
LIMIT 1;

-- 3. Turnos padrão
INSERT INTO shifts (factory_id, name, start_time, end_time)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Mañana', '06:00', '14:00'),
  ('00000000-0000-0000-0000-000000000001', 'Tarde', '14:00', '22:00'),
  ('00000000-0000-0000-0000-000000000001', 'Noche', '22:00', '06:00');

-- 4. Turno parceiro virtual
INSERT INTO shifts (factory_id, name, start_time, end_time, is_partner_shift)
VALUES ('00000000-0000-0000-0000-000000000001', 'PARCEIRO', '00:00', '23:59', true);

-- 5. Mesas padrão (4 mesas: 2 fixas, 2 giratórias)
INSERT INTO tables (factory_id, name, code, type)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Mesa 01', 'MESA-01', 'fixa'),
  ('00000000-0000-0000-0000-000000000001', 'Mesa 02', 'MESA-02', 'fixa'),
  ('00000000-0000-0000-0000-000000000001', 'Mesa 03', 'MESA-03', 'giratoria'),
  ('00000000-0000-0000-0000-000000000001', 'Mesa 04', 'MESA-04', 'giratoria');

-- 6. Motivos de parada padrão
INSERT INTO downtime_reasons (factory_id, label, code, sort_order)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Falla de máquina', 'FALHA', 1),
  ('00000000-0000-0000-0000-000000000001', 'Falta de material', 'FALTA_MAT', 2),
  ('00000000-0000-0000-0000-000000000001', 'Limpieza', 'LIMPEZA', 3),
  ('00000000-0000-0000-0000-000000000001', 'Mantenimiento', 'MANUT', 4),
  ('00000000-0000-0000-0000-000000000001', 'Otro', 'OUTRO', 99);
```

---

## Variáveis de ambiente (primeiro deploy)

```bash
# .env (produção)

# Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# Owner inicial (só usado no primeiro setup)
INITIAL_OWNER_EMAIL=abner@nexodigital.com
INITIAL_OWNER_PASSWORD=Trocar123!  # força troca no primeiro login

# Factory
VITE_FACTORY_ID=00000000-0000-0000-0000-000000000001
VITE_FACTORY_CODE=MGM-1
```

---

## Checklist de primeiro deploy

- [ ] Supabase projeto criado
- [ ] Migrations aplicadas (`supabase db push`)
- [ ] Seed executado (owner + factory + turnos + mesas)
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy do Admin (Vercel)
- [ ] Deploy do Operator (Vercel)
- [ ] Owner loga → troca senha → cria chefe de soldadura
- [ ] chefe de soldadura loga → cria operários e soldadores
- [ ] Primeiro operário loga no celular → testa registro

---

## Criar múltiplos owners (se necessário)

```sql
-- Promover perfil existente a OWNER
UPDATE profiles SET role = 'OWNER' WHERE id = 'uuid-do-perfil';

-- Ou criar novo owner (requer auth.users)
INSERT INTO profiles (id, role, full_name, factory_id)
VALUES ('uuid-do-auth-user', 'OWNER', 'Nome do Sócio', 'factory-uuid');
```

**Nota:** múltiplos owners têm acesso total. Use com cuidado.
