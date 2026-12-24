# 03-USER-ROLES-PERMISSIONS.md — Papéis e Permissões

> **Status:** DRAFT
> **Última atualização:** 2026-12-23

---

## Modelo de autoridade em 2 dimensões

O sistema separa **autoridade administrativa** (quem controla a plataforma) de **hierarquia operacional** (quem comanda a fábrica):

```
AUTORIDADE ADMINISTRATIVA DO SISTEMA
└── OWNER — autoridade máxima do software
    └── Configuração, usuários, fábricas, billing, segurança

HIERARQUIA OPERACIONAL DA FÁBRICA
└── CHEFE_FABRICA — comanda a operação de solda
    ├── SUPERVISOR — subordinado ao chefe, gerencia turnos
    │   └── OPERARIO — trabalhador da máquina
    └── SOLDADOR — solda manual, análise de dúvidas
        └── OPERARIO — trabalhador da máquina

PARCEIRO — não é cargo hierárquico. É relação operacional
entre trabalhadores: de mesa (mesma mesa + mesmo turno) e online (todos os
trabalhadores da fábrica online simultaneamente, relação pública sem convite).
Ver `14-PARCEIROS.md`.
```

## Papéis

| Papel | Dimensão | Descrição | Onde atua | Fase |
|---|---|---|---|---|
| **OWNER** | Administrativa | Dono da fábrica, autoridade máxima do software | Supervisor (tudo) | v1 |
| **CHEFE_FABRICA** | Operacional | Comanda a operação de solda, palavra final na qualidade | Supervisor (tudo) | v1 |
| **SUPERVISOR** | Operacional | Subordinado ao chefe de fábrica, gerencia turnos | Supervisor (turno) | v1 |
| **SOLDADOR** | Operacional | Solda manual, análise de dúvidas, cria peças/utillajes | Operator (Soldador app) | v1 |
| **MANTIMENTO** | Operacional | Resolve problemas técnicos — máquina parada, material, qualidade | Operator (view Mantimento) | v1 |
| **OPERARIO** | Operacional | Trabalhador de chão de fábrica | Operator | v1 |
| **PARCEIRO** | Relacional | Não é cargo — relação operacional entre trabalhadores (de mesa + online) | Visibilidade pública em tempo real | v1 |
| **GERENTE_TURNO** | Operacional | Gerente de turno (futuro) | Supervisor (turno) | Phase 2 |

## Hierarquia (visão consolidada)

**OWNER** é autoridade administrativa máxima — controla a plataforma (usuários, configuração, fábricas, billing).
**CHEFE_FABRICA** é autoridade operacional máxima — comanda a fábrica (produção, qualidade, prioridades).

Na prática:
- OWNER pode tudo no software, incluindo ver todos os dados operacionais
- CHEFE_FABRICA comanda a operação mas não configura o sistema (não cria usuários, não muda billing)
- SUPERVISOR reporta operacionalmente ao CHEFE_FABRICA
- SOLDADOR e OPERARIO são funções operacionais sem subordinação entre si
- PARCEIRO é relação operacional entre trabalhadores (de mesa e online), não cargo hierárquico — ver `14-PARCEIROS.md`

**Nota:** CHEFE_FABRICA, SUPERVISOR e SOLDADOR são v1 (essenciais). GERENTE_TURNO é fase 2.

## Matriz de permissões (v1 + fase 2)

**Legenda:** ✅ = permitido | ❌ = negado | 👁 = só visualização

> \* **PARCEIRO não é papel** — a coluna indica que a relação de parceria **não
> concede permissões de autorização** além do papel próprio do trabalhador. A
> visibilidade operacional pública entre trabalhadores está em `14-PARCEIROS.md`.

### Permissões administrativas (dono da plataforma)

| Ação | OWNER | CHEFE_FABRICA | SUPERVISOR | SOLDADOR | OPERARIO | PARCEIRO (relação)* |
|---|---|---|---|---|---|---|
| Configurar sistema | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Gerir usuários e papéis | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Gerir fábricas | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Gerir dispositivos | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Ver logs de auditoria | ✅ | 👁 | 👁 | ❌ | ❌ | ❌ |

### Permissões operacionais (comando da fábrica)

| Ação | OWNER | CHEFE_FABRICA | SUPERVISOR | SOLDADOR | OPERARIO | PARCEIRO (relação)* |
|---|---|---|---|---|---|---|
| Ver dashboards globais | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Ver dashboard do turno | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Definir metas e prazos | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Definir prioridades de peças | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Gerir turnos | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Gerir operários (escala) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Ver relatórios | ✅ | ✅ | ✅ (turno) | ✅ (próprio) | ✅ (próprio) | ❌ |
| Ver fotos de defeitos | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Analisar defeitos | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Marcar falso positivo | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Palavra final na qualidade | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Criar peças e utillajes | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Criar produtos | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Criar etapas de fabricação | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Criar componentes/materiais | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Criar solicitação mantimento | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Aceitar solicitação mantimento | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Resolver solicitação mantimento | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Criar pedidos | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

### Permissões de execução (chão de fábrica)

| Ação | OWNER | CHEFE_FABRICA | SUPERVISOR | SOLDADOR | OPERARIO | PARCEIRO (relação)* |
|---|---|---|---|---|---|---|
| Registrar produção | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Registrar parada | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Registrar defeito | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Produzir manual (soldador) | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Analisar dúvidas | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Reparar peças | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Ver histórico próprio | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Modo parceiro | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

**Nota:** SOLDADOR tem permissões específicas (criar peças, analisar dúvidas, produzir manual). Ver `06-SOLDADOR-APP.md`.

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
    get_user_role() IN ('OWNER','SUPERVISOR','CHEFE_FABRICA')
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

- OWNER herda todas as permissões (administrativas + operacionais)
- CHEFE_FABRICA herda visualização de SUPERVISOR e OPERARIO
- SUPERVISOR herda visualização de OPERARIO do seu turno
- SOLDADOR e OPERARIO são funções paralelas (sem herança entre si)
- Quem é parceiro **mantém o próprio papel** de autorização; a parceria não concede permissões — só visibilidade operacional pública (`14-PARCEIROS.md`)
- Parceiros veem em tempo real, sem expor dados privados: quem está online, quem tem turno ativo, em qual mesa cada um está, peças produzidas e atualizações (`14-PARCEIROS.md`)

## Sessão e token

- Token JWT Supabase com claims custom: `role`, `factory_id`, `operator_id` (matrícula)
- Refresh automático no Operator (sessão de 30 dias no celular)
- Edge Function de login valida matrícula+PIN e gera token com claims

*Próximo documento: `04-USER-FLOWS.md`*
