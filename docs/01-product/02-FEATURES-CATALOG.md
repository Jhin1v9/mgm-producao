# 02-FEATURES-CATALOG.md — Catálogo de Funcionalidades

> **Status:** DRAFT
> **Última atualização:** 2026-12-23

---

## Legenda
✅ MVP v1 | 🔶 Fase 2 | 🔵 Futuro

---

## Operator (Mobile PWA)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| OP-01 | Login matrícula+PIN | Tela de login numérica, teclado grande | ✅ |
| OP-02 | Biometria (WebAuthn) | Prompt após 1º login, ativável nas configs | 🔶 |
| OP-03 | Home do turno | Célula atual, turno, botão grande "Iniciar" | ✅ |
| OP-04 | Scanner QR | Câmera com overlay de QR (html5-qrcode) | ✅ |
| OP-05 | Form produção | Quantidade, tempo, foto (câmera nativa) | ✅ |
| OP-06 | Registro de parada | Motivo + início/fim, timer visível | ✅ |
| OP-07 | Histórico pessoal | Lista do dia/semana com badges de sync | ✅ |
| OP-08 | Badge offline | Indicador vermelho "Offline — N registros pendentes" | ✅ |
| OP-09 | Trocar turno | Seletor de turno se esqueceu de registrar | 🔶 |
| OP-10 | Modo parceiro | Produção sem vínculo de turno (ver BR-TURNO-003) | 🔶 |
| OP-11 | Trocar PIN | Form de alteração com validação | 🔶 |
| OP-12 | Notificações push | "Sincronizado!", "Parada longa detectada" | 🔶 |
| OP-13 | Pedir ajuda / Máquina parada | Botão de emergência, tela de solicitação com tipo + detalhes | ✅ |
| OP-14 | Acompanhar solicitação | Ver status: pendente → aceito → resolvido | ✅ |
| OP-15 | Detecção parada inusual | Alerta automático quando tempo sem produzir > média | ✅ |
| OP-16 | Responder alerta anomalia | "Tô produzindo" / "Preciso de ajuda" / "Parada intencional" | ✅ |

## Admin (Desktop Web)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| AD-01 | Login owner | Email+senha, 2FA opcional | ✅ |
| AD-02 | Dashboard principal | Cards: produção agora, OEE hoje, paradas ativas | ✅ |
| AD-03 | Gráfico OEE | Linha por hora, comparativo, drill-down | ✅ |
| AD-04 | Gestão operários | Tabela CRUD, ativar/desativar, reset PIN | ✅ |
| AD-05 | Gestão dispositivos | CRUD, gerar PDF de QRs em lote | ✅ |
| AD-06 | Gestão turnos | Definir horários, atribuir operários por turno | ✅ |
| AD-07 | Relatórios | Filtro por período/operário/célula, export CSV | ✅ |
| AD-08 | Monitor paradas | Lista em tempo real de paradas ativas com timer | ✅ |
| AD-09 | Galeria fotos | Grid de fotos por data/dispositivo | ✅ |
| AD-10 | Config motivos parada | CRUD de motivos customizados | 🔶 |
| AD-11 | Multi-factory | Seletor de factory no header | 🔶 |
| AD-12 | Alertas | Config de thresholds (parada > X min) | 🔶 |
| AD-13 | Tema escuro | Toggle claro/escuro | 🔵 |

## Multi-Mesa + Defeitos (novo 2026-12-21)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| MM-01 | Seleção de mesas | Operário escolhe 1..N mesas no início do turno | ✅ |
| MM-02 | Timer por mesa | Cada mesa tem timer independente | ✅ |
| MM-03 | Contador boas/ruins | Badge por mesa com total do dia | ✅ |
| MM-04 | +1 BOA | Incremento direto sem foto/texto | ✅ |
| MM-05 | +1 RUIM | Modal com foto + texto + motivo obrigatórios | ✅ |
| MM-06 | Trocar peça | Finaliza atual, inicia nova na mesma mesa | ✅ |
| MM-07 | Memória inteligente | Sugere atalhos dos motivos mais comuns da peça | ✅ |
| MM-08 | Busca de motivos | Campo de busca com foto de exemplo | ✅ |
| MM-09 | Notificação defeito | Realtime pro Admin/Supervisor | ✅ |
| MM-10 | Análise de defeito | Admin marca válido/falso positivo | 🔶 |

## Soldador (novo 2026-12-21)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| SO-01 | Criar peça (colaborativo) | Qualquer OPERARIO/SOLDADOR/CHEFE_FABRICA/OWNER pode criar. Foto + nome + projeto (PDF) + meta total | ✅ |
| SO-02 | Criar utillaje | Foto + vincular peça + status (criando/pronto) | ✅ |
| SO-03 | Produzir manual | Solda sem máquina, sem timer, quantidade + status | ✅ |
| SO-04 | Analisar dúvida | Ver foto do operário, decidir: boa/ruim/reparada | ✅ |
| SO-05 | Reparar | Marcar como reparada (sem foto, confiança) | ✅ |
| SO-06 | Ver biblioteca | Histórico completo: quem criou, quando, quantas | ✅ |
| SO-07 | Ver feed | Atividade recente em tempo real | ✅ |
| SO-08 | Ver dashboards | Tudo que Admin vê (braço direito do chefe de fábrica) | ✅ |
| SO-09 | Criar ação | Máquina parada, consertando, etc | ✅ |

## Operário — Melhorias (2026-12-21)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| OP-13 | Escolher peça da biblioteca | Ver todas as peças criadas, escolher qual produzir | ✅ |
| OP-14 | Ver meta da peça | "3.247/8000 (40%)" ao escolher | ✅ |
| OP-15 | Mesa automática | Robô definido pela mesa (1,2=fixa/3,4=giratória) | ✅ |
| OP-16 | Criar ação | Máquina parada, consertando, utillaje quebrou... | ✅ |
| OP-17 | Pedir ajuda | Botão "pedir ajuda" ou "consertar eu mesmo" | ✅ |
| OP-18 | Modo estimativa | Cronometrar peça do início ao fim, calcular/dia | ✅ |

## chefe de fábrica (novo 2026-12-21)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| EN-01 | Ver tudo | Dashboards, feed, biblioteca (igual owner) | ✅ |
| EN-02 | Ações diretas | Parar mesa, trocar peça, trocar utillaje | ✅ |
| EN-03 | Pedidos abertos | Criar pedido pra funcionário, acompanhar status | ✅ |
| EN-04 | Prioridade de peças | Definir ordem, badge pro operário | ✅ |
| EN-05 | Agendamento semanal | Qual mesa, qual peça, quem | 🔶 |
| EN-06 | Checklist qualidade | Customizável, fim de turno | 🔶 |
| EN-07 | Assinatura turno | Resumo automático + PDF | 🔶 |
| EN-08 | Previsão demanda | Meta vs velocidade vs prazo | ✅ |
| EN-09 | Comparativo turnos | Manhã vs Tarde vs Noite | 🔶 |
| EN-10 | Sugestões automáticas | Troca de mesa, prioridade, realocação | 🔵 |
| EN-11 | Modo visita | Tela limpa pra apresentação | 🔵 |
| EN-12 | WhatsApp alertas | Alertas importantes no WhatsApp | 🔵 |
| EN-13 | Notas de voz | Áudio nas mensagens | 🔵 |
| EN-14 | Histórico decisões | Log de tudo que ele fez | ✅ |

## Falta de Material (novo 2026-12-23)

> Ver `02-experience/11-FALTA-MATERIAL.md` pra especificação completa.

| ID | Feature | Descrição | Status |
|---|---|---|---|
| FM-01 | Cadastro colaborativo | Qualquer operador/soldador cria produtos, etapas e componentes — sem aprovação | ✅ |
| FM-02 | Etapas flexíveis | Produto pode ter N etapas, cada uma com nome, descrição, foto e componentes — sem robô/mesa vinculados | ✅ |
| FM-03 | Biblioteca visual | Cards com foto + nome + posição dos componentes; busca por nome ou código | ✅ |
| FM-04 | Código interno opcional | Campo livre, sem geração automática, anti-duplicata com aviso, busca por código | ✅ |
| FM-05 | Alertas progressivos | 3 níveis: Acabando → Acabou → Parada crítica; cada um com evento + notificação própria | ✅ |
| FM-06 | Notificações OWNER + Chefe | Foto, produto, etapa, componente, mesa, robô, operador, horário, código se existir | ✅ |
| FM-07 | Histórico de ocorrências | Quem registrou, quando, quem reconheceu, quem resolveu, tempo total — auditável | ✅ |
| FM-08 | Sem controle de estoque | App não conta materiais, não estima esgotamento, não alerta estoque baixo — só comunicação | ✅ |
| FM-09 | Fotografia obrigatória | Toda peça, etapa e componente precisa de foto no cadastro | ✅ |

## Fluxo de Etapas (novo 2026-12-23)

> Ver `02-experience/12-FLUXO-ETAPAS.md` pra especificação completa.

| ID | Feature | Descrição | Status |
|---|---|---|---|
| FE-01 | Quatro conceitos | Produto (definição) / Peça fabricável (contador) / Etapa (operação) / Relacionamento (composição) | ✅ |
| FE-02 | Contadores independentes | Cada peça fabricável tem contador próprio, incrementado via trigger transacional | ✅ |
| FE-03 | Composição N níveis | Produto final contém subconjuntos e componentes básicos; subconjunto contém outros subconjuntos | ✅ |
| FE-04 | Quantidade por subconjunto | `quantity_needed` com CHECK > 0 — quantas unidades entram no produto | ✅ |
| FE-05 | Sem sequência rígida | Operador fabrica o que quiser, quando quiser — app não bloqueia | ✅ |
| FE-06 | Saldo informativo | Mostra subconjuntos sobrando mas não impede operação | ✅ |
| FE-07 | Origem interna/externa | Uso de componente registrado separadamente com origem | ✅ |
| FE-08 | Retrabalho | Defeito antes não conta; defeito depois não apaga; reparo não duplica; substituta conta | ✅ |
| FE-09 | Prevenção de ciclos | Trigger com CTE recursiva + `pg_advisory_xact_lock` | ✅ |
| FE-10 | FKs compostas | Integridade de fábrica garantida no banco em todas as tabelas | ✅ |
| FE-11 | Privilégio mínimo | Só `update_piece_counter` é `SECURITY DEFINER`; validações são `SECURITY INVOKER` | ✅ |
| FE-12 | system_user | Role `NOLOGIN`, proprietária de `piece_counters` e da função privilegiada | ✅ |

## Backend (Supabase)

| # | Feature | Descrição | Prioridade |
|---|---|---|---|
| BE-01 | Auth matrícula+PIN | Edge Function valida, retorna JWT custom | ✅ |
| BE-02 | RLS multi-factory | Policies por factory_id em todas as tabelas | ✅ |
| BE-03 | Realtime | postgres_changes nas tabelas de produção/paradas | ✅ |
| BE-04 | Storage fotos | Bucket privado, URLs assinadas 24h | ✅ |
| BE-05 | Edge: registrar-producao | Valida, grava, dispara Realtime | ✅ |
| BE-06 | Edge: sync-batch | Processa fila offline com idempotência | ✅ |
| BE-07 | Edge: calcular-oee | Função SQL + agregação por período | ✅ |
| BE-08 | Edge: gerar-qrs | Gera PDF com QRs dos dispositivos | 🔶 |
| BE-09 | Trigger: atualizar_oee | Trigger Postgres recalcula OEE a cada registro | ✅ |
| BE-10 | Auditoria | Tabela audit_log com quem/fez o quê/quando | 🔶 |
| BE-11 | register-defect | Edge Function pra registro de defeito com notificação | ✅ |
| BE-12 | smart-shortcuts | Query dos motivos mais comuns por peça | ✅ |
| BE-13 | problem-reasons | CRUD de motivos com foto de exemplo | ✅ |
| BE-14 | tables | Tabela de mesas (1..N por operário) | ✅ |
| BE-15 | production_defects | Tabela de defeitos com análise | ✅ |
| BE-16 | pieces | Tabela de peças criadas pelo soldador | ✅ |
| BE-17 | utillajes | Tabela de utillajes vinculados às peças | ✅ |
| BE-18 | manual_productions | Produção manual do soldador | ✅ |
| BE-19 | doubt_analyses | Análises de dúvida pelo soldador | ✅ |
| BE-20 | actions | Ações (máquina parada, consertando...) | ✅ |
| BE-21 | time_estimates | Estimativas de tempo por peça | ✅ |
| BE-22 | requests | Pedidos abertos do chefe de fábrica | ✅ |
| BE-23 | piece_priorities | Prioridades de peças | ✅ |
| BE-24 | production_schedule | Agendamento semanal | 🔶 |
| BE-25 | checklists | Checklists customizáveis | 🔶 |
| BE-26 | shift_signatures | Assinaturas de turno | 🔶 |
| BE-27 | suggestions | Sugestões automáticas | 🔵 |
| BE-28 | decision_log | Histórico de decisões | ✅ |
| BE-29 | products | Produtos finais com foto, meta e prazo | ✅ |
| BE-30 | product_stages | Etapas de fabricação (sem robô/mesa) | ✅ |
| BE-31 | components | Componentes com foto, posição e código interno opcional | ✅ |
| BE-32 | stage_components | Vínculo N:N etapa ↔ componente | ✅ |
| BE-33 | material_shortage_events | Eventos de falta com 3 níveis + timestamps de resolução | ✅ |
| BE-34 | fabricable_pieces | Peças fabricáveis (subconjunto/produto_final/componente_basico) | ✅ |
| BE-35 | product_composition | Composição N:N com FKs compostas + triggers de validação | ✅ |
| BE-36 | piece_productions | Registro de produção (fonte de verdade) + FK composta | ✅ |
| BE-37 | piece_counters | Cache do total produzido (atualizado via trigger) | ✅ |
| BE-38 | product_component_usage | Uso de componentes com origem interna/externa + 3 FKs compostas | ✅ |

## Métricas de aceite por feature

Cada feature só fecha com:
1. Código implementado + testado (unitário)
2. Teste E2E passando (Playwright)
3. Verificado no ambiente real (build rodando)
4. Aceite do owner ou do Coordinator

*Próximo documento: `03-USER-ROLES-PERMISSIONS.md`*
