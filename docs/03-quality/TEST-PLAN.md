# TEST-PLAN.md — Plano Oficial de Testes TASUKETE ROBOTS

> **Status:** ✅ APROVADO — contrato de qualidade do sistema
> **Última atualização:** 2026-12-23
> **Regra de ouro:** nenhuma funcionalidade é "pronta" só porque a tela funciona. Precisa demonstrar que regras industriais, permissões e dados continuam corretos diante de erros e operações simultâneas.

---

## Ambientes

| Ambiente | Finalidade | Nunca usar pra |
|---|---|---|
| **Local** | Desenvolvimento e testes rápidos | Testar concorrência real |
| **Staging** | Testes de integração e concorrência | — |
| **Produção** | Operação real da fábrica | Experimentar falhas, ciclos, concorrência |

> **Regra:** staging deve reproduzir **exatamente** as políticas RLS, funções, constraints e migrações da produção.

---

## Ordem de implementação

1. Roles, permissões e RLS
2. Estrutura de fábricas, peças, produtos e componentes
3. Composição e validação de ciclos
4. Registros de produção e contadores
5. Consumo interno/externo
6. Histórico e auditoria

**Só depois:** interface (Operator PWA, Admin, sync offline, realtime, FANUC)

---

## Grupo 01 — Segurança e Permissões

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| SEC-01 | Operador da fábrica A tenta ler peça da fábrica B | Dois usuários, fábricas diferentes | RLS bloqueia, retorna 0 linhas | P0 |
| SEC-02 | Operador tenta registrar produção em nome de outro operador | Dois usuários ativos | RLS bloqueia (`auth.uid() = operator_id`) | P0 |
| SEC-03 | `service_role` key no client | Credencial privilegiada | `grep -r SERVICE_ROLE apps/` retorna vazio; Edge Functions validam identidade antes de operar | P0 |
| SEC-04 | Usuário comum tenta executar `update_piece_counter()` diretamente | Sem privilégio de sistema | `SECURITY DEFINER` só funciona via trigger; chamada direta falha ou é ignorada | P1 |
| SEC-05 | Operador tenta INSERT direto em `piece_counters` | RLS bloqueia | `WITH CHECK (false)` retorna erro | P0 |
| SEC-06 | Operador tenta UPDATE direto em `piece_counters` | RLS bloqueia | `USING (false)` retorna erro | P0 |
| SEC-07 | Função `validate_composition` executa como usuário comum | `SECURITY INVOKER` | Não vê peças de outra fábrica (RLS aplica) | P1 |
| SEC-08 | Chefe de Fábrica tenta criar usuário | Sem permissão administrativa | RLS/roles bloqueiam | P1 |

---

## Grupo 02 — Produção e Contadores

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| PRD-01 | Registrar 1 peça incrementa contador em 1 | Peça cadastrada, contador zerado | `total_produced = 1`, `last_produced_at = now()` | P0 |
| PRD-02 | Duas produções simultâneas da mesma peça | 2 transações concorrentes | Ambas incrementam — contador = 2 (sem perda) | P0 |
| PRD-03 | Transação cancelada (rollback) | INSERT em `piece_productions` + ROLLBACK | Contador NÃO incrementa (trigger é AFTER, rollback reverte) | P0 |
| PRD-04 | Retrabalho não incrementa | Peça já contabilizada, registro de defeito | Contador NÃO muda (defeito não é produção) | P0 |
| PRD-05 | Peça substituta fabricada do zero incrementa | Nova produção válida | Contador +1 | P0 |
| PRD-06 | Quantidade zero rejeitada | `quantity = 0` | `CHECK (quantity > 0)` bloqueia | P0 |
| PRD-07 | Quantidade negativa rejeitada | `quantity = -5` | `CHECK (quantity > 0)` bloqueia | P0 |
| PRD-08 | Peça de outra fábrica rejeitada | `piece_id` da fábrica B em produção da fábrica A | FK composta `(factory_id, piece_id)` bloqueia | P0 |
| PRD-09 | Contador recalculado do histórico | Deletar `piece_counters`, rodar migração | View `piece_production_daily` retorna valores corretos | P1 |

---

## Grupo 03 — Composição de Produtos

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| COM-01 | Produto final contém subconjuntos | Contenedor + laterais cadastradas | `product_composition` permite inserção | P0 |
| COM-02 | Subconjunto contém outros subconjuntos | Lateral contém ferros | Composição N níveis funciona | P0 |
| COM-03 | Componente básico não recebe composição | Pezinho (`componente_basico`) como `product_id` | Trigger bloqueia: "Componente básico não pode receber componentes" | P0 |
| COM-04 | Produto final não contém produto final | Contenedor dentro de contenedor | Trigger bloqueia: "Produto final não pode conter outro produto final" | P0 |
| COM-05 | Ciclo simples bloqueado | A → B → A | CTE recursiva detecta, `RAISE EXCEPTION` | P0 |
| COM-06 | Ciclo em transações simultâneas | A→B e B→A concorrentes | `pg_advisory_xact_lock` serializa; uma transação espera, depois falha | P0 |
| COM-07 | Quantidade zero rejeitada | `quantity_needed = 0` | `CHECK (quantity_needed > 0)` bloqueia | P0 |
| COM-08 | Quantidade negativa rejeitada | `quantity_needed = -2` | `CHECK` bloqueia | P0 |
| COM-09 | Fábrica errada rejeitada | Componente da fábrica B em composição da fábrica A | FK composta + trigger `IS DISTINCT FROM` bloqueiam | P0 |
| COM-10 | Limite de 100 níveis | Composição com 101 níveis | CTE para no limite, não entra em loop infinito | P2 |

---

## Grupo 04 — Consumo de Componentes

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| USC-01 | Origem interna desconta saldo | Lateral produzida internamente, usada em contenedor | Saldo informativo diminui | P0 |
| USC-02 | Origem externa não altera produção interna | Lateral trazida de fora | `total_produced` da lateral NÃO muda | P0 |
| USC-03 | Componente de outra fábrica rejeitado | `component_piece_id` da fábrica B | 3 FKs compostas + trigger de fábrica bloqueiam | P0 |
| USC-04 | Componente fora da composição rejeitado | Peça que não está em `product_composition` | Trigger valida: "não faz parte da composição" | P0 |
| USC-05 | Produção não corresponde ao produto | `production_id` de outra peça | Trigger valida: "não corresponde ao produto informado" | P0 |
| USC-06 | Quantidade zero rejeitada | `quantity_used = 0` | `CHECK (quantity_used > 0)` bloqueia | P0 |
| USC-07 | Uso registra operador e timestamp | Inserção válida | `operator_id` = usuário logado, `used_at` = now() | P1 |

---

## Grupo 05 — Histórico e Consistência

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| HIS-01 | Produção mantém autoria e data | Qualquer registro | `operator_id` e `produced_at` corretos, imutáveis | P0 |
| HIS-02 | Defeito pós-conclusão não apaga histórico | Peça contabilizada, defeito registrado | `piece_productions` intacto; indicador de peças boas atualizado | P0 |
| HIS-03 | Reparo não duplica produção | Peça reparada | `total_produced` NÃO incrementa | P0 |
| HIS-04 | Substituição mantém rastreabilidade | Peça substituta produzida | Registro vinculado à substituída (via `notes` ou tabela de vínculo) | P1 |
| HIS-05 | Fuso horário correto | Produção às 23h de domingo | View `piece_production_daily` mostra domingo, não segunda | P1 |
| HIS-06 | Auditoria de quem criou peça | Cadastro colaborativo | `created_by` e `created_at` registrados | P1 |

---

## Prioridades

| Nível | Significado | Bloqueia deploy? |
|---|---|---|
| **P0** | Crítico — segurança, integridade, dinheiro | Sim |
| **P1** | Importante — funcionalidade core | Sim, se houver alternativa |
| **P2** | Melhoria — UX, otimização | Não |

---

## Critérios de aprovação

| Grupo | % mínimo de passos | Condição |
|---|---|---|
| 01 — Segurança | 100% | Nenhum teste P0 falha |
| 02 — Produção | 100% | Nenhum teste P0 falha |
| 03 — Composição | 100% | Nenhum teste P0 falha |
| 04 — Consumo | 100% | Nenhum teste P0 falha |
| 05 — Histórico | ≥ 90% | P0 todos passam |

---

## Execução

```bash
# Staging apenas — nunca produção
npm run test:db          # Testes de banco (pgTAP ou similar)
npm run test:concurrency # Testes de concorrência (k6 ou similar)
npm run test:e2e         # Testes end-to-end (Playwright)
```

---

## Status

| Grupo | Total testes | Passando | Falhando | Status |
|---|---|---|---|---|
| 01 — Segurança | 8 | 0 | 0 | ⏳ Não executado |
| 02 — Produção | 9 | 0 | 0 | ⏳ Não executado |
| 03 — Composição | 10 | 0 | 0 | ⏳ Não executado |
| 04 — Consumo | 7 | 0 | 0 | ⏳ Não executado |
| 05 — Histórico | 6 | 0 | 0 | ⏳ Não executado |

**Total: 40 testes**

---

*Documento vivo. Novos cenários via PR + aprovação do owner.*
