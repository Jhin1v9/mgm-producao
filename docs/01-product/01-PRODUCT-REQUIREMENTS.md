# 01-PRODUCT-REQUIREMENTS.md — Requisitos do Produto

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-21
> **Versão:** 3.0 (maratona agent-swarm)

---

## 1. Visão

Sistema completo de gestão de produção para solda robotizada FANUC, com rastreabilidade total (quem, o quê, quando, onde) e visão em tempo real para o dono.

## 2. Requisitos Funcionais

### FR-AUTH — Autenticação

| ID | Requisito | Prioridade |
|---|---|---|
| FR-AUTH-001 | Login por matrícula (4 dígitos) + PIN (4 dígitos) | Must |
| FR-AUTH-002 | Bloqueio após 5 tentativas erradas (15 min) | Must |
| FR-AUTH-003 | WebAuthn/biometria opcional como 2º fator | Should |
| FR-AUTH-004 | Sessão persistente no celular (não pede login a cada uso) | Must |
| FR-AUTH-005 | Logout manual + auto-logout por inatividade (8h) | Must |
| FR-AUTH-006 | Troca de PIN pelo próprio operário | Should |
| FR-AUTH-007 | Login do owner: email + senha (Supabase Auth) com 2FA | Must |
| FR-AUTH-008 | Registro de dispositivo de acesso (device fingerprint) a cada login | Must |

### FR-DISP — Dispositivos (peças)

| ID | Requisito | Prioridade |
|---|---|---|
| FR-DISP-001 | Cadastro de dispositivo com QR único | Must |
| FR-DISP-002 | Escaneamento de QR pela câmera do celular | Must |
| FR-DISP-003 | Estado do dispositivo: pendente → em_produção → concluído | Must |
| FR-DISP-004 | Foto do dispositivo concluído (obrigatória) | Must |
| FR-DISP-005 | Tempo estimado vs tempo real de produção | Should |
| FR-DISP-006 | Histórico completo por dispositivo (quem produziu, quando, quanto tempo) | Must |

### FR-OP — Produção (Operator)

| ID | Requisito | Prioridade |
|---|---|---|
| FR-OP-001 | Iniciar produção: escanear QR do dispositivo + confirmar célula | Must |
| FR-OP-002 | Finalizar produção: foto + quantidade + tempo | Must |
| FR-OP-003 | Registrar parada: motivo (falha/falta_material/limpeza/outro) + início | Must |
| FR-OP-004 | Finalizar parada: timestamp automático | Must |
| FR-OP-005 | Produção em modo offline (fila de sync) | Must |
| FR-OP-006 | Visualizar histórico pessoal do dia/semana | Must |
| FR-OP-007 | Indicador visual de status online/offline | Must |
| FR-OP-008 | Produção em modo parceiro (sem turno vinculado) | Should |
| FR-OP-009 | Trocar de turno manualmente (se esqueceu de registrar) | Should |

### FR-SUPERVISOR — Administração

| ID | Requisito | Prioridade |
|---|---|---|
| FR-SUPERVISOR-001 | Dashboard em tempo real: produção atual por célula | Must |
| FR-SUPERVISOR-002 | Dashboard OEE (disponibilidade × performance × qualidade) | Must |
| FR-SUPERVISOR-003 | Gestão de operários: CRUD, ativar/desativar, reset de PIN | Must |
| FR-SUPERVISOR-004 | Gestão de dispositivos: CRUD, imprimir QRs | Must |
| FR-SUPERVISOR-005 | Gestão de turnos: definir horários, atribuir operários | Must |
| FR-SUPERVISOR-006 | Relatórios: produção por operário/célula/período (export CSV) | Must |
| FR-SUPERVISOR-007 | Alertas de parada longa (>30 min) em tempo real | Should |
| FR-SUPERVISOR-008 | Visualização de fotos de produção | Must |
| FR-SUPERVISOR-009 | Configuração de motivos de parada customizados | Should |
| FR-SUPERVISOR-010 | Gestão de múltiplas factories (trocar contexto) | Could |

### FR-DS — Design System

| ID | Requisito | Prioridade |
|---|---|---|
| FR-DS-001 | Design tokens (cores, tipografia, espaçamento) em CSS variables | Must |
| FR-DS-002 | Componentes acessíveis (WCAG AA) | Must |
| FR-DS-003 | Temas claro/escuro no Admin | Could |

## 3. Requisitos Não-Funcionais

| ID | Requisito | Meta |
|---|---|---|
| NFR-001 | Performance: login < 3s, registro de produção < 30s | Must |
| NFR-002 | Disponibilidade: 99% (Supabase SLA) | Must |
| NFR-003 | Offline: app funcional 100% sem rede | Must |
| NFR-004 | Sync: dados offline sincronizam < 10s após reconectar | Must |
| NFR-005 | Segurança: RLS em todas as tabelas, zero service key no client | Must |
| NFR-006 | Privacidade: fotos com URL assinada (expira 24h) | Must |
| NFR-007 | i18n: ES padrão, PT/CA disponíveis | Must |
| NFR-008 | Acessibilidade: WCAG 2.1 AA | Should |
| NFR-009 | Bundle: Operator < 300KB gzip inicial | Should |
| NFR-010 | Tempo real: dashboards atualizam < 5s | Must |

## 4. Casos de uso críticos (detalhados)

### UC-001: Operário registra produção (online)

1. Operário abre app (já logado)
2. Escaneia QR do dispositivo
3. Confirma célula (dropdown com células do turno)
4. Sistema valida: dispositivo pendente? operário no turno correto?
5. Produção inicia (status em_produção)
6. Ao terminar, operário tira foto
7. Sistema calcula tempo, grava, atualiza Realtime
8. Admin vê atualização em <5s

### UC-002: Operário registra produção (offline)

1-4. Igual UC-001, mas sem rede
5. Operação vai pra `sync_queue` com sync_id UUID
6. UI mostra badge "Pendente de sincronização"
7. Rede volta → Background Sync dispara
8. Edge Function processa com idempotência (sync_id dedup)
9. Badge some, histórico atualiza

### UC-003: Owner vê OEE do dia

1. Owner abre Admin
2. Dashboard carrega OEE do dia atual
3. Fórmula: disponibilidade × performance × qualidade (ver 05-BUSINESS-RULES)
4. Gráfico por hora, comparativo com ontem
5. Clicar em célula → drill-down por operário

## 5. Novos requisitos (2026-12-21) — Multi-Mesa + Defeitos

### FR-MESA — Produção por Mesa

| ID | Requisito | Prioridade |
|---|---|---|
| FR-MESA-001 | Operário seleciona 1..N mesas no início do turno | Must |
| FR-MESA-002 | Cada mesa tem timer independente | Must |
| FR-MESA-003 | Cada mesa tem contador de peças boas e ruins do dia | Must |
| FR-MESA-004 | Botão "+1 BOA" incrementa sem foto/texto | Must |
| FR-MESA-005 | Botão "+1 RUIM" abre modal com foto + texto + motivo obrigatórios | Must |
| FR-MESA-006 | Botão "TROCAR PEÇA" finaliza atual e inicia nova na mesma mesa | Must |
| FR-MESA-007 | Produção por mesa funciona offline | Must |

### FR-DEFECT — Registro de Defeitos

| ID | Requisito | Prioridade |
|---|---|---|
| FR-DEFECT-001 | Peça ruim exige foto obrigatória | Must |
| FR-DEFECT-002 | Peça ruim exige texto obrigatório | Must |
| FR-DEFECT-003 | Peça ruim exige motivo selecionado de lista | Must |
| FR-DEFECT-004 | Sistema sugere atalhos dos 2-3 motivos mais comuns daquela peça | Must |
| FR-DEFECT-005 | Campo de busca de motivos com foto de exemplo | Must |
| FR-DEFECT-006 | Defeito notifica Admin/Supervisor em tempo real | Must |
| FR-DEFECT-007 | Admin pode marcar defeito como "válido" ou "falso positivo" | Should |
| FR-DEFECT-008 | Motivos de defeito têm foto de exemplo cadastrada no Admin | Should |

### FR-SOLD — App do Soldador

| ID | Requisito | Prioridade |
|---|---|---|
| FR-SOLD-001 | Criar peça com foto + nome (autonomia total, sem aprovação) | Must |
| FR-SOLD-002 | Anexar projeto (PDF/fotos) pra referência de construção de utillaje | Should |
| FR-SOLD-003 | Definir meta total por peça (ex: 8000 Alsina no total) | Must |
| FR-SOLD-004 | Criar utillaje com foto + vincular à peça | Must |
| FR-SOLD-005 | Status "criando utillaje" (sem foto, em fabricação) | Must |
| FR-SOLD-006 | Produzir manual (solda sem máquina, sem timer) | Must |
| FR-SOLD-007 | Analisar peças "em dúvida" dos operários | Must |
| FR-SOLD-008 | Decisão: boa / ruim / reparada (sem foto obrigatória) | Must |
| FR-SOLD-009 | Peça reparada vai pras boas com badge "reparada" | Must |
| FR-SOLD-010 | Ver biblioteca compartilhada (histórico completo) | Must |
| FR-SOLD-011 | Ver atividade recente (feed em tempo real) | Must |
| FR-SOLD-012 | Ver dashboards (igual Admin — braço direito do chefe de fábrica) | Must |
| FR-SOLD-013 | Criar ações (máquina parada, consertando, etc) | Must |

### FR-EST — Modo Estimativa

| ID | Requisito | Prioridade |
|---|---|---|
| FR-EST-001 | Cronometrar tempo total de produção de uma peça | Must |
| FR-EST-002 | Marcar etapas: montar → soldar → guardar | Must |
| FR-EST-003 | Calcular estimativa de peças por dia (descontando almoço) | Must |
| FR-EST-004 | Salvar estimativa vinculada a peça + mesa + operário | Should |

### FR-META — Sistema de Metas

| ID | Requisito | Prioridade |
|---|---|---|
| FR-META-001 | Meta por peça (não geral) — cada tipo tem sua meta | Must |
| FR-META-002 | Meta é TOTAL do pedido, não por dia | Must |
| FR-META-003 | chefe de fábrica define prazo no dashboard | Must |
| FR-META-004 | Alerta quando prazo se aproxima | Should |
| FR-META-005 | Mostrar progresso: "3.247/8000 (40%) — faltam ~11 dias" | Must |

### FR-ACAO — Sistema de Ações

| ID | Requisito | Prioridade |
|---|---|---|
| FR-ACAO-001 | Operário pode criar ação: máquina parada, consertando, utillaje quebrou... | Must |
| FR-ACAO-002 | Status do operário muda automaticamente conforme ação | Must |
| FR-ACAO-003 | Utillaje quebrou → avisa soldador | Must |
| FR-ACAO-004 | Operário escolhe: "pedir ajuda" ou "consertar eu mesmo" | Must |
| FR-ACAO-005 | Ação vai pro feed de atividade em tempo real | Must |
| FR-ACAO-006 | Peça não fica indisponível, mas fica marcada que teve problema | Must |

### FR-ENC — App do chefe de fábrica

| ID | Requisito | Prioridade |
|---|---|---|
| FR-ENC-001 | Ver tudo que owner vê (dashboards, feed, biblioteca) | Must |
| FR-ENC-002 | Ações diretas: parar mesa, trocar peça, trocar utillaje | Must |
| FR-ENC-003 | Criar pedidos abertos pra funcionários (urgente/normal/baixa) | Must |
| FR-ENC-004 | Definir prioridade de peças (ordem de produção) | Must |
| FR-ENC-005 | Peças com prioridade aparecem com badge pro operário | Must |
| FR-ENC-006 | Agendamento semanal de produção (qual mesa, qual peça, quem) | Should |
| FR-ENC-007 | Checklist de qualidade customizável | Should |
| FR-ENC-008 | Assinatura digital de turno (com resumo automático) | Should |
| FR-ENC-009 | Previsão de demanda (meta vs velocidade atual vs prazo) | Must |
| FR-ENC-010 | Comparativo entre turnos | Should |
| FR-ENC-011 | Sugestões automáticas do sistema | Could |
| FR-ENC-012 | Modo "visita" (tela limpa pra apresentação) | Could |
| FR-ENC-013 | Integração WhatsApp/Telegram pra alertas | Could |
| FR-ENC-014 | Notas de voz nas mensagens | Could |
| FR-ENC-015 | Histórico de decisões (log de tudo que ele fez) | Must |

### FR-ROLE — Papéis do Sistema

| ID | Requisito | Prioridade |
|---|---|---|
| FR-ROLE-001 | Papel SOLDADOR: solda manual sem máquina, cria peças e utillajes | Must |
| FR-ROLE-002 | Papel CHEFE_FABRICA: vê produção da equipe, aprova defeitos | Must |
| FR-ROLE-003 | Papel SUPERVISOR: vê tudo do turno, analisa defeitos tempo real | Must |
| FR-ROLE-004 | Papel OPERARIO: produz com máquina, pode criar peças | Must |

**Nota do owner (2026-12-24):** Todos os papéis acima estão documentados e aprovados. SOLDADOR tem app próprio (06-SOLDADOR-APP.md). Criação de peças é colaborativa: OPERARIO, SOLDADOR, CHEFE_FABRICA e OWNER podem criar.

## 6. Fora de escopo v1

- Integração PLC (fase 2)
- Controle de qualidade SPC
- Notificações push (fase 2)
- Relatórios avançados com ML
- ~~Papel SOLDADOR~~ → Incluído e aprovado no escopo v1 — implementação pendente
- Análise de defeitos por IA (fase 3)

*Próximo documento: `02-FEATURES-CATALOG.md`*
