# 03-USER-ROLES-PERMISSIONS.md — Papéis e Permissões

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Papéis

| Papel | Descrição | Onde atua | Fase |
|---|---|---|---|
| **OWNER** | Dono da fábrica, acesso total | Admin | v1 |
| **ADMIN** | Gerente delegado pelo owner | Admin | v1 |
| **OPERARIO** | Trabalhador de chão de fábrica | Operator | v1 |
| **PARCEIRO** | Terceiro autorizado, modo especial | Operator (modo parceiro) | v1 |
| **ENCARREGADO** | Braço direito do owner, administra tudo | Admin (tudo) | v1 |
| **SUPERVISOR** | Gerente de turno | Admin (turno atual) | Phase 2 |
| **SOLDADOR** | Solda manual, sem máquina | Operator (futuro) | Phase 2+ |

## Hierarquia

```
OWNER (dono)
  └── ENCARREGADO (braço direito, administra tudo)
        ├── SUPERVISOR (gerente de turno — fase 2)
        ├── SOLDADOR (solda manual + análise)
        └── OPERARIO (trabalhador da máquina)
              └── PARCEIRO (terceiro — modo especial)
```

**Nota:** ENCARREGADO é v1 (essencial). SUPERVISOR e SOLDADOR podem ser fase 2.

## Matriz de permissões (v1 + fase 2)

| Ação | OWNER | ADMIN | SUPERVISOR | ENCARREGADO | OPERARIO | PARCEIRO |
|---|---|---|---|---|---|---|
| Ver dashboards globais | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Ver dashboard do turno | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Gerir operários | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Gerir dispositivos | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Gerir turnos | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Ver relatórios | ✅ | ✅ | ✅ | ✅ (equipe) | ❌ | ❌ |
| Ver fotos de defeitos | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Analisar defeitos | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Marcar falso positivo | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Registrar produção | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Registrar parada | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Registrar defeito | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Ver histórico próprio | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Modo parceiro | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Configurar sistema | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Nota:** SOLDADOR não está na matriz porque sua função ainda não foi definida (fase 2+).

## Regras de acesso (RLS)

Todas as policies filtram por `factory_id`:

```sql
-- Exemplo: operário só vê seus próprios registros
CREATE POLICY "op_own_records" ON production_records
  FOR SELECT USING (
    auth.uid() = operator_id 
    AND factory_id = get_user_factory()
  );

-- Admin vê tudo da factory
CREATE POLICY "admin_all" ON production_records
  FOR ALL USING (
    get_user_role() IN ('OWNER','ADMIN')
    AND factory_id = get_user_factory()
  );
```

## Funções auxiliares de RLS

```sql
CREATE OR REPLACE FUNCTION get_user_factory() RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT factory_id FROM user_factories 
  WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION get_user_role() RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$;
```

## Hierarquia de herança

- OWNER herda todas as permissões de ADMIN
- ADMIN herda visualização de OPERARIO (pode ver o que o operário vê, pra suporte)
- PARCEIRO é isolado: só produção própria, sem vínculo de turno, sem acesso a dados de outros

## Sessão e token

- Token JWT Supabase com claims custom: `role`, `factory_id`, `operator_id` (matrícula)
- Refresh automático no Operator (sessão de 30 dias no celular)
- Edge Function de login valida matrícula+PIN e gera token com claims

*Próximo documento: `04-USER-FLOWS.md`*
