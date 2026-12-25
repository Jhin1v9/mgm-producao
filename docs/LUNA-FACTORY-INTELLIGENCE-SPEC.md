# TASUKETE ROBOTS — LUNA FACTORY INTELLIGENCE
## Entrega H (Revisão Final) + Comunicação Operacional + Quality Intelligence
**Status:** candidato a congelamento · aguardando revisão independente do OWNER
**Data:** 2026-12-25 · Natureza: DOCUMENTAL — nada executado (sem SQL, sem migrations, sem infra, sem deploy)

---

## 1. Contexto e escopo

Este documento consolida três blocos aprovados conceptualmente e ainda não congelados:
1. **Entrega H** — seis tools conversacionais com correções de concorrência e idempotência;
2. **Operational Communication & Visual Incident Assistance** — canais `/all` e `/operator`, arsenal visual, LINHA_DO_ERRO;
3. **LUNA QUALITY INTELLIGENCE** — deteção de recorrências, escalonamento, atribuição e avaliação posterior.

Princípio estrutural: **um único sistema nervoso** — interações, comunicação, reportes, arsenal, escalonamento e Recentes partilham identidade, auditoria e autorização. Nenhum subsistema paralelo.

Regra de ouro (aprovada): *a Luna decide COMO apresentar visualmente um acontecimento, mas NUNCA decide sozinha QUE o acontecimento aconteceu.* Backend detém os factos; a fábrica decide; a Luna orquestra.

---

## 2. Arquitetura dos dois motores (APROVADA)

- **Motor de eventos (backend):** deteta, agrupa, escala, atribui, mede. Detentor da verdade factual.
- **Motor de interação (Luna):** apresenta, pergunta, recolhe respostas, comunica resultado. Nunca inventa acontecimentos.

Separações duras (aprovadas):
- Leitura ≠ resolução. Resposta ≠ execução. Execução só confirmada pelo backend.
- Comunicação ≠ ocorrência (o ciclo do reporte sobrevive ao fecho do chat/aviso).
- Atribuir ≠ aceitar ≠ executar.

---

## 3. Entrega H — correções de concorrência e idempotência

### 3.1 Dedupe concorrente em createPiece
A pesquisa antes do INSERT não protege contra duas transações simultâneas. Mecanismo:
- `pg_advisory_xact_lock(hashtext(factory_id || '|' || identity_key))` — lock transacional, serializa criações da mesma identidade na mesma fábrica.
- `identity_key` = hash normalizado de nome + material + dimensões principais. Nomes iguais coexistem quando a identidade difere.
- Reutilização de `idempotency_key` com payload diferente → **409 key_reuse_payload_mismatch** (hash do payload original registado). Nunca devolve o resultado anterior em silêncio.
- Cenários de dedupe: A) repetição idempotente (mesma key → peça original + `already_exists`); B) correspondência exata (pergunta ao operário, nada criado); C) candidata semelhante (lista + pergunta obrigatória); D) diferente (cria).

### 3.2 Prevenção de ciclos em createPieceRelationship
Nem trigger sozinho nem check de aplicação garantem concorrência. Mecanismo em dupla camada:
- `pg_advisory_xact_lock(hashtext('piece_graph:' || factory_id))` em toda mutação do grafo (serialização por fábrica — mutação de relacionamento é rara, custo desprezível).
- Trigger `BEFORE INSERT` com CTE recursiva validando contra o estado consistente sob lock.
- `UNIQUE(parent_piece_id, child_piece_id)` cobre o caso trivial.
- Criação de peça + relacionamento: transação atómica (as duas ou nenhuma).

### 3.3 Outbox — entrega at-least-once (exactly-once descartado)
- Evento confirmado antes da execução; retry com backoff.
- Consumidor idempotente: chave única por operação (`operation_id`); reprocessamento com a mesma chave = no-op verificado.
- Resultado incerto (ex.: timeout após efeito externo): estado `incerto` + reconciliação ativa na origem antes de qualquer retry. **Retry cego de efeito externo não idempotente é proibido.**
- Falha final: nasce **nova interaction** com `parent_interaction_id` — a resposta histórica do trabalhador nunca é reescrita.

### 3.4 Fotografias — três estados
| Estado | Definição | Visibilidade |
|---|---|---|
| `recebido` | acabou de chegar, ainda não vinculado | remetente + SUPERVISOR, CHEFE_FABRICA, OWNER |
| `referencia_provisoria` | vinculada, NÃO validada | todos os papéis, com selo "NÃO VALIDADA" |
| `referencia_validada` | confirmada por SUPERVISOR+ | todos os papéis, referência oficial |

Validação por conteúdo real (magic bytes, dimensões mínimas, tamanho), nunca MIME declarado. Provisória nunca apresentada como oficial. Sem inventar fotografias.

### 3.5 Máquina de estados das interações — só com evidência
```
enviado → entregue → apresentado → reconhecido → respondido
```
- `entregue`: ack do canal. `apresentado`: evento de render do client. `reconhecido`: interação do trabalhador.
- Nenhum estado é inferido. Falta de evidência = estado anterior permanece.

### 3.6 Auditoria em três níveis + operation_id
- **Interações:** perguntas/respostas (imutáveis, append-only).
- **audit_log:** as 9 dimensões fixas (ação, trabalhador, autor, fábrica, objeto, data, resultado, origem, interação). Falha regista a tentativa — nunca sucesso falso.
- **Recentes:** view normal + projeção alimentada por eventos (realtime subscription ao audit_log). **Materialized view descartada** (não é tempo real). Permissão filtrada no servidor (RLS), nunca só no client.
- **`operation_id` (uuid):** agrupa as tentativas de uma operação; `interaction_id` liga à pergunta. Recentes mostra 1 operação concluída mesmo com N tentativas — sem duplicatas falsas.

---

## 4. Ferramentas conversacionais — contratos corrigidos

### createPiece
Dedupe em 4 cenários (3.1); `factory_id` sempre do JWT autenticado, nunca do payload; resposta carrega `dedupe_verdict: A|B|C|D` para auditoria.

### createPieceRelationship
Transação atómica com createPiece quando aplicável; prevenção de ciclos em dupla camada (3.2).

### updatePiece
- Criador edita campos livres da própria peça dentro da janela (duração PENDENTE — proposta: 24h).
- Peça associada a operação ou usada em produção → janela fecha de imediato; edição exige SUPERVISOR; com registo de produção → CHEFE_FABRICA.
- Optimistic locking (`version`, update com `WHERE version = $n` → conflito devolve 409 + estado atual).
- Toda edição gera histórico (antes/depois, autor).

### attachReferencePhoto
Validação de conteúdo real (3.4); bucket com prefixo `factory_id` e policy RLS no storage; ciclo recebido → referência → validado.

### getPieceDetails
- OPERARIO/SOLDADOR: dados operacionais + fotos validadas.
- SUPERVISOR: + histórico completo, produção por turno, pendências.
- CHEFE_FABRICA/OWNER: tudo, incluindo auditoria.

### Pergunta ↔ Resposta (par atómico)
Backend gera `interaction_id` antes de apresentar. Resposta = registo próprio, imutável, `UNIQUE(interaction_id, respondent)`; segunda tentativa devolve a original com `already_answered`. Resposta gravada mesmo se a ação downstream falhar (outbox). Resposta carrega `intention` (confirmar|escolher|informar).

---

## 5. Comunicação operacional

### Canais
- `/all`: aviso a todos os OPERARIO online. Persistido por destinatário; offline recebe ao voltar (respeitando validade e prioridade). Fechar/reabrir a app nunca reapresenta.
- `/operator "Nome"`: individual. Nome resolve para identidade interna autenticada (worker_id); ambiguidade → candidatos + pergunta, nunca adivinha.
- Notificação = interaction `type: notification`, mesma máquina de estados (3.5), por destinatário.

### Sem repetição
- `notification_key` (ex.: `recurrence:pezinho:linha67`): enquanto existir notificação ativa com a chave, nova ocorrência AGREGA (contador + último evento) — zero sequência interminável de pop-ups.
- Atualização relevante = NOVA interaction com `parent_interaction_id`.
- "Não, obrigado" encerra a comunicação, não a ocorrência.

### LINHA_DO_ERRO
Entidade `linhas_operacao` (cadastro do OWNER): código, processo, comentário operacional, componentes, referências visuais validadas. Reporte ganha `linha_id` (FK — nunca texto livre).

### Arsenal visual
`photos` com vínculos polimórficos (linha, peça, componente, localização, processo), proveniência, autoria, estado e histórico. Consulta por vínculos — nunca "fotografia parecida sem identidade". Fotografia do reporte (ocorrência atual) ≠ fotografia de referência (validada); recorrência reutiliza referência validada **identificada como tal**.

---

## 6. LUNA QUALITY INTELLIGENCE & AUTOMATED ESCALATION

### Deteção de recorrências
Agrupamento por identificadores estruturados: linha + local de soldadura + peça/componente + processo + tipo de defeito (+ causa provável apenas quando validada). Nunca agrupar por texto semelhante. Distinguir defeitos iguais de semelhantes.

### Escalonamento configurável
Entidade `escalation_rules` — limiar, janela temporal, destinatário, canal. **Configurados e auditados pelo OWNER; nunca inventados pela IA.**
- Limiar 1 → notificação individual ao CHEFE/SUPERVISOR autorizado (quantidade, linha, localização, processo, fotos, histórico), sem repetir para o mesmo estado do problema.
- Limiar 2 → interaction de grupo: "Foram identificadas X peças com problemas na zona Y da Linha Z. O que devemos fazer?"
- Decisão do Chefe em linguagem natural → backend cria `assignment` (atribuição autorizada).

### Atribuição de intervenção
Estados: `atribuida → aceite | recusada | sem resposta → em curso → concluida`. Cada transição com evidência e audit_log. Atribuir ≠ aceitar ≠ executar.

### Verificação posterior
- Taxa de peças boas antes/depois com **amostras comparáveis** (período ou quantidade); apresentar tamanho da amostra e período analisado.
- Dados insuficientes → dizer explicitamente. Suficientes → "melhoria observada após a intervenção" — **nunca** causalidade comprovada.
- Distinguir pontos percentuais de melhoria percentual relativa.
- Intervenção concluída ≠ resolução definitiva; monitorização continua; recaída reescala o mesmo `notification_key`.

### Rastreabilidade ponta a ponta
Reportes → occurrence_group → alertas → decisão → assignment → aceitação → intervenção → confirmação → indicadores antes/depois. Tudo consultável por IDs persistentes.

---

## 7. Matriz de permissões (papéis oficiais: OPERARIO, SOLDADOR, SUPERVISOR, CHEFE_FABRICA, OWNER)

| Ação | OPERARIO | SOLDADOR | SUPERVISOR | CHEFE_FABRICA | OWNER |
|---|---|---|---|---|---|
| Criar peça (dedupe conversacional) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Responder interaction (própria) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Editar peça própria (janela) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Editar peça de terceiros | — | — | ✔ | ✔ | ✔ |
| Editar peça com produção registada | — | — | — | ✔ | ✔ |
| Validar foto de referência | — | — | ✔ | ✔ | ✔ |
| Histórico completo da peça | — | — | ✔ | ✔ | ✔ |
| Enviar `/all` (proposta) | — | — | ✔ | ✔ | ✔ |
| Enviar `/operator` (cadeia própria) | ✔ | ✔ | ✔ | ✔ | ✔ |
| Configurar escalation_rules | — | — | — | ✔ | ✔ |
| Decidir escalonamento (resposta ao grupo) | — | — | — | ✔ | ✔ |
| audit_log global | — | — | área | ✔ | ✔ |
| Recentes | escopo próprio | escopo próprio | escopo área | ✔ | ✔ |

`factory_id` em todas as policies vem do JWT; Edge Functions com service_role fazem verificação explícita de papel no código.

---

## 8. Testes propostos (todos documentais, nenhum executado)

| # | Cenário | Critério de passagem |
|---|---|---|
| T1 | 2 transações paralelas criam a mesma peça | 1 peça criada; 2.ª esperou advisory lock e caiu no cenário B |
| T2 | 2 transações em paralelo fecham ciclo no grafo | 1 falha (trigger); estado final acíclico |
| T3 | idempotency_key com payload diferente | 409; resultado anterior NÃO devolvido |
| T4 | mesma key + mesmo payload, 3× | 1 efeito, 3 respostas `already_exists` |
| T5 | timeout após efeito externo | estado `incerto`; reconciliação; zero retry cego |
| T6 | consumer reinicia mid-processing | reprocessado como no-op por operation_id |
| T7 | ação falhou final | nova interaction com parent_interaction_id; resposta original intacta |
| T8 | foto provisória | selo NÃO VALIDADA; nunca como referência oficial |
| T9 | entregue mas nunca renderizado | estado fica `entregue`; não avança sozinho |
| T10 | worker A responde interaction de B | recusado |
| T11 | 2.ª resposta do mesmo worker | `already_answered`; original intacta |
| T12 | N retries outbox na mesma criação | Recentes mostra 1 operação |
| T13 | factory A lê dados de factory B | zero resultados |
| T14 | agrupamento de recorrências | só por identificadores estruturados; textos semelhantes NÃO agrupam |
| T15 | mesmo estado do problema | sem re-alert no limiar 1 |
| T16 | amostra pequena na avaliação | "dados insuficientes" declarado |
| T17 | intervenção concluída com defeitos persistentes | NÃO declara resolução |
| T18 | recaída após intervenção | reescalonamento com o mesmo notification_key |

---

## 9. Decisões

**Aprovadas (direção):** arquitetura dos dois motores; separações duras; at-least-once; operation_id; fotos em 3 estados; estados só com evidência; agregação por notification_key; arsenal com proveniência; limiares configuráveis e auditados; proposta 24h é apenas proposta.

**Propostas pendentes:** janela de edição (24h?); cadeia de autorização `/all` e `/operator`; destinatário da assistência de recorrência; forma exata da projeção dos Recentes.

**Dependem do OWNER:** quem cria prioridade (divergência documentada — matriz dizia SUPERVISOR, documento funcional dizia CHEFE_FABRICA; proposta: SUPERVISOR cria prioridade operacional da sua área, CHEFE/OWNER criam prioridade estratégica e reordenam); limiares, destinatários e janelas do Quality Intelligence; tamanho mínimo de amostra; manuais FANUC/Fronius; WhatsApp junto com in-app; idioma por papel; horários dos turnos.

---

## 10. Estado e limites

- BLOCO 4 (fundacão Supabase): **bloqueado**, aguarda a frase exata de autorização. Nenhuma query executada.
- Migrations, reset, pgTAP, E2E, infra, deploy, Agent Swarm: **intocados**.
- Este documento é documental. Não valida migrations nem desbloqueia nada na sequência da fundação.
- Próximo passo: revisão independente do OWNER → decisão de congelamento → (eventualmente) persistência no repositório e execução das fases autorizadas.

**Changelog:** v1.0 (2026-12-25) — consolidação inicial: Entrega H corrigida + comunicação operacional + quality intelligence.
