# TEST-PLAN.md — Plano Oficial de Testes TASUKETE ROBOTS

> **Status:** ✅ APROVADO — contrato de qualidade do sistema
> **Última atualização:** 2026-12-25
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
| PRD-10 | Visibilidade em tempo real (produção) | OWNER/CHEFE_FABRICA com painel aberto | Registro de produção aparece via Postgres Changes sem refresh; usuário da fábrica B não recebe eventos da A (RLS no Realtime) | P0 |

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

---

## Grupo 06 — Autenticação e Login PIN

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| AUTH-01 | PIN correto no Edge Function `login-operator` | PIN cadastrado em `profile_pins` | Sessão válida emitida (`verify_pin` → `generateLink` → `verifyOtp`) | P0 |
| AUTH-02 | PIN incorreto | PIN errado digitado | Sem sessão; tentativa registrada | P0 |
| AUTH-03 | PIN de outro operário | Dois operários ativos | `verify_pin` falha; nenhuma sessão emitida | P0 |
| AUTH-04 | Roles só via `app_metadata` | Token JWT emitido | Custom Access Token Hook emite claims de `app_metadata`; `user_metadata` ignorada | P0 |
| AUTH-05 | Fábrica ativa com múltiplas fábricas | Operário em 2+ fábricas | `get_active_factory` retorna default; senão a mais antiga (`is_default DESC NULLS LAST, joined_at ASC, factory_id ASC`) | P0 |
| AUTH-06 | Sessão expirada | Token expirado | Refresh ou novo login exigido; nenhuma RPC executa sem sessão | P1 |

---

## Grupo 07 — Matriz de Permissões

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| PRM-01 | OPERARIO cria peça | Autenticado, papel OPERARIO | INSERT permitido; `created_by = auth.uid()` | P0 |
| PRM-02 | SOLDADOR cria peça | Autenticado, papel SOLDADOR | ✅ Criação colaborativa permitida | P0 |
| PRM-03 | CHEFE_FABRICA cria peça | Autenticado | ✅ Permitido | P0 |
| PRM-04 | OWNER cria peça | Autenticado | ✅ Permitido | P0 |
| PRM-05 | SUPERVISOR tenta criar peça | Autenticado | ❌ RLS bloqueia (fora da allowlist de criação) | P0 |
| PRM-06 | MANTIMENTO tenta criar peça | Autenticado | ❌ RLS bloqueia | P0 |
| PRM-07 | Criador não ganha edição automaticamente | Peça criada por OPERARIO | UPDATE/DELETE **não** concedidos (módulo de permissões, pendente) | P0 |
| PRM-08 | OPERARIO com turno ativo aceita reposição | Shift ativo confirmado | ✅ RPC `accept_restock_request` retorna success | P0 |
| PRM-09 | Parceiro tenta aceitar reposição | Trabalhador com relação de parceria ativa (de mesa ou online) | ❌ Parceria **não concede autorização** — vale a allowlist de papéis + turno ativo (PRM-08/REQ-01); PARCEIRO não é papel (14-PARCEIROS.md) | P0 |
| PRM-10 | MANTIMENTO tenta aceitar sem habilitação | Sem verificação de habilitação | ❌ Bloqueado (fail safe) | P0 |
| PRM-11 | MANTIMENTO habilitado aceita reposição | Habilitação verificada + turno ativo | ✅ Pode aceitar (eligibilidade restaurada pela habilitação) | P0 |

---

## Grupo 08 — Sync Offline

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| SYN-01 | `sync_id` duplicado reenviado | Mesma operação enviada 2× | Idempotente: contador incrementa só uma vez (UNIQUE em `sync_id`) | P0 |
| SYN-02 | 5 falhas de envio | Rede instável | Registro **permanece** na fila + alerta ao operador; **nunca removido** | P0 |
| SYN-03 | Export/import entre dispositivos | Envelope gzip+base64 com checksum | Versão, expiração e checksum validados; importação bem-sucedida | P0 |
| SYN-04 | Checksum inválido | Arquivo corrompido | ❌ Rejeitado; dados locais preservados | P0 |
| SYN-05 | `syncId` duplicado dentro do arquivo | 2 operações com mesmo ID | ❌ Rejeitado antes de qualquer escrita | P0 |
| SYN-06 | Ciclo de dependências | A depende de B, B depende de A | ❌ Rejeitado (detecção combinada: arquivo + fila local) | P0 |
| SYN-07 | Ordem topológica | `dependsOn` válido | Transação única Dexie; dependências gravadas primeiro | P1 |
| SYN-08 | Sem Background Sync (iOS) | Navegador sem a API | Sync-on-open/on-resume garante processamento da fila | P0 |
| SYN-09 | `GET_SESSION` sem resposta | SW não responde em 5s | Falha segura; nada processado | P1 |
| SYN-10 | Identidade divergente no import | `factoryId`/`profileId` ≠ sessão atual | ❌ Rejeitado | P0 |

---

## Grupo 09 — Pedido de Reposição Colaborativo

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| REQ-01 | Aceite fora do turno | Nenhum turno ativo | ❌ "Fora de horário de turno" | P0 |
| REQ-02 | Turnos sobrepostos | 2 turnos ativos ao mesmo tempo | ❌ Fail safe: "Configuração de turnos sobrepostos — contate supervisor" | P0 |
| REQ-03 | Turno noturno antes das 00h | 22h, turno 21h–05h | `work_date` = hoje | P0 |
| REQ-04 | Turno noturno depois das 00h | 02h, turno 21h–05h | `work_date` = ontem | P0 |
| REQ-05 | Worker sem shift ativo | Sem `operator_shift` no turno | ❌ Não aceita | P0 |
| REQ-06 | Dois workers aceitam concorrentemente | Mesmo `request_id` simultâneo | 1 vence; o outro não escreve (`SELECT FOR UPDATE` + UPDATE atômico) | P0 |
| REQ-07 | UPDATE direto na tabela | Papel authenticated | ❌ `REVOKE UPDATE` bloqueia (só via RPC) | P0 |
| REQ-08 | 2 pedidos da mesma ocorrência | `shortage_event_id` repetido | ❌ UNIQUE bloqueia (um pedido por ocorrência) | P0 |
| REQ-09 | Fuso horário | Qualquer aceite | `NOW() AT TIME ZONE 'Europe/Madrid'` aplicado no servidor | P1 |
| REQ-10 | Visibilidade em tempo real (reposição) | OWNER/CHEFE_FABRICA com painel aberto | Aceite de pedido aparece via Postgres Changes sem refresh; isolamento entre fábricas mantido | P0 |

---

## Grupo 10 — Notificações por Turno

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| NOT-01 | Notificação no turno ativo | Worker com shift ativo | Recebe notificação | P0 |
| NOT-02 | Worker de outro turno | Sem shift ativo no momento | Não recebe | P0 |
| NOT-03 | Falta de material registrada | Pedido de reposição criado | Owner + Chefe de Fábrica notificados | P0 |
| NOT-04 | Fora de expediente | Nenhum turno ativo | Nenhuma notificação disparada | P1 |

---

## Grupo 11 — Qualidade

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| QLD-01 | `quality = 'boa'` | Registro de produção | Contador incrementa | P0 |
| QLD-02 | `'retrabalho'` sem motivo | — | ❌ Rejeitado — motivo obrigatório | P0 |
| QLD-03 | `'retrabalho'` com motivo | — | Registrado; contador **não** muda | P0 |
| QLD-04 | `'ruim'` | — | Não incrementa contador de peças boas | P0 |
| QLD-05 | `'em_duvida'` | — | Fica pendente de revisão técnica | P1 |
| QLD-06 | Valor inválido | `quality = 'xxx'` | ❌ `CHECK` bloqueia | P0 |

---

## Grupo 12 — Detecção de Anomalias

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| ANM-01 | Ciclo > T_máximo_válido × 3 | Histórico válido aprovado | Alerta de anomalia | P0 |
| ANM-02 | Ciclo = exatamente 3× | — | **Não** é anomalia (limite estrito `>`) | P0 |
| ANM-03 | Novo máximo válido | Ciclo válido + aprovado + superior | `t_maximo_valido` atualiza | P0 |
| ANM-04 | Mediana/percentis | — | **Nunca** determinam `T_limite` (estatística independente) | P0 |
| ANM-05 | Chave contextual | Mesma peça, robô diferente | Estatísticas separadas (fábrica + robô + peça + versão do programa + configuração) | P0 |
| ANM-06 | Peça sem histórico | Primeiro ciclo registrado | `T_limite` nulo; sem alerta falso | P1 |
| ANM-07 | Visibilidade em tempo real (anomalias) | OWNER/CHEFE_FABRICA com painel aberto | Alerta de anomalia aparece via Postgres Changes sem refresh; isolamento entre fábricas mantido | P0 |

---

## Grupo 13 — Três Aplicativos

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| APP-01 | Operator PWA | Build do app | Registra produção manual (operador); sync offline funciona | P0 |
| APP-02 | App Soldador | Build do app | Registra qualidade nos 4 estados + motivo obrigatório | P0 |
| APP-03 | App Supervisor | Build do app | Dashboard realtime por fábrica | P1 |
| APP-04 | Isolamento entre apps | Mesmo backend | RLS por papel: app A não acessa dados além do permitido | P0 |
| APP-05 | Deploy independente | CI/CD | 3 builds separados; falha em um não derruba os outros | P1 |

---

## Grupo 14 — Auditoria

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| AUD-01 | Actor em toda entidade crítica | Criar peça / aceitar pedido / registrar produção | `created_by` / `accepted_by` / `operator_id` persistidos | P0 |
| AUD-02 | Imutabilidade de autoria | Tentar UPDATE/DELETE em campos de auditoria | RLS bloqueia (somente leitura) | P0 |
| AUD-03 | Histórico reconstruível | Qualquer peça ou pedido | Quem, quando, o quê — via campos do schema (sem tabela de audit separada) | P1 |
| AUD-04 | Aceite concorrente auditável | REQ-06 | Exatamente 1 registro de aceite; perdedor do race sem escrita | P0 |

---

---

## Grupo 15 — Geolocalização

> Regras aprovadas em `02-experience/02-OPERATOR-PWA.md` (geofence MGM-1:
> 41.5352628, 2.2355347, raio 150m — validação no servidor, não contínuo).

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| GEO-01 | Início de turno fora da cerca | Operário a >150m da fábrica | ❌ Início bloqueado (regra obrigatória) | P0 |
| GEO-02 | GPS indisponível no início | Sem leitura de localização | Nova leitura solicitada; persistente → bloqueado | P0 |
| GEO-03 | Registro de produção fora da cerca | Produção válida longe da fábrica | ✅ Salvo com flag `geofence_result = 'outside'` | P0 |
| GEO-04 | Precisão insuficiente | Accuracy acima do limite | Salvo com flag `insufficient_accuracy` | P1 |
| GEO-05 | Validação no servidor | Cliente envia coordenadas falsas | ❌ Spoofing não passa — validação é server-side | P0 |

---

## Grupo 16 — Assistência Técnica (Biblioteca de Problemas)

> Módulo aprovado em `02-experience/13-ASSISTENCIA-TECNICA.md` (2026-12-25).
> Entidades: Problema (biblioteca por fábrica+robô+mesa) / Ocorrência (com snapshot) /
> Atendimento (1:1 com ocorrência).

| ID | Cenário | Pré-condição | Resultado esperado | Prioridade |
|---|---|---|---|---|
| AST-01 | OPERARIO registra problema novo | Sem entrada na biblioteca | Problema + ocorrência nº 1 criados; status `aberto`; snapshot salvo | P0 |
| AST-02 | SOLDADOR reutiliza problema existente | Entrada na biblioteca selecionada | Ocorrência nº 2 no mesmo problema; descrição pré-preenchida | P0 |
| AST-03 | Snapshot preservado | Editar descrição do problema na biblioteca depois | Ocorrências antigas mantêm `description_snapshot` original | P0 |
| AST-04 | MANTIMENTO recebe notificação | Nova ocorrência criada | MANTIMENTO notificado; OWNER e CHEFE_FABRICA veem o evento **em tempo real** no painel (Realtime) | P0 |
| AST-05 | Solicitante avisado no aceite | Ocorrência `aberto` | Após aceite, solicitante é notificado | P0 |
| AST-06 | MANTIMENTO aceita → responsável | Ocorrência `aberto` | Status `em_atendimento`; `accepted_by`/`accepted_at` registrados | P0 |
| AST-07 | Dois MANTIMENTO aceitam concorrentemente | Mesma ocorrência simultânea | 1 vence; outro falha (`FOR UPDATE` + UNIQUE em `occurrence_id`) | P0 |
| AST-08 | Encerramento pelo MANTIMENTO | Atendimento em andamento | `resolvido`; `closed_by_role = MANTIMENTO`; `ended_at` preenchido | P0 |
| AST-09 | Encerramento pelo solicitante | Atendimento em andamento | `resolvido`; `closed_by_role = SOLICITANTE` | P0 |
| AST-10 | Terceiro não encerra | Outro trabalhador (não solicitante, não MANTIMENTO) | ❌ "Sem permissão para encerrar" | P0 |
| AST-11 | Repetição = nova ocorrência | Problema já `resolvido` voltou a acontecer | Ocorrência nº N+1 criada; atendimento antigo intacto (não reaberto nem apagado) | P0 |
| AST-12 | Semelhante em outra máquina não mistura | Mesma descrição em Robô 1/Mesa 1 | Entrada separada na busca; contadores e históricos independentes | P0 |
| AST-13 | Papéis fora da allowlist não registram | SUPERVISOR ou PARCEIRO | ❌ "Papel não autorizado" | P0 |
| AST-14 | Duplicado exato exige confirmação | Descrição idêntica na mesma máquina | Aviso mostrado; sem bloqueio por UNIQUE; entrada distinta permitida após confirmação | P1 |
| AST-15 | Eventos em tempo real sem refresh | OWNER/CHEFE_FABRICA com painel aberto | Evento da RPC aparece imediatamente via Supabase Realtime, respeitando RLS | P0 |
| AST-16 | Reutilização com identificador nulo | `p_robot_id`/`p_table_id` NULL, mas o registro existente tem valor diferente | ❌ Rejeitado — comparação estrita `IS DISTINCT FROM` (NULL só corresponde a NULL, sem omissão) | P0 |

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
| 06 — Autenticação | 100% | Nenhum teste P0 falha |
| 07 — Permissões | 100% | Nenhum teste P0 falha |
| 08 — Sync Offline | 100% | Nenhum teste P0 falha |
| 09 — Reposição | 100% | Nenhum teste P0 falha |
| 10 — Notificações | 100% | Nenhum teste P0 falha |
| 11 — Qualidade | 100% | Nenhum teste P0 falha |
| 12 — Anomalias | 100% | Nenhum teste P0 falha |
| 13 — Aplicativos | ≥ 90% | P0 todos passam |
| 14 — Auditoria | ≥ 90% | P0 todos passam |
| 15 — Geolocalização | 100% | Nenhum teste P0 falha |
| 16 — Assistência Técnica | 100% | Nenhum teste P0 falha |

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
| 02 — Produção | 10 | 0 | 0 | ⏳ Não executado |
| 03 — Composição | 10 | 0 | 0 | ⏳ Não executado |
| 04 — Consumo | 7 | 0 | 0 | ⏳ Não executado |
| 05 — Histórico | 6 | 0 | 0 | ⏳ Não executado |
| 06 — Autenticação | 6 | 0 | 0 | ⏳ Não executado |
| 07 — Permissões | 11 | 0 | 0 | ⏳ Não executado |
| 08 — Sync Offline | 10 | 0 | 0 | ⏳ Não executado |
| 09 — Reposição | 10 | 0 | 0 | ⏳ Não executado |
| 10 — Notificações | 4 | 0 | 0 | ⏳ Não executado |
| 11 — Qualidade | 6 | 0 | 0 | ⏳ Não executado |
| 12 — Anomalias | 7 | 0 | 0 | ⏳ Não executado |
| 13 — Aplicativos | 5 | 0 | 0 | ⏳ Não executado |
| 14 — Auditoria | 4 | 0 | 0 | ⏳ Não executado |
| 15 — Geolocalização | 5 | 0 | 0 | ⏳ Não executado |
| 16 — Assistência Técnica | 16 | 0 | 0 | ⏳ Não executado |

**Total: 125 testes**

---

*Documento vivo. Novos cenários via PR + aprovação do owner.*
