# MANIFESTO-COMPLETO.md — Manifesto do Programa Tasukete Robots

> **Versão:** 1.0 FINAL
> **Data:** 2026-12-21
> **Status:** PARA REVISÃO DO OWNER
> **Total de funcionalidades:** 200+

---

# 📱 APP OPERATOR (Mobile PWA)

## 🔐 Autenticação
- [ ] Login com matrícula (4 dígitos) + PIN (4 dígitos)
- [ ] Bloqueio após 5 tentativas erradas (15 min)
- [ ] WebAuthn/biometria opcional (fase 2)
- [ ] Sessão persistente (não pede login toda hora)
- [ ] Logout manual + auto-logout por inatividade
- [ ] Troca de PIN pelo próprio operário
- [ ] Registro de dispositivo (device fingerprint)
- [ ] Seletor de idioma no login (ES/PT/CA)

## 🏠 Home / Dashboard do Operário
- [ ] Ver turno atual (Manhã/Tarde/Noite)
- [ ] Ver mesa(s) designada(s)
- [ ] Ver peça(s) em produção
- [ ] Badge online/offline
- [ ] Contador de registros pendentes de sync
- [ ] Botão grande "INICIAR PRODUÇÃO"
- [ ] Acesso rápido: Paradas, Histórico, Config

## 📦 Produção por Mesa (Multi-Mesa)
- [ ] Selecionar mesas no início do turno (1..N)
- [ ] Timer independente por mesa
- [ ] Contador de peças boas por mesa (hoje)
- [ ] Contador de peças ruins por mesa (hoje)
- [ ] Botão "+1 BOA" (incremento direto, sem foto)
- [ ] Botão "+1 RUIM" (abre modal de defeito)
- [ ] Botão "TROCAR PEÇA" (finaliza atual, inicia nova)
- [ ] Botão "PAUSAR" (parada temporária)
- [ ] Visualização de qual robô está na mesa (automático)
- [ ] Tipo de mesa: fixa (1,2) ou giratória (3,4)

## 📚 Biblioteca de Peças
- [ ] Ver todas as peças criadas (disponíveis pra produção)
- [ ] Buscar peça por nome
- [ ] Ver foto da peça
- [ ] Ver meta de progresso (ex: 3.247/8000)
- [ ] Ver prazo da peça
- [ ] Ver badge de prioridade (🔴 urgente / 🟡 normal / 🟢 baixa)
- [ ] Selecionar peça pra produzir
- [ ] Ver projeto (PDF/fotos) da peça (se anexado)

## ⚠️ Registro de Defeito (Peça Ruim)
- [ ] Foto obrigatória da peça defeituosa
- [ ] Texto obrigatório (descrição do problema)
- [ ] Seleção de motivo obrigatória
- [ ] Atalhos inteligentes (2-3 motivos mais comuns daquela peça)
- [ ] Campo de busca de motivos
- [ ] Foto de exemplo do motivo (pra identificar visualmente)
- [ ] Opção "EM DÚVIDA" (não sabe se é defeito real)
- [ ] Envio automático pro soldador analisar

## 🔧 Sistema de Ações
- [ ] Criar ação: "Máquina parada"
- [ ] Criar ação: "Consertando" (fio, gato, etc)
- [ ] Criar ação: "Utillaje quebrou"
- [ ] Criar ação: "Utillaje sujo"
- [ ] Criar ação: "Falta material"
- [ ] Criar ação: "Outro" (descrição livre)
- [ ] Status automático muda conforme ação
- [ ] Escolher: "Pedir ajuda" ou "Consertar eu mesmo"
- [ ] Ação vai pro feed em tempo real

## ⏱ Modo Estimativa
- [ ] Cronometrar tempo total de uma peça
- [ ] Marcar etapas: Montar → Soldar → Guardar
- [ ] Timer continua durante todo o processo
- [ ] Cálculo automático: peças por dia (descontando almoço)
- [ ] Salvar estimativa vinculada a peça + mesa

## 🔄 Gerenciar Peças na Mesa
- [ ] Adicionar peça à mesa (múltiplas peças simultâneas)
- [ ] Remover peça da mesa
- [ ] Tudo logado em ações recentes
- [ ] Retomar peça interrompida na mesma sessão
- [ ] Finalizar peça atual
- [ ] Trocar peça da mesa

## 📋 Histórico Pessoal
- [ ] Ver produções do dia
- [ ] Ver produções da semana
- [ ] Badge: ✅ sincronizado / ⏳ pendente / 🔴 erro
- [ ] Filtro por peça
- [ ] Filtro por mesa
- [ ] Filtro por status (boa/ruim/em dúvida)
- [ ] Pull to refresh

## ⚙️ Configurações
- [ ] Trocar PIN
- [ ] Ativar/desativar biometria (fase 2)
- [ ] Selecionar idioma (ES/PT/CA)
- [ ] Ver informações do app (versão, build)

## 📶 Offline-First
- [ ] Funcionar 100% sem internet
- [ ] Gravar tudo no IndexedDB local
- [ ] Fila de sync automática
- [ ] Badge de registros pendentes
- [ ] Sync automático quando volta rede
- [ ] Resolução de conflitos (sync_id idempotente)

---

# 🖥️ APP SUPERVISOR (Desktop Web)

## 🔐 Autenticação
- [ ] Login com email + senha
- [ ] 2FA opcional (fase 2)
- [ ] Sessão persistente
- [ ] Logout

## 📊 Dashboard Principal
- [ ] Cards: Produção agora, OEE hoje, Paradas ativas, Operários online
- [ ] Gráfico OEE (linha por hora)
- [ ] Comparativo com ontem/semana passada
- [ ] Drill-down por célula/mesa
- [ ] Atualização em tempo real (Realtime)

## 📈 Dashboards Detalhados
- [ ] Produção por período (hora/dia/semana/mês)
- [ ] OEE completo (Disponibilidade × Performance × Qualidade)
- [ ] Defeitos por peça
- [ ] Defeitos por mesa
- [ ] Defeitos por operário
- [ ] Comparativo entre turnos
- [ ] Tendências (gráficos de linha)

## 👥 Gestão de Pessoas
- [ ] CRUD de operários (criar, editar, desativar)
- [ ] CRUD de soldadores
- [ ] CRUD de encarregados
- [ ] CRUD de supervisores (fase 2)
- [ ] Definir matrícula + PIN
- [ ] Reset de PIN
- [ ] Atribuir turno
- [ ] Atribuir mesa
- [ ] Ver histórico de produção por pessoa

## 📦 Gestão de Peças
- [ ] Ver todas as peças criadas
- [ ] Criar peça manualmente
- [ ] Editar peça
- [ ] Definir meta total
- [ ] Definir prazo
- [ ] Ver progresso (feitas/total)
- [ ] Ver histórico completo da peça
- [ ] Desativar peça

## 🛠️ Gestão de Utillajes
- [ ] Ver todos os utillajes
- [ ] Criar utillaje
- [ ] Editar utillaje
- [ ] Vincular a peça
- [ ] Status: criando / pronto / quebrado
- [ ] Ver histórico de manutenção
- [ ] Ver histórico de uso

## 🏭 Gestão de Mesas
- [ ] Ver todas as mesas
- [ ] Tipo: fixa ou giratória
- [ ] Robô vinculado
- [ ] Status: livre / ocupada / parada / manutenção
- [ ] Operário atual
- [ ] Peça atual
- [ ] Parar mesa
- [ ] Retomar mesa
- [ ] Trocar peça da mesa
- [ ] Trocar utillaje da mesa

## ⚠️ Gestão de Defeitos
- [ ] Ver galeria de defeitos (fotos)
- [ ] Filtrar por peça
- [ ] Filtrar por motivo
- [ ] Filtrar por operário
- [ ] Filtrar por data
- [ ] Analisar defeito (marcar válido/falso positivo)
- [ ] Ver análise do soldador
- [ ] Estatísticas de defeitos

## 📋 Gestão de Ações
- [ ] Ver todas as ações abertas
- [ ] Filtrar por tipo
- [ ] Filtrar por operário
- [ ] Marcar como resolvida
- [ ] Reatribuir pra outra pessoa

## 📅 Agendamento
- [ ] Agendar produção semanal
- [ ] Definir: qual mesa, qual peça, quem
- [ ] Copiar semana anterior
- [ ] Visualizar em calendário

## ⭐ Prioridades
- [ ] Definir prioridade de peças
- [ ] Ordem de produção (1, 2, 3...)
- [ ] Badge visual pro operário
- [ ] Reordenar (subir/descer)

## 📋 Pedidos
- [ ] Criar pedido pra funcionário
- [ ] Definir prioridade (urgente/normal/baixa)
- [ ] Designar pessoa específica ou "qualquer um"
- [ ] Acompanhar status (pendente/aceito/fazendo/feito)
- [ ] Cancelar pedido

## ✅ Checklists
- [ ] Criar checklist customizável
- [ ] Itens de checklist
- [ ] Marcar itens como feitos
- [ ] Só finalizar turno quando checklist completo

## 📝 Encerramento de Turno
- [ ] Resumo automático (produção, defeitos, paradas)
- [ ] Adicionar observações
- [ ] Assinatura digital
- [ ] Gerar PDF
- [ ] Arquivar

## 📊 Relatórios
- [ ] Produção por período
- [ ] Produção por operário
- [ ] Produção por peça
- [ ] Produção por mesa
- [ ] Defeitos por período
- [ ] OEE por período
- [ ] Comparativo de turnos
- [ ] Exportar CSV
- [ ] Exportar PDF

## 🔔 Alertas e Notificações
- [ ] Configurar thresholds (parada > X min)
- [ ] Configurar alertas de prazo
- [ ] Configurar alertas de meta
- [ ] Receber notificações em tempo real
- [ ] Integração WhatsApp (fase 2)

## 💬 Mensagens
- [ ] Enviar mensagem individual
- [ ] Enviar mensagem pra grupo
- [ ] Enviar mensagem pra todos
- [ ] Receber mensagens
- [ ] Histórico de mensagens
- [ ] Notificações de não-lidas

## ⚡ Ações Rápidas
- [ ] Parar todas as mesas
- [ ] Retomar todas as mesas
- [ ] Criar alerta geral
- [ ] Enviar aviso urgente

## 📜 Histórico
- [ ] Log de todas as decisões
- [ ] Quem fez o quê, quando
- [ ] Filtrar por data
- [ ] Filtrar por pessoa
- [ ] Exportar

## ⚙️ Configurações
- [ ] Dados da factory
- [ ] Turnos (horários)
- [ ] Motivos de parada
- [ ] Motivos de defeito
- [ ] Mesas
- [ ] Robôs
- [ ] Usuários e permissões

---

# 🔧 APP SOLDADOR (Mobile)

## 🔐 Autenticação
- [ ] Login com matrícula + PIN
- [ ] Papel SOLDADOR fixo

## ➕ Criar Peça
- [ ] Foto da peça (obrigatória)
- [ ] Nome da peça (obrigatório)
- [ ] Anexar projeto (PDF/fotos) — opcional
- [ ] Definir meta total (ex: 8000)
- [ ] Detalhes (opcional)
- [ ] Autonomia total — cria e já vale

## 🛠️ Criar Utillaje
- [ ] Foto do utillaje (se pronto)
- [ ] Vincular a peça (se não existir, cria na hora)
- [ ] Status: "criando" (sem foto) ou "pronto"
- [ ] Anexar projeto (opcional)
- [ ] Aparece no feed: "Soldador está criando utillaje pra X"

## 🔧 Produzir Manual
- [ ] Escolher peça da biblioteca
- [ ] Registrar quantidade
- [ ] Marcar: boa ou ruim
- [ ] Foto (opcional)
- [ ] Sem timer — turno livre
- [ ] Vai pra biblioteca compartilhada

## 🔍 Analisar Dúvidas
- [ ] Ver lista de peças "em dúvida"
- [ ] Ver foto do operário
- [ ] Ver motivo marcado
- [ ] Ver quem marcou, mesa, hora
- [ ] Decisão: ✅ boa / ❌ ruim / 🔧 reparada
- [ ] Sem foto obrigatória — confiança
- [ ] Se "reparada" → vai pras boas com badge

## 📚 Biblioteca Compartilhada
- [ ] Ver todas as peças
- [ ] Ver histórico completo
- [ ] Quem criou, quando
- [ ] Quantas foram feitas
- [ ] Por quem
- [ ] Em qual mesa
- [ ] Fotos

## 📋 Feed de Atividade
- [ ] Ver tudo em tempo real
- [ ] Produções
- [ ] Defeitos
- [ ] Ações
- [ ] Criações de peça/utillaje
- [ ] Análises

## 📊 Dashboards
- [ ] Ver tudo que Admin vê
- [ ] Produção
- [ ] OEE
- [ ] Metas
- [ ] Relatórios

## ⚠️ Criar Ações
- [ ] Máquina parada
- [ ] Consertando
- [ ] Outros

---

# ⭐ APP CHEFE_SOLDADURA (Desktop — permissão fixa)

## 📊 Visualização (tudo)
- [ ] Dashboards completos (igual owner)
- [ ] Feed de atividade em tempo real
- [ ] Status das mesas (quem, qual peça, qual robô)
- [ ] Biblioteca de peças
- [ ] Galeria de defeitos
- [ ] Relatórios

## ⚡ Ações Diretas
- [ ] Parar mesa
- [ ] Retomar mesa
- [ ] Trocar peça da mesa
- [ ] Trocar utillaje da mesa
- [ ] Reatribuir operário
- [ ] Definir prazo
- [ ] Ajustar meta

## 📋 Pedidos Abertos
- [ ] Criar pedido pra funcionário
- [ ] Prioridade: urgente/normal/baixa
- [ ] Designar pessoa ou "qualquer"
- [ ] Acompanhar status
- [ ] Cancelar

## ⭐ Prioridades
- [ ] Definir ordem de produção das peças
- [ ] Badge visual pro operário
- [ ] Reordenar

## 📅 Agendamento
- [ ] Agendar semana
- [ ] Qual mesa, qual peça, quem
- [ ] Copiar semana

## ✅ Checklist
- [ ] Criar checklist customizável
- [ ] Marcar itens
- [ ] Finalizar turno só quando completo

## 📝 Encerramento
- [ ] Resumo automático
- [ ] Observações
- [ ] Assinatura digital
- [ ] PDF

## 📈 Previsão
- [ ] Meta vs velocidade atual
- [ ] Dias restantes
- [ ] Alerta de prazo apertado

## 📊 Comparativos
- [ ] Entre turnos
- [ ] Entre operários
- [ ] Entre peças

## 💡 Sugestões
- [ ] Troca de mesa
- [ ] Prioridade
- [ ] Realocação

## 🎬 Modo Visita
- [ ] Tela limpa pra apresentação
- [ ] Sem dados sensíveis

## 📱 WhatsApp
- [ ] Alertas importantes no WhatsApp

## 🎤 Notas de Voz
- [ ] Áudio nas mensagens

## 📜 Histórico
- [ ] Log de decisões
- [ ] Exportar

---

# 🏭 SISTEMA / BACKEND

## 🗄️ Banco de Dados (20+ tabelas)
- [ ] factories (multi-factory)
- [ ] profiles (usuários)
- [ ] operators (operários)
- [ ] cells (células)
- [ ] devices (dispositivos)
- [ ] shifts (turnos)
- [ ] operator_shifts (vínculo)
- [ ] production_records (produção)
- [ ] downtimes (paradas)
- [ ] downtime_reasons (motivos)
- [ ] access_logs (auditoria)
- [ ] tables (mesas)
- [ ] production_defects (defeitos)
- [ ] problem_reasons (motivos de defeito)
- [ ] pieces (peças)
- [ ] utillajes (utillajes)
- [ ] manual_productions (produção manual)
- [ ] doubt_analyses (análises)
- [ ] actions (ações)
- [ ] time_estimates (estimativas)
- [ ] requests (pedidos)
- [ ] piece_priorities (prioridades)
- [ ] production_schedule (agendamento)
- [ ] checklists (checklists)
- [ ] shift_signatures (assinaturas)
- [ ] suggestions (sugestões)
- [ ] decision_log (histórico)

## 🔐 Segurança
- [ ] RLS em todas as tabelas
- [ ] JWT com claims custom
- [ ] bcrypt pra PIN
- [ ] Rate limiting
- [ ] Audit log
- [ ] Bucket privado pra fotos
- [ ] URL assinada (24h)

## 🔄 Realtime
- [ ] postgres_changes
- [ ] Canal production
- [ ] Canal downtimes
- [ ] Canal defects
- [ ] Canal actions
- [ ] Broadcast events

## 📶 Sync Offline
- [ ] IndexedDB (Dexie.js)
- [ ] sync_queue
- [ ] sync_id UUID (idempotência)
- [ ] Background Sync API
- [ ] Retry com exponential backoff
- [ ] Resolução de conflitos

## 🌐 API (15+ endpoints)
- [ ] POST /login-operator
- [ ] POST /register-production
- [ ] POST /sync-batch
- [ ] GET /calculate-oee
- [ ] POST /register-downtime
- [ ] POST /close-downtime
- [ ] POST /register-defect
- [ ] GET /smart-shortcuts
- [ ] GET /problem-reasons
- [ ] POST /create-piece
- [ ] POST /create-utillaje
- [ ] POST /manual-production
- [ ] POST /analyze-doubt
- [ ] POST /create-action
- [ ] POST /time-estimate
- [ ] POST /create-request
- [ ] POST /set-piece-priority
- [ ] POST /schedule-production
- [ ] POST /sign-shift

## 🌍 i18n
- [ ] Espanhol (padrão)
- [ ] Português
- [ ] Catalão

## 📱 PWA
- [ ] Manifest.json
- [ ] Service Worker
- [ ] Cache strategy
- [ ] Install prompt
- [ ] Offline fallback

---

# 👥 PAPÉIS E PERMISSÕES

**AUTORIDADE ADMINISTRATIVA:** OWNER (máximo — controla a plataforma)
**HIERARQUIA OPERACIONAL:** CHEFE_SOLDADURA > SUPERVISOR > SOLDADOR/OPERARIO
**RELACIONAL:** PARCEIRO (relação entre operários, não cargo)

| Papel | Dimensão | Ver tudo | Administrar | Produzir | Analisar |
|---|---|---|---|---|---|
| OWNER | Administrativa | ✅ | ✅ | ❌ | ✅ |
| CHEFE_SOLDADURA | Operacional | ✅ | ❌ (operação) | ❌ | ✅ |
| SUPERVISOR | Operacional | ✅ (turno) | ❌ | ❌ | ✅ |
| SOLDADOR | Operacional | ✅ | ❌ | ✅ (manual) | ✅ |
| OPERARIO | Operacional | ❌ (só seu) | ❌ | ✅ (máquina) | ❌ |
| PARCEIRO | Relacional | ❌ (só seu) | ❌ | ✅ (máquina) | ❌ |

---

# 📊 MÉTRICAS E RELATÓRIOS

- [ ] OEE (Disponibilidade × Performance × Qualidade)
- [ ] Produção por hora/dia/semana/mês
- [ ] Produção por operário
- [ ] Produção por peça
- [ ] Produção por mesa
- [ ] Defeitos por peça
- [ ] Defeitos por motivo
- [ ] Defeitos por operário
- [ ] Tempo médio de produção
- [ ] Tempo de parada
- [ ] Velocidade de produção
- [ ] Meta vs realizado
- [ ] Previsão de conclusão
- [ ] Comparativo de turnos

---

# 🔮 FASE 2 (futuro)

## Integração FANUC (Dream Mode — brainstorm owner 2026-12-21)

### Monitoramento em tempo real
- [ ] Ver status de cada robô (produzindo/parado/erro/manual)
- [ ] Ver linha atual do programa (ex: 47/120)
- [ ] Ver modo (automático/manual)
- [ ] Ver erro atual (ARC START ERROR, etc)
- [ ] Ver peça sendo produzida
- [ ] Ver programa rodando

### Logs de erros detalhados
- [ ] Timestamp exato do erro
- [ ] Tipo do erro (ARC START ERROR, etc)
- [ ] Mesa afetada
- [ ] Peça sendo produzida
- [ ] Programa rodando
- [ ] Linha do programa
- [ ] Operário responsável
- [ ] Exportar log

### Teach Pendant Virtual
- [ ] Ver linha atual do programa em tempo real
- [ ] Navegar pelas linhas (anterior/próxima)
- [ ] Ver posição do robô em 3D
- [ ] Pausar/continuar (remoto)
- [ ] Ver modo (automático/manual)
- [ ] Visualizar pontos de solda

### Visualização do chão de fábrica
- [ ] Mapa em tempo real das mesas
- [ ] Qual robô tá em qual mesa
- [ ] Status visual (🟢🔴🟡)
- [ ] Quem tá operando
- [ ] Qual peça tá sendo feita

### Notificações de erro
- [ ] Push pro owner quando erro
- [ ] Push pro chefe de soldadura quando erro
- [ ] Detalhes do erro na notificação

## Outras fase 2
- [ ] Notificações push (geral)
- [ ] Papel SOLDADOR completo
- [ ] Análise de defeitos por IA
- [ ] Relatórios avançados com ML
- [ ] Tema escuro
- [ ] App nativo (Capacitor)
- [ ] API pública / webhooks

---

# ✅ CHECKLIST FINAL

- [ ] Todas as funcionalidades documentadas
- [ ] Schema completo
- [ ] API completa
- [ ] Telas desenhadas
- [ ] Permissões definidas
- [ ] Fluxos mapeados
- [ ] Regras de negócio claras
- [ ] Critérios de aceite definidos

---

**TOTAL ESTIMADO: 250+ funcionalidades**

**Próximo passo:** Owner revisa e aprova → swarm começa a implementar

---

## PROGRAM INTELLIGENCE (Editor FANUC + Identificação de Pontos)

### Editor de Programas (VS Code + Teach Pendant virtual)

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-01 | Importação de programas FANUC | Upload de programa .TP, parsing automático |
| PI-02 | Versionamento de programas | Detecção automática de nova versão |
| PI-03 | Visualização com sintaxe FANUC | Linhas numeradas, highlight de instruções |
| PI-04 | Navegação por instruções | Arc Start, Arc End, movimentos, posições |
| PI-05 | Pesquisa de instruções | Busca por tipo, linha, conteúdo |
| PI-06 | Editor de texto livre | Estilo VS Code para notas gerais |

### Identificação de Pontos de Solda

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-07 | Identificação estruturada | Tipo, localização, descrição, foto |
| PI-08 | Identidade permanente | Nome semântico (ex: "pezinho esquerdo") |
| PI-09 | Não depende de nº de linha | Linhas mudam, identidade não |
| PI-10 | Detecção de mudança semântica | Se Arc Start mudar → sinaliza OWNER |
| PI-11 | Sincronização FANUC → TASUKETE | Compara versões, valida anotações |
| PI-12 | Histórico de alterações | Autor, data, versão de cada mudança |

### Fotografias Técnicas (OWNER)

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-13 | Foto principal obrigatória | Identificação inicial do ponto |
| PI-14 | Fotos adicionais opcionais | Diferentes ângulos |
| PI-15 | Imagem geral da peça | Com indicação da região |
| PI-16 | Imagem aproximada | Close da união/soldadura |
| PI-17 | Galeria por ponto | Todas as fotos de um arco |

### Anotações em 2 Níveis

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-18 | Nível estruturado | YAML com tipo, localização, instrução |
| PI-19 | Nível livre | Comentário técnico em texto |
| PI-20 | Combinação | Luna recebe ambos os níveis |

### Program Intelligence pra Luna

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-21 | Consulta de correspondência | Ocorrência → instrução identificada |
| PI-22 | Cruzamento de dados | Ocorrências + schedule + histórico |
| PI-23 | Análise de padrões | Retrabalhos na mesma região |
| PI-24 | Contexto técnico | Parâmetros, feedback, versão |

### Separação de Fotografias

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-25 | Foto técnica (OWNER) | Referência interna, operário nunca vê |
| PI-26 | Foto de ocorrência (operário) | Vai pro time técnico |
| PI-27 | Política por tipo de problema | Foto opcional ou obrigatória |

### Fluxo do Operário (Registro Rápido)

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-28 | Seleção de problema | Biblioteca global |
| PI-29 | Seleção de localização | Biblioteca da peça |
| PI-30 | Foto de ocorrência | Opcional/obrigatória por política |
| PI-31 | Registro em poucos cliques | Sem análise visual, sem fricção |

### Regras do Operário (NÃO fazer)

| # | Regra |
|---|---|
| PI-32 | Não analisar fotos de referência |
| PI-33 | Não conhecer instruções FANUC |
| PI-34 | Não identificar linhas de programa |
| PI-35 | Não interpretar schedules |
| PI-36 | Não diagnosticar tecnicamente |
| PI-37 | Não procurar em menus complexos |

---

### Hierarquia de Acesso ao Program Intelligence

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-38 | Acesso por perfil | Operador registra, OWNER edita identificações |
| PI-39 | Operador: registro problema+localização | Sem ver linhas FANUC |
| PI-40 | Soldador: consultar ocorrências | Acompanhar retrabalhos |
| PI-41 | Supervisor: consultar dados | Acompanhar produção |
| PI-42 | Chefe de Soldadura: consultar análises | Contexto técnico |
| PI-43 | OWNER: acesso global + edição técnica | Identificações de programas |

### Editor de Programas — Funcionalidades Avançadas

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-44 | Identificar Arc Start com nome da região | Mapeamento físico |
| PI-45 | Identificar Arc End e schedules | Completude técnica |
| PI-46 | Associar múltiplas instruções à mesma região | Quando necessário |
| PI-47 | Contar pontos de soldadura do programa | Estatísticas |
| PI-48 | Comparar versões de programas | Diff visual |
| PI-49 | Consultar histórico de alterações | Auditoria completa |

### Interface do Operador (Registro Simplificado)

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-50 | Seleção de problema (catálogo global) | Solda escorrendo, porosidade, etc. |
| PI-51 | Seleção de localização (catálogo da peça) | Pezinho esquerdo, orelha, etc. |
| PI-52 | Opção "Não sei identificar" | Quando operário não sabe |
| PI-53 | Observação adicional opcional | Campo livre |

### Ligação Inteligente Operador → Programa

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-54 | Correspondência automática | Problema+local → instrução FANUC |
| PI-55 | Context Engine | TASUKETE resolve a associação |
| PI-56 | Luna AI: análise de recorrência | Cruzamento de dados |
| PI-57 | Identificação de padrões | "30x solda escorrendo no pezinho" |

### Decisão Técnica Fundamental

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-58 | Identificador estável da instrução | Não depende de nº de linha |
| PI-59 | Versão exata do programa | Rastreabilidade completa |
| PI-60 | Auditoria de alterações | Quem, quando, o que mudou |
| PI-61 | Reconstrução de referências antigas | Defeito antigo → instrução atual |

### Resultado a Longo Prazo

| # | Funcionalidade | Descrição |
|---|---|---|
| PI-62 | Mapa técnico de cada programa | Pontos identificados ao longo do tempo |
| PI-63 | Análise de recorrência por região | Padrões físicos |
| PI-64 | Análise de recorrência por instrução | Padrões técnicos |
| PI-65 | Query: "5 pontos com mais retrabalho" | Resposta da Luna |
| PI-66 | Transformação de dados | Registos → inteligência industrial |

---

### Luna AI — Industrial Welding Intelligence

| # | Funcionalidade | Descrição |
|---|---|---|
| LAI-01 | Technical Knowledge Base | Biblioteca técnica pesquisável |
| LAI-02 | FANUC Program Intelligence | Interpretação de programas |
| LAI-03 | Robot–Table–Piece Context Engine | Contexto físico completo |
| LAI-04 | Welding Diagnosis Engine | Diagnóstico de defeitos |
| LAI-05 | Visual Quality Intelligence | Análise visual (futuro) |
| LAI-06 | Rework Pattern Analysis | Análise de padrões |
| LAI-07 | Process Optimization | Otimização de processo |
| LAI-08 | Continuous Learning | Aprendizado contínuo |
| LAI-09 | Automated Industrial Reports | Relatórios automáticos |

### Luna AI — Capacidades

| # | Funcionalidade | Descrição |
|---|---|---|
| LAI-10 | Interpretar programas FANUC | Estrutura completa |
| LAI-11 | Identificar instruções | Arc Start/End, movimentos, schedules |
| LAI-12 | Consultar identificações OWNER | Contexto técnico |
| LAI-13 | Relacionar defeitos ↔ localizações ↔ instruções | Correlação automática |
| LAI-14 | Analisar fotos de ocorrências | Quando validado |
| LAI-15 | Consultar parâmetros de fontes | Feedback Fronius |
| LAI-16 | Comparar programas e versões | Diff técnico |
| LAI-17 | Identificar problemas recorrentes | Padrões |
| LAI-18 | Analisar retrabalho por múltiplas dimensões | Peça, robô, mesa, programa, localização, período |
| LAI-19 | Investigar possíveis causas | Hipóteses fundamentadas |
| LAI-20 | Recomendações com evidências | Factos vs hipóteses vs correlações |
| LAI-21 | Relatórios de produção/qualidade/eficiência | Automatizados |

### Luna AI — Recomendações Técnicas

| # | Funcionalidade | Descrição |
|---|---|---|
| LAI-22 | Problema observado | Descrição do defeito |
| LAI-23 | Peça e localização afetadas | Contexto físico |
| LAI-24 | Robô e programa envolvidos | Contexto técnico |
| LAI-25 | Instrução FANUC relacionada | Arc Start específico |
| LAI-26 | Linha atual na versão | Referência rápida |
| LAI-27 | Schedule/procedimento associado | Parâmetros |
| LAI-28 | Histórico de ocorrências semelhantes | Recorrência |
| LAI-29 | Dados da fonte de soldadura | Feedback disponível |
| LAI-30 | Documentação técnica consultada | Base de conhecimento |
| LAI-31 | Possíveis causas | Hipóteses |
| LAI-32 | Grau de confiança | Nível de evidência |
| LAI-33 | Testes recomendados | Ações pra validar |

### Sincronização FANUC

| # | Funcionalidade | Descrição |
|---|---|---|
| SYNC-01 | Detecção de alterações | Compara conteúdo e estrutura |
| SYNC-02 | LOOP/PAUSE/limpeza/CALL PROGRAM | Não invalidam identificações |
| SYNC-03 | Deslocamento de linha | Não invalida identificação |
| SYNC-04 | Programa desatualizado | Aviso + sincronização |
| SYNC-05 | Validação pós-atualização | Preserva válidas, sinaliza duvidosas |
| SYNC-06 | Histórico preservado | Versões e anotações nunca apagadas |

### Auditoria e Segurança

| # | Funcionalidade | Descrição |
|---|---|---|
| AUD-01 | Auditoria completa do editor | Quem, quando, o quê |
| AUD-02 | Auditoria de ocorrências | Rastreabilidade total |
| AUD-03 | Modo leitura primeiro | Sem comando do robô |
| AUD-04 | Sem alteração automática | Programas/parâmetros sob controle humano |

### Métricas e Inteligência Industrial

| # | Funcionalidade | Descrição |
|---|---|---|
| MET-01 | Defeitos mais frequentes | Ranking |
| MET-02 | Localizações com maior incidência | Ranking por região |
| MET-03 | Problemas por peça/robô/programa/instrução/schedule | Análise multidimensional |
| MET-04 | Evolução por versão | Antes/depois |
| MET-05 | Tempo em retrabalho | Custo operacional |
| MET-06 | Taxa de retrabalho | % sobre produção |
| MET-07 | First Pass Yield | % aprovadas primeira |
| MET-08 | Comparação robôs/turnos | Benchmarking |

---

**Totais do módulo:**
- Owner Program Intelligence: 66 funcionalidades (PI-01 a PI-66)
- Luna AI: 24 funcionalidades (LAI-01 a LAI-24)
- Sincronização FANUC: 6 funcionalidades (SYNC-01 a SYNC-06)
- Auditoria: 4 funcionalidades (AUD-01 a AUD-04)
- Métricas: 8 funcionalidades (MET-01 a MET-08)
