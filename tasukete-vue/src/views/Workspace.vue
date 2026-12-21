<template>
  <div class="workspace" :class="{ 'sidebar-open': sidebarOpen }">
    <!-- SIDEBAR -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <FanucLogo :size="48" :animado="true" class="sidebar-logo" />
        <div class="sidebar-title">
          <h1>Tasukete</h1>
          <span>Admin Panel</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <span class="nav-label">Principal</span>
          <button v-for="item in navPrincipal" :key="item.id"
            @click="secaoAtiva = item.id"
            :class="{ active: secaoAtiva === item.id }"
            class="nav-item">
            <component :is="item.icon" :size="20" class="nav-icon" />
            <span class="nav-text">{{ item.label }}</span>
            <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
          </button>
        </div>

        <div class="nav-section">
          <span class="nav-label">Produção</span>
          <button v-for="item in navProducao" :key="item.id"
            @click="secaoAtiva = item.id"
            :class="{ active: secaoAtiva === item.id }"
            class="nav-item">
            <span class="nav-icon"><component :is="item.icon" :size="18" /></span>
            <span class="nav-text">{{ item.label }}</span>
          </button>
        </div>

        <div class="nav-section">
          <span class="nav-label">Sistema</span>
          <button v-for="item in navSistema" :key="item.id"
            @click="item.acao ? item.acao() : secaoAtiva = item.id"
            :class="{ active: secaoAtiva === item.id, 'nav-action': item.acao }"
            class="nav-item">
            <span class="nav-icon"><component :is="item.icon" :size="18" /></span>
            <span class="nav-text">{{ item.label }}</span>
            <span v-if="item.badge" class="nav-badge warn">{{ item.badge }}</span>
          </button>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="user-card">
          <img v-if="auth.user?.foto" :src="auth.user.foto" class="user-avatar">
          <div v-else class="user-avatar-placeholder">{{ auth.user?.nome?.charAt(0) }}</div>
          <div class="user-info">
            <strong>{{ auth.user?.nome }}</strong>
            <span>{{ auth.user?.role }}</span>
          </div>
          <button @click="logout" class="btn-logout" title="Sair"><LogOut :size="20" /></button>
        </div>

        <!-- MODO OPERÁRIO -->
        <button 
          v-if="auth.user?.role === 'owner' || auth.user?.role === 'admin'"
          @click="toggleModoOperario"
          class="modo-operario-btn"
        >
          <UserCog :size="16" />
          Modo Operário
        </button>
      </div>
    </aside>

    <!-- OVERLAY MOBILE -->
    <div v-if="sidebarOpen" class="sidebar-overlay" @click="sidebarOpen = false"></div>

    <!-- MAIN -->
    <main class="main">
      <!-- TOPBAR -->
      <header class="topbar">
        <button @click="sidebarOpen = !sidebarOpen" class="btn-menu"><Menu :size="24" /></button>

        <!-- LOGO FANUC ANIMADA -->
        <div class="header-brand">
          <FanucLogo :size="48" animado :soldando="true" />
          <div class="brand-text">
            <h1 class="brand-name">TASUKETE</h1>
            <span class="brand-sub">{{ secaoTitulo }}</span>
          </div>
        </div>

        <div class="topbar-actions">

          <button class="icon-btn" @click="mostrarNotificacoes = true" title="Notificações">
            <Bell :size="22" /><span v-if="notificacoesNaoLidas" class="dot"></span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <!-- CONTEÚDO -->
      <div class="content">
        <!-- VISÃO GERAL -->
        <section v-if="secaoAtiva === 'visao'" class="section">
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Produção Hoje</span>
              <span class="stat-value">{{ stats.producaoHoje }}</span>
              <span class="stat-sub">Meta: {{ producaoStore.meta || '—' }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Operários Ativos</span>
              <span class="stat-value">{{ stats.ativos }}</span>
              <span class="stat-sub">de {{ stats.totalOperarios }} total</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Eficiência</span>
              <span class="stat-value">{{ stats.eficiencia }}%</span>
              <div class="progress-bar"><div class="progress-fill" :style="{width: stats.eficiencia+'%'}"></div></div>
            </div>
            <div class="stat-card warn" v-if="stats.alertas > 0">
              <span class="stat-label">Alertas</span>
              <span class="stat-value">{{ stats.alertas }}</span>
              <span class="stat-trend down">Requer atenção</span>
            </div>
          </div>

          <!-- OEE + CYCLE TIME + FPY -->
          <div class="card oee-card" :class="oeeHoje.classificacao">
            <div class="oee-header">
              <h3><Zap :size="14" /> OEE — Eficiência Geral do Equipamento</h3>
              <span class="oee-score" :class="oeeHoje.classificacao">{{ oeeHoje.oee }}%</span>
            </div>

            <div class="oee-grid">
              <!-- Disponibilidade -->
              <div class="oee-metrico" :class="oeeHoje.disponibilidade >= 90 ? 'boa' : oeeHoje.disponibilidade >= 70 ? 'media' : 'ruim'">
                <div class="oee-metrico-header">
                  <span class="oee-metrico-label">Disponibilidade</span>
                  <span class="oee-metrico-valor">{{ oeeHoje.disponibilidade }}%</span>
                </div>
                <div class="oee-bar">
                  <div class="oee-bar-fill" :style="{ width: oeeHoje.disponibilidade + '%' }"></div>
                </div>
                <span class="oee-metrico-sub">{{ oeeHoje.tempoProduzindo }}min produzindo / {{ oeeHoje.tempoParado }}min parado</span>
              </div>

              <!-- Performance -->
              <div class="oee-metrico" :class="oeeHoje.performance >= 90 ? 'boa' : oeeHoje.performance >= 70 ? 'media' : 'ruim'">
                <div class="oee-metrico-header">
                  <span class="oee-metrico-label">Performance</span>
                  <span class="oee-metrico-valor">{{ oeeHoje.performance }}%</span>
                </div>
                <div class="oee-bar">
                  <div class="oee-bar-fill" :style="{ width: oeeHoje.performance + '%' }"></div>
                </div>
                <span class="oee-metrico-sub">{{ oeeHoje.pecasPorHora }}/h (ideal: 10/h)</span>
              </div>

              <!-- Qualidade -->
              <div class="oee-metrico" :class="oeeHoje.qualidade >= 95 ? 'boa' : oeeHoje.qualidade >= 85 ? 'media' : 'ruim'">
                <div class="oee-metrico-header">
                  <span class="oee-metrico-label">Qualidade</span>
                  <span class="oee-metrico-valor">{{ oeeHoje.qualidade }}%</span>
                </div>
                <div class="oee-bar">
                  <div class="oee-bar-fill" :style="{ width: oeeHoje.qualidade + '%' }"></div>
                </div>
                <span class="oee-metrico-sub">First-pass yield: {{ firstPassYield }}%</span>
              </div>
            </div>

            <!-- Cycle Time -->
            <div class="cycle-time-row" v-if="cycleTime.atual > 0">
              <div class="cycle-time-item">
                <span class="cycle-label">Tempo de ciclo médio</span>
                <strong class="cycle-valor" :class="cycleTime.desvio > 10 ? 'ruim' : cycleTime.desvio > 0 ? 'media' : 'boa'">
                  {{ Math.floor(cycleTime.atual / 60) }}min {{ cycleTime.atual % 60 }}s
                </strong>
              </div>
              <div class="cycle-time-item">
                <span class="cycle-label">Último intervalo</span>
                <strong class="cycle-valor" :class="cycleTime.trend">
                  {{ Math.floor(cycleTime.ultimo / 60) }}min {{ cycleTime.ultimo % 60 }}s
                  <span class="cycle-trend">{{ cycleTime.trend === 'melhorando' ? '↓' : cycleTime.trend === 'piorando' ? '↑' : '→' }}</span>
                </strong>
              </div>
              <div class="cycle-time-item">
                <span class="cycle-label">Ideal</span>
                <strong class="cycle-valor">6min 0s</strong>
              </div>
              <div class="cycle-time-item">
                <span class="cycle-label">Desvio</span>
                <strong class="cycle-valor" :class="cycleTime.desvio > 10 ? 'ruim' : cycleTime.desvio > 0 ? 'media' : 'boa'">
                  {{ cycleTime.desvio > 0 ? '+' : '' }}{{ cycleTime.desvio }}%
                </strong>
              </div>
            </div>
          </div>

          <!-- PARETO DE PERDAS -->
          <div class="card pareto-card" v-if="paretoPerdas.length > 0">
            <div class="card-header">
              <h3><BarChart3 :size="14" /> Pareto de Perdas — Top Motivos de Parada</h3>
              <span class="pareto-total">{{ paretoPerdas.reduce((s, p) => s + p.count, 0) }} paradas hoje</span>
            </div>

            <div class="pareto-lista">
              <div 
                v-for="(item, index) in paretoPerdas" 
                :key="item.motivo"
                class="pareto-item"
                :class="{ 'top-1': index === 0, 'top-2': index === 1, 'top-3': index === 2 }"
              >
                <div class="pareto-header">
                  <span class="pareto-rank">#{{ index + 1 }}</span>
                  <strong class="pareto-motivo">{{ item.motivo }}</strong>
                  <span class="pareto-count">{{ item.count }}x</span>
                </div>
                <div class="pareto-bar-container">
                  <div 
                    class="pareto-bar" 
                    :style="{ width: (item.count / paretoPerdas[0].count * 100) + '%' }"
                  ></div>
                </div>
                <div class="pareto-footer">
                  <span class="pareto-tempo"><Clock :size="14" /> {{ item.tempoMin }}min total</span>
                  <span class="pareto-percent">{{ item.percent }}% das paradas</span>
                </div>
              </div>
            </div>
          </div>

          <!-- DASHBOARD DETALHADO POR PEÇA -->
          <div class="card dashboard-pecas-card">
            <div class="card-header">
              <h3><Package :size="14" /> Produção por Peça Hoje</h3>
              <span class="pecas-count">{{ producaoPorPeca.length }} tipos</span>
            </div>

            <!-- RESUMO GERAL -->
            <div class="resumo-geral">
              <div class="resumo-item">
                <span class="resumo-num">{{ resumoGeral.total }}</span>
                <span class="resumo-label">Total</span>
              </div>
              <div class="resumo-item boas">
                <span class="resumo-num">{{ resumoGeral.boas }}</span>
                <span class="resumo-label">Boas</span>
              </div>
              <div class="resumo-item defeitos">
                <span class="resumo-num">{{ resumoGeral.defeitos }}</span>
                <span class="resumo-label">Defeitos</span>
              </div>
              <div class="resumo-item retrabalhos">
                <span class="resumo-num">{{ resumoGeral.retrabalhos }}</span>
                <span class="resumo-label">Retrabalho</span>
              </div>
              <div class="resumo-item qualidade" :class="resumoGeral.qualidade >= 95 ? 'boa' : resumoGeral.qualidade >= 85 ? 'media' : 'ruim'">
                <span class="resumo-num">{{ resumoGeral.qualidade }}%</span>
                <span class="resumo-label">Qualidade</span>
              </div>
            </div>

            <!-- LISTA DE PEÇAS -->
            <div class="pecas-lista">
              <div v-if="producaoPorPeca.length === 0" class="pecas-empty">
                Nenhuma peça registrada hoje ainda
              </div>

              <div 
                v-for="peca in producaoPorPeca" 
                :key="peca.nome"
                class="peca-card"
                :data-peca="peca.nome"
              >
                <div class="peca-header">
                  <strong class="peca-nome">{{ peca.nome }}</strong>
                  <span class="peca-total">{{ peca.total }} peças</span>
                </div>

                <div class="peca-contadores">
                  <div class="peca-contador boas">
                    <span class="peca-num">{{ peca.boas }}</span>
                    <span class="peca-label">Boas</span>
                  </div>
                  <div class="peca-contador defeitos">
                    <span class="peca-num">{{ peca.defeitos }}</span>
                    <span class="peca-label">Defeitos</span>
                  </div>
                  <div class="peca-contador retrabalhos">
                    <span class="peca-num">{{ peca.retrabalhos }}</span>
                    <span class="peca-label">Retrabalho</span>
                  </div>
                  <div class="peca-contador tempo">
                    <span class="peca-num">{{ formatarHora(peca.ultimaVez) }}</span>
                    <span class="peca-label">Última</span>
                  </div>
                </div>

                <div class="peca-operarios">
                  <span class="peca-operarios-label">Por quem:</span>
                  <div class="peca-operarios-lista">
                    <span 
                      v-for="(stats, nome) in peca.operarios" 
                      :key="nome"
                      class="peca-operario-badge"
                      :class="{ 'tem-defeito': stats.defeitos > 0 }"
                    >
                      {{ nome }}: {{ stats.boas }}<Check :size="12" /> {{ stats.defeitos > 0 ? stats.defeitos + '<X :size="12" />' : '' }} {{ stats.retrabalhos > 0 ? stats.retrabalhos + '<RotateCcw :size="14" />' : '' }}
                    </span>
                  </div>
                </div>

                <div class="peca-qualidade-bar">
                  <div 
                    class="peca-qualidade-fill"
                    :class="peca.boas / peca.total >= 0.95 ? 'boa' : peca.boas / peca.total >= 0.85 ? 'media' : 'ruim'"
                    :style="{ width: (peca.boas / peca.total * 100) + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="card">
              <h3>Produção por Hora</h3>
              <div class="chart-with-labels">
                <div v-if="producaoPorHora.every(h => h.valor === 0)" style="text-align:center;color:var(--mut);padding:40px 20px;font-size:14px">
                  Sem registros de produção ainda hoje
                </div>
                <template v-else>
                  <div v-for="(h, i) in producaoPorHora" :key="i" class="bar-wrapper">
                    <div class="bar" :style="{height: h.valor+'%'}"></div>
                    <span class="bar-label">{{ h.hora }}</span>
                  </div>
                </template>
              </div>
            </div>
            <div class="card">
              <h3>Status das Mesas</h3>
              <div class="mesas-status">
                <div v-for="mesa in mesasStatus" :key="mesa.id" class="mesa-item" :class="mesa.status">
                  <span class="mesa-nome">{{ mesa.nome }}</span>
                  <span class="mesa-info">{{ mesa.operario || 'Livre' }}</span>
                  <span class="mesa-dot"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="card">
              <h3>Atividade Recente</h3>
              <div class="feed">
                <div v-if="atividadeRecente.length === 0" style="text-align:center;color:var(--mut);padding:40px 20px;font-size:14px">
                  Nenhuma atividade registrada hoje
                </div>
                <div v-else v-for="(item, i) in atividadeRecente" :key="i" class="feed-item">
                  <component :is="item.icon" :size="18" class="feed-icon" :class="item.tipo" />
                  <div class="feed-content">
                    <p>{{ item.texto }}</p>
                    <span class="feed-time">{{ item.hora }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card" v-if="alertasReais.length > 0">
              <h3>Alertas</h3>
              <div class="alertas-lista">
                <div v-for="(alerta, i) in alertasReais" :key="i" class="alerta-item" :class="alerta.tipo">
                  <component :is="alerta.icon" :size="18" class="alerta-icon" />
                  <div class="alerta-content">
                    <strong>{{ alerta.titulo }}</strong>
                    <p>{{ alerta.descricao }}</p>
                    <span class="alerta-hora">{{ alerta.hora }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card alertas-card" v-if="alertasInteligentes.length > 0">
              <div class="alertas-header">
                <h3>Alertas Inteligentes</h3>
                <span class="alertas-count">{{ alertasInteligentes.length }}</span>
              </div>
              <div class="alertas-lista">
                <div v-for="(alerta, i) in alertasInteligentes" :key="i" class="alerta-item" :class="alerta.nivel" @click="alerta.acao && alerta.acao()">
                  <component :is="alerta.icon" :size="18" class="alerta-icon" />
                  <div class="alerta-content">
                    <strong>{{ alerta.titulo }}</strong>
                    <p>{{ alerta.descricao }}</p>
                  </div>
                  <span class="alerta-nivel">{{ alerta.nivel === 'critico' ? '!' : 'i' }}</span>
                </div>
              </div>
            </div>

            <!-- NO TRABALHO -->
            <div class="card logs-trabalho-card">
              <div class="card-header">
                <h3><Wrench :size="14" /> No Trabalho</h3>
                <button @click="logsStore.carregarLogs()" class="btn-refresh-sm" title="Atualizar">
                  <RefreshCw :size="14" />
                </button>
              </div>
              <div class="logs-lista">
                <div v-if="logsStore.logsTrabalho.length === 0" class="logs-empty">
                  Nenhuma atividade de trabalho hoje
                </div>
                <div v-for="log in logsStore.logsTrabalho.slice(0, 10)" :key="log.id" class="log-item trabalho" :class="log.acao">
                  <span class="log-icone">{{ getIconeTrabalho(log.acao) }}</span>
                  <div class="log-info">
                    <div class="log-header">
                      <strong>{{ log.user_nome }}</strong>
                      <span class="log-device">{{ log.device_nome }}</span>
                    </div>
                    <span class="log-acao">{{ formatarAcaoTrabalho(log.acao) }}</span>
                    <span v-if="log.detalhe" class="log-detalhe">{{ log.detalhe }}</span>
                    <span class="log-meta">{{ log.dia?.split('-').reverse().join('/') }} às {{ log.hora }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- SISTEMA -->
            <div class="card logs-sistema-card">
              <div class="card-header">
                <h3><Settings :size="14" /> Sistema</h3>
                <span class="logs-count">{{ logsStore.logsSistema.length }}</span>
              </div>
              <div class="logs-lista">
                <div v-if="logsStore.logsSistema.length === 0" class="logs-empty">
                  Nenhum log de sistema hoje
                </div>
                <div v-for="log in logsStore.logsSistema.slice(0, 5)" :key="log.id" class="log-item sistema" :class="log.acao">
                  <span class="log-icone">{{ getIconeLog(log.acao) }}</span>
                  <div class="log-info">
                    <div class="log-header">
                      <strong>{{ log.user_nome }}</strong>
                      <span class="log-device">{{ log.device_nome }}</span>
                    </div>
                    <span class="log-acao">{{ formatarAcaoLog(log.acao) }}</span>
                    <span v-if="log.detalhe" class="log-detalhe">{{ log.detalhe }}</span>
                    <span class="log-meta">{{ log.dia?.split('-').reverse().join('/') }} às {{ log.hora }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card" v-if="tarefasAdmin.length > 0">
              <h3>Tarefas Pendentes</h3>
              <div class="tarefas-lista">
                <div v-for="(tarefa, i) in tarefasAdmin" :key="i" class="tarefa-item">
                  <component :is="tarefa.icon" :size="18" class="tarefa-icon" />
                  <div class="tarefa-content">
                    <strong>{{ tarefa.titulo }}</strong>
                    <p>{{ tarefa.descricao }}</p>
                  </div>
                  <button @click="tarefa.acao" class="btn-acao">Resolver</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- MAPA DA FÁBRICA -->
        <section v-if="secaoAtiva === 'mapa'" class="section">
          <!-- RESUMO -->
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Ativos</span>
              <span class="stat-value">{{ mapaAtivos.length }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Soldando</span>
              <span class="stat-value green">{{ mapaSoldando }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Ajustando</span>
              <span class="stat-value" style="color: var(--orange)">{{ mapaAjustando }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Pausa/Lanche</span>
              <span class="stat-value blue">{{ mapaPausa }}</span>
            </div>
          </div>

          <!-- MAPA DAS MESAS -->
          <div class="mapa-tempo-real">
            <div v-for="mesa in mapaMesas" :key="mesa.id" class="mapa-mesa-card" :class="mesa.status">
              <div class="mapa-mesa-icon">
                <RobotSVG v-if="mesa.status === 'soldando' || mesa.status === 'produzindo'" :size="45" :status="mesa.status" />
                <TeachPendantSVG v-else-if="mesa.status === 'ajustando'" :size="35" :active="true" />
                <span v-else class="mapa-emoji-lg">{{ getMapaEmoji(mesa.status) }}</span>
              </div>
              <div class="mapa-mesa-info">
                <strong>{{ mesa.nome }}</strong>
                <span class="mapa-mesa-status">{{ formatarMapaStatus(mesa.status) }}</span>
                <span v-if="mesa.operario" class="mapa-mesa-user"><User :size="14" /> {{ mesa.operario.nome }}</span>
                <span v-if="mesa.peca" class="mapa-mesa-peca"><Package :size="14" /> {{ mesa.peca }}</span>
              </div>
              <span v-if="mesa.tempo" class="mapa-mesa-tempo">{{ mesa.tempo }}</span>
            </div>
          </div>

          <!-- STATUS DOS ROBÔS -->
          <div class="card">
            <h3><Bot :size="14" /> Robôs</h3>
            <div class="mapa-robos-lista">
              <div v-for="robo in mapaRobos" :key="robo.nome" class="mapa-robo-row" :class="robo.status">
                <RobotSVG :size="28" :status="robo.status" />
                <div class="mapa-robo-info">
                  <strong>{{ robo.nome }}</strong>
                  <span>{{ robo.operario || 'Sem operário' }}</span>
                </div>
                <span class="mapa-robo-status">{{ formatarMapaStatus(robo.status) }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- EQUIPE -->
        <section v-if="secaoAtiva === 'equipe'" class="section">
          <div class="card">
            <div class="card-header">
              <h3>Equipe ({{ equipeFiltrada.length }})</h3>
              <div class="header-actions">
                <input v-model="buscaEquipe" type="text" placeholder="Buscar..." class="input-busca">
                <button @click="mostrarAddUsuario = true" class="btn-primary-sm"><Plus :size="16" /> Novo</button>
              </div>
            </div>
            <table class="table">
              <thead>
                <tr><th>Foto</th><th>Nome</th><th>Matrícula</th><th>Função</th><th>Status</th><th>Mesa</th><th>Produção</th><th>Ações</th></tr>
              </thead>
              <tbody>
                <tr v-if="carregando">
                  <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
                    <div class="spinner"></div>
                    <p>Carregando equipe...</p>
                  </td>
                </tr>
                <tr v-else-if="equipe.length === 0">
                  <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
                    {{ buscaEquipe ? 'Nenhum resultado para "' + buscaEquipe + '"' : 'Nenhum usuário encontrado' }}
                  </td>
                </tr>
                <tr v-for="u in equipeFiltrada" :key="u.id" @click="selecionarUsuario(u)" class="row-clickable">
                  <td data-label="Foto"><img v-if="u.foto" :src="u.foto" class="table-avatar"><div v-else class="table-avatar-placeholder">{{ u.nome.charAt(0) }}</div></td>
                  <td data-label="Nome">{{ u.nome }}</td>
                  <td data-label="Matrícula" class="mono">{{ u.matricula }}</td>
                  <td data-label="Função"><span class="badge" :class="u.role">{{ u.role }}</span></td>
                  <td data-label="Status"><span class="status-dot" :class="u.status"></span></td>
                  <td data-label="Mesa">{{ u.mesa || '—' }}</td>
                  <td data-label="Produção">{{ u.producao || 0 }} peças</td>
                  <td @click.stop>
                    <button @click="selecionarUsuario(u)" class="btn-icon" title="Ver"><Eye :size="16" /></button>
                    <button @click="mensagemDireta(u)" class="btn-icon" title="Mensagem"><MessageSquare :size="16" /></button>
                    <button @click="editarUsuario(u)" class="btn-icon"><Edit2 :size="16" /></button>
                    <button @click="removerUsuario(u)" class="btn-icon danger"><Trash2 :size="16" /></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- DRAWER USUÁRIO -->
          <div v-if="usuarioSelecionado" class="drawer-overlay" @click="usuarioSelecionado = null">
            <div class="drawer" @click.stop>
              <div class="drawer-header">
                <div class="drawer-avatar-placeholder">{{ usuarioSelecionado.nome?.charAt(0) }}</div>
                <div class="drawer-info">
                  <h3>{{ usuarioSelecionado.nome }}</h3>
                  <p>{{ usuarioSelecionado.role }} · {{ usuarioSelecionado.matricula }}</p>
                </div>
                <button @click="usuarioSelecionado = null" class="drawer-close">×</button>
              </div>
              <div class="drawer-body">
                <div class="drawer-stats">
                  <div class="dstat"><span class="dstat-val green">{{ producaoUsuarioSelecionado.boas }}</span><span class="dstat-label">Boas</span></div>
                  <div class="dstat"><span class="dstat-val red">{{ producaoUsuarioSelecionado.defeitos }}</span><span class="dstat-label">Defeitos</span></div>
                  <div class="dstat"><span class="dstat-val yellow">{{ producaoUsuarioSelecionado.retrabalhos }}</span><span class="dstat-label">Retrabalho</span></div>
                  <div class="dstat"><span class="dstat-val">{{ producaoUsuarioSelecionado.paradas }}</span><span class="dstat-label">Paradas</span></div>
                </div>

                <!-- DISPOSITIVO -->
                <div class="drawer-dispositivo" v-if="infoDispositivoUsuario">
                  <h4>Dispositivo</h4>
                  <div class="disp-status" :class="infoDispositivoUsuario.status">
                    <span v-if="infoDispositivoUsuario.status === 'autorizado'" class="disp-dot"></span>
                    {{ infoDispositivoUsuario.status === 'autorizado' ? 'Autorizado' : 'Sem dispositivo' }}
                  </div>
                  <template v-if="infoDispositivoUsuario.status === 'autorizado'">
                    <div class="disp-row"><span>Nome</span><strong>{{ infoDispositivoUsuario.nome }}</strong></div>
                    <div class="disp-row"><span>Fingerprint</span><code>{{ infoDispositivoUsuario.fingerprint }}</code></div>
                    <div class="disp-row"><span>IP</span><code>{{ infoDispositivoUsuario.ip }}</code></div>
                    <div class="disp-row"><span>Hardware</span><code>{{ infoDispositivoUsuario.hardware }}</code></div>
                    <div class="disp-row"><span>Último acesso</span><span>{{ infoDispositivoUsuario.ultimoAcesso }}</span></div>
                  </template>
                </div>
                <h4>Registros de hoje</h4>
                <div class="drawer-regs">
                  <div v-if="producaoUsuarioSelecionado.registros.length === 0" class="drawer-empty">Sem registros hoje</div>
                  <div v-for="r in producaoUsuarioSelecionado.registros" :key="r.id" class="drawer-reg" :class="r.tipo">
                    <span>{{ r.tipo }}</span>
                    <span>{{ r.peca_nome || '—' }}</span>
                    <span>{{ formatarHora(r.ts) }}</span>
                  </div>
                </div>
                <div class="drawer-actions">
                  <button @click="mensagemDireta(usuarioSelecionado)" class="btn-primary">Mensagem</button>
                  <button @click="editarUsuario(usuarioSelecionado)" class="btn-secondary">Editar</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- PRODUÇÃO -->
        <section v-if="secaoAtiva === 'producao'" class="section">
          <div class="filtro-periodo">
            <button @click="periodoProducao = 'hoje'" :class="{ active: periodoProducao === 'hoje' }">Hoje</button>
            <button @click="periodoProducao = 'ontem'" :class="{ active: periodoProducao === 'ontem' }">Ontem</button>
            <button @click="periodoProducao = 'semana'" :class="{ active: periodoProducao === 'semana' }">Semana</button>
            <button @click="exportarCSV" class="btn-export" title="Exportar CSV">CSV</button>
          </div>
          <div class="stats-grid">
            <div class="stat-card"><span class="stat-label">Boas</span><span class="stat-value green">{{ producaoFiltrada.boas }}</span></div>
            <div class="stat-card"><span class="stat-label">Defeitos</span><span class="stat-value red">{{ producaoFiltrada.defeitos }}</span></div>
            <div class="stat-card"><span class="stat-label">Retrabalho</span><span class="stat-value yellow">{{ producaoFiltrada.retrabalhos }}</span></div>
            <div class="stat-card"><span class="stat-label">Paradas</span><span class="stat-value">{{ producaoFiltrada.paradas }}</span></div>
          </div>
          <div class="stats-grid" v-if="periodoProducao === 'hoje'">
            <div class="stat-card"><span class="stat-label">Peças/Hora</span><span class="stat-value blue">{{ metricasAvancadas.pecasPorHora }}</span></div>
            <div class="stat-card"><span class="stat-label">Tempo/Peça</span><span class="stat-value">{{ metricasAvancadas.tempoPorPeca }} min</span></div>
            <div class="stat-card"><span class="stat-label">Tempo Produtivo</span><span class="stat-value green">{{ metricasAvancadas.tempoProdutivo }}</span></div>
            <div class="stat-card"><span class="stat-label">Qualidade</span><span class="stat-value" :class="metricasAvancadas.qualidade >= 95 ? 'green' : 'yellow'">{{ metricasAvancadas.qualidade }}%</span></div>
          </div>
          <div class="card">
            <h3>Registros ({{ producaoFiltrada.registros.length }})</h3>
            <div class="registros-lista">
              <div v-if="producaoFiltrada.registros.length === 0" style="text-align:center;color:var(--mut);padding:40px;font-size:14px">Nenhum registro neste período</div>
              <div v-else v-for="r in producaoFiltrada.registros" :key="r.id" class="registro-item" :class="r.tipo">
                <span class="reg-tipo">{{ r.tipo }}</span>
                <span class="reg-peca">{{ r.peca_nome || '—' }}</span>
                <span class="reg-user">{{ r.user_nome || '—' }}</span>
                <span class="reg-robo">{{ r.robo || '—' }}</span>
                <span class="reg-hora">{{ formatarHora(r.ts) }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- PEDIDOS -->
        <section v-if="secaoAtiva === 'pedidos'" class="section">
          <div class="card">
            <div class="card-header">
              <h3>Pedidos e Tarefas</h3>
              <button @click="mostrarNovoPedido = true" class="btn-primary-sm">+ Novo Pedido</button>
            </div>
            <div class="pedidos-lista">
              <div v-for="p in pedidos" :key="p.id" class="pedido-item" :class="p.prioridade">
                <div class="pedido-header">
                  <span class="pedido-titulo">{{ p.titulo }}</span>
                  <span class="pedido-prioridade" :class="p.prioridade">{{ p.prioridade }}</span>
                </div>
                <p class="pedido-desc">{{ p.descricao }}</p>
                <div class="pedido-footer">
                  <span>Por: {{ p.criadoPorNome }}</span>
                  <span>{{ p.confirmacoes?.length || 0 }} confirmaram</span>
                  <button v-if="p.status === 'ativo'" @click="concluirPedido(p.id)" class="btn-sm">Concluir</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- CHAT -->
        <section v-if="secaoAtiva === 'chat'" class="section">
          <div class="chat-layout">
            <!-- SIDEBAR CONVERSAS -->
            <div class="card chat-sidebar" :class="{ hidden: conversaAberta }">
              <div class="chat-sidebar-header">
                <h3>Conversas</h3>
                <span v-if="totalNaoLidas > 0" class="chat-badge">{{ totalNaoLidas }}</span>
              </div>
              <div class="chat-conversas">
                <div v-for="c in conversas" :key="c.id" 
                     class="chat-conversa" 
                     :class="{ active: conversaAtiva === c.id }"
                     @click="abrirConversa(c.id)">
                  <div class="conversa-avatar">{{ c.nome.charAt(0) }}</div>
                  <div class="conversa-info">
                    <strong>{{ c.nome }}</strong>
                    <span class="conversa-preview">{{ c.ultimaMsg || 'Sem mensagens' }}</span>
                  </div>
                  <div class="conversa-meta">
                    <span v-if="c.hora" class="conversa-hora">{{ c.hora }}</span>
                    <span v-if="c.naoLidas > 0" class="conversa-badge">{{ c.naoLidas }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ÁREA DE MENSAGENS -->
            <div class="card chat-main" :class="{ active: conversaAberta }">
              <div class="chat-header">
                <button @click="conversaAberta = false" class="chat-voltar">
                  <ChevronLeft :size="20" />
                </button>
                <div class="chat-header-info">
                  <h3>{{ conversaAtualNome }}</h3>
                  <span v-if="digitando" class="chat-digitando">{{ digitandoNome }} está digitando...</span>
                </div>
              </div>

              <div class="chat-mensagens" ref="chatContainer">
                <div v-for="(m, i) in chatMensagensComData" :key="m.id">
                  <div v-if="m.mostrarData" class="chat-data-sep">
                    <span>{{ m.separadorData }}</span>
                  </div>
                  <div class="chat-msg" :class="{ own: m.remetenteId === auth.user?.id }">
                    <div class="chat-avatar" v-if="m.remetenteId !== auth.user?.id">{{ m.remetenteNome?.charAt(0) }}</div>
                    <div class="chat-bubble" :class="m.tipo">
                      <div class="chat-bubble-header" v-if="m.remetenteId !== auth.user?.id">
                        <strong>{{ m.remetenteNome }}</strong>
                      </div>
                      <p v-if="m.texto">{{ m.texto }}</p>
                      <img v-if="m.foto" :src="m.foto" class="chat-img" @click="ampliarFoto(m.foto)">
                      <div class="chat-bubble-footer">
                        <span class="chat-hora">{{ formatarHora(m.ts) }}</span>
                        <span v-if="m.remetenteId === auth.user?.id" class="chat-status" :class="m.status" :title="getStatusTitle(m.status)">
                          <span class="status-icon">{{ getStatusIcon(m.status) }}</span>
                          <span v-if="m.lidoEm" class="status-tempo">{{ formatarHora(m.lidoEm) }}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-if="digitando" class="chat-msg">
                  <div class="chat-avatar">{{ digitandoNome?.charAt(0) }}</div>
                  <div class="chat-bubble typing">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                  </div>
                </div>
              </div>

              <div class="chat-input-area">
                <input 
                  v-model="novaMensagem" 
                  @keyup.enter="enviarMensagem" 
                  @input="onDigitando"
                  placeholder="Digite uma mensagem..." 
                  class="chat-input"
                >
                <input type="file" ref="fileInput" @change="enviarFoto" accept="image/*" style="display: none">
                <button @click="$refs.fileInput.click()" class="chat-btn-icon" title="Enviar foto">
                  <Camera :size="20" />
                </button>
                <button @click="enviarMensagem" class="chat-btn-send" :disabled="!novaMensagem.trim()">
                  <Send :size="20" />
                </button>
              </div>
            </div>
          </div>

          <!-- MODAL FOTO -->
          <div v-if="fotoAmpliada" class="modal-foto" @click="fotoAmpliada = null">
            <img :src="fotoAmpliada" class="modal-foto-img">
            <button class="modal-foto-close">×</button>
          </div>
        </section>

        <!-- CALENDÁRIO -->
        <section v-if="secaoAtiva === 'calendario'" class="section">
          <div class="stats-grid">
            <div class="stat-card"><span class="stat-label">Total no Mês</span><span class="stat-value">{{ statsMes.total }}</span></div>
            <div class="stat-card"><span class="stat-label">Boas</span><span class="stat-value green">{{ statsMes.boas }}</span></div>
            <div class="stat-card"><span class="stat-label">Defeitos</span><span class="stat-value red">{{ statsMes.defeitos }}</span></div>
            <div class="stat-card"><span class="stat-label">Qualidade</span><span class="stat-value" :class="statsMes.qualidade >= 95 ? 'green' : 'yellow'">{{ statsMes.qualidade }}%</span></div>
          </div>
          <div class="calendario-layout">
            <div class="card calendario-card">
              <div class="cal-header">
                <button @click="mesAnterior" class="cal-nav">←</button>
                <h3>{{ nomesMeses[mesAtual] }} {{ anoAtual }}</h3>
                <button @click="proximoMes" class="cal-nav">→</button>
              </div>
              <div class="cal-grid">
                <div v-for="d in diasSemana" :key="d" class="cal-dia-semana">{{ d }}</div>
                <div v-for="(dia, i) in calendarioDias" :key="i" class="cal-dia" :class="[corProducao(dia.producao), { hoje: dia.hoje, selecionado: dia.selecionado, vazio: dia.vazio }]" @click="dia.dia && selecionarDia(dia)">
                  <span class="cal-num">{{ dia.dia || '' }}</span>
                  <span v-if="dia.producao && dia.producao.total > 0" class="cal-badge">{{ dia.producao.total }}</span>
                </div>
              </div>
              <div class="cal-legenda">
                <span class="leg-item"><span class="leg-cor nenhuma"></span> Sem produção</span>
                <span class="leg-item"><span class="leg-cor baixa"></span> &lt; 20</span>
                <span class="leg-item"><span class="leg-cor media"></span> 20-49</span>
                <span class="leg-item"><span class="leg-cor alta"></span> 50+</span>
              </div>
            </div>
            <div class="card detalhe-card" v-if="detalheDia">
              <div class="detalhe-header">
                <h3>{{ detalheDia.data.split('-').reverse().join('/') }}</h3>
                <button @click="diaSelecionado = null" class="btn-close-sm">×</button>
              </div>
              <div class="detalhe-stats">
                <div class="dstat"><span class="dstat-val green">{{ detalheDia.boas }}</span><span class="dstat-label">Boas</span></div>
                <div class="dstat"><span class="dstat-val red">{{ detalheDia.defeitos }}</span><span class="dstat-label">Defeitos</span></div>
                <div class="dstat"><span class="dstat-val">{{ detalheDia.paradas }}</span><span class="dstat-label">Paradas</span></div>
              </div>
              <div class="detalhe-regs">
                <div v-if="detalheDia.regs.length === 0" class="drawer-empty">Sem registros</div>
                <div v-for="r in detalheDia.regs" :key="r.id" class="drawer-reg" :class="r.tipo">
                  <span>{{ r.tipo }}</span>
                  <span>{{ r.peca_nome || '—' }}</span>
                  <span>{{ r.user_nome || '—' }}</span>
                  <span>{{ formatarHora(r.ts) }}</span>
                </div>
              </div>
            </div>
            <div class="card detalhe-card vazio" v-else>
              <p style="text-align:center;color:var(--mut);padding:40px">Clique num dia pra ver detalhes</p>
            </div>
          </div>
        </section>

        <!-- DISPOSITIVOS -->
                <section v-if="secaoAtiva === 'dispositivos'" class="section">
          <!-- SOLICITAÇÕES PENDENTES -->
          <div class="card" v-if="solicitacoesPendentes.length > 0">
            <div class="card-header">
              <h3>Solicitações Pendentes ({{ solicitacoesPendentes.length }})</h3>
            </div>
            <div class="solicitacoes-lista">
              <div v-for="sol in solicitacoesPendentes" :key="sol.id" class="solicitacao-item">
                <div class="sol-icon" :class="sol.tipo">
                  <Smartphone v-if="sol.tipo === 'novo'" :size="24" />
                  <RefreshCw v-else-if="sol.tipo === 'troca'" :size="24" />
                  <Unlock v-else :size="24" />
                </div>
                <div class="sol-info">
                  <strong>{{ sol.tipo === 'novo' ? 'Novo dispositivo' : sol.tipo === 'troca' ? 'Troca de dispositivo' : 'Solicitação de desbloqueio' }}</strong>
                  <span class="sol-usuario">{{ getNomeUsuario(sol.user_id) }}</span>
                  <span class="sol-hardware">{{ sol.hardware }}</span>
                  <span class="sol-ip">IP: {{ sol.ip }}</span>
                  <span v-if="sol.mensagem" class="sol-msg">"{{ sol.mensagem }}"</span>
                  <span class="sol-data">{{ formatarData(sol.criado_em) }}</span>
                </div>
                <div class="sol-acoes">
                  <button @click="aceitarSolicitacao(sol.id)" class="btn-success-sm">Aceitar</button>
                  <button @click="abrirModalRecusar(sol.id)" class="btn-danger-sm">Recusar</button>
                </div>
              </div>
            </div>
          </div>

          <!-- DISPOSITIVOS AUTORIZADOS -->
          <div class="card">
            <div class="card-header">
              <h3>Dispositivos Autorizados ({{ dispositivosAutorizados.length }})</h3>
            </div>
            <div class="dispositivos-lista">
              <div v-if="dispositivosAutorizados.length === 0" class="empty-state">
                Nenhum dispositivo autorizado
              </div>
              <div v-for="d in dispositivosAutorizados" :key="d.id" class="disp-item">
                <div class="disp-icon">
                  <Smartphone :size="32" />
                </div>
                <div class="disp-info">
                  <strong>{{ d.nome || 'Dispositivo' }}</strong>
                  <span class="disp-usuario">{{ getNomeUsuario(d.user_id) }}</span>
                  <span class="disp-detail">IP: {{ d.ip }}</span>
                  <span class="disp-detail">FP: {{ d.fingerprint?.slice(0, 16) }}...</span>
                  <span class="disp-detail">{{ d.hardware }}</span>
                  <span class="disp-detail">Último acesso: {{ formatarData(d.autorizado_em) }}</span>
                </div>
                <div class="disp-acoes">
                  <button @click="abrirModalEditarDispositivo(d)" class="btn-icon" title="Editar"><Edit2 :size="16" /></button>
                  <button @click="abrirModalBloquear(d.id)" class="btn-warning-sm">Bloquear</button>
                  <button @click="removerDispositivo(d.id)" class="btn-icon danger"><Trash2 :size="16" /></button>
                </div>
              </div>
            </div>
          </div>

          <!-- DISPOSITIVOS BLOQUEADOS -->
          <div class="card" v-if="dispositivosBloqueados.length > 0">
            <div class="card-header">
              <h3>Bloqueados ({{ dispositivosBloqueados.length }})</h3>
            </div>
            <div class="dispositivos-lista">
              <div v-for="d in dispositivosBloqueados" :key="d.id" class="disp-item bloqueado">
                <div class="disp-icon bloqueado">
                  <Smartphone :size="32" />
                </div>
                <div class="disp-info">
                  <strong>{{ d.nome || 'Dispositivo' }}</strong>
                  <span class="disp-usuario">{{ getNomeUsuario(d.user_id) }}</span>
                  <span class="disp-detail">IP: {{ d.ip }}</span>
                  <span class="disp-motivo">Motivo: {{ d.motivo_bloqueio }}</span>
                  <span class="disp-detail">Bloqueado em: {{ formatarData(d.bloqueado_em) }}</span>
                </div>
                <div class="disp-acoes">
                  <button @click="desbloquearDispositivo(d.id)" class="btn-success-sm">Desbloquear</button>
                </div>
              </div>
            </div>
          </div>

          <!-- MODAL BLOQUEAR -->
          <div v-if="modalBloquear.aberto" class="modal-overlay" @click="modalBloquear.aberto = false">
            <div class="modal" @click.stop>
              <h3>Bloquear Dispositivo</h3>
              <p>Motivo do bloqueio (opcional):</p>
              <textarea v-model="modalBloquear.motivo" rows="3" placeholder="Ex: Perda do aparelho, suspeita de acesso não autorizado..."></textarea>
              <div class="modal-acoes">
                <button @click="modalBloquear.aberto = false" class="btn-secondary">Cancelar</button>
                <button @click="confirmarBloquear" class="btn-danger">Bloquear</button>
              </div>
            </div>
          </div>

          <!-- MODAL RECUSAR -->
          <div v-if="modalRecusar.aberto" class="modal-overlay" @click="modalRecusar.aberto = false">
            <div class="modal" @click.stop>
              <h3>Recusar Solicitação</h3>
              <p>Mensagem para o usuário (opcional):</p>
              <textarea v-model="modalRecusar.mensagem" rows="3" placeholder="Ex: Por favor, vá até o escritório para verificação..."></textarea>
              <div class="modal-acoes">
                <button @click="modalRecusar.aberto = false" class="btn-secondary">Cancelar</button>
                <button @click="confirmarRecusar" class="btn-danger">Recusar</button>
              </div>
            </div>
          </div>
        </section>

        <!-- LOGS -->
        <section v-if="secaoAtiva === 'logs'" class="section">
          <div class="card">
            <div class="card-header">
              <h3>Logs do Sistema</h3>
              <button @click="exportarLogs" class="btn-sm"><Download :size="14" /> CSV</button>
            </div>
            <div class="logs-lista">
              <div v-for="log in logs" :key="log.id" class="log-item" :class="log.tipo">
                <span class="log-tipo">{{ log.tipo }}</span>
                <span class="log-desc">{{ log.descricao }}</span>
                <span class="log-user">{{ log.userNome }}</span>
                <span class="log-hora">{{ formatarHora(log.created_at) }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- SEGURANÇA -->
        <section v-if="secaoAtiva === 'seguranca'" class="section">
          <div class="card">
            <h3>Logs de Segurança</h3>
            <div class="logs-lista">
              <div v-for="log in logsSeguranca" :key="log.id" class="log-item" :class="log.tipo">
                <span class="log-tipo">{{ log.tipo }}</span>
                <span class="log-desc">{{ log.descricao }}</span>
                <span class="log-hora">{{ formatarHora(log.created_at) }}</span>
              </div>
            </div>
          </div>
          <div class="card">
            <h3>Tentativas de Login Falhas</h3>
            <div class="logs-lista">
              <div v-for="t in tentativasFalhas" :key="t.id" class="log-item error">
                <span class="log-tipo">FALHA</span>
                <span class="log-desc">Matrícula: {{ t.matricula }}</span>
                <span class="log-hora">{{ formatarHora(t.ts) }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- FANUC PROGRAMAS -->
        <section v-if="secaoAtiva === 'fanuc'" class="section">
          <div class="card">
            <h3>Programas FANUC (.TP)</h3>
            <div class="fanuc-upload">
              <input type="file" accept=".tp,.txt" @change="processarArquivoTP" class="file-input">
              <p>Arraste ou selecione um arquivo .TP para fazer upload</p>
            </div>
            <div v-if="programasTP.length" class="programas-lista">
              <div v-for="p in programasTP" :key="p.id" class="prog-item">
                <span class="prog-nome">{{ p.nome }}</span>
                <span class="prog-linhas">{{ p.linhas }} linhas</span>
                <button @click="verPrograma(p)" class="btn-sm">Ver</button>
                <button @click="compararPrograma(p)" class="btn-sm">Comparar</button>
              </div>
            </div>
          </div>
          <div class="card" v-if="programaSelecionado">
            <h3>{{ programaSelecionado.nome }}</h3>
            <pre class="codigo-tp">{{ programaSelecionado.conteudo }}</pre>
          </div>
        </section>

        <!-- CONFIG -->
        <section v-if="secaoAtiva === 'config'" class="section">
          <!-- CONFIG GERAL -->
          <div class="card">
            <h3>Configurações Gerais</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>URL do Servidor</label>
                <input v-model="config.apiUrl" type="text">
              </div>
              <div class="config-item">
                <label>Meta Padrão Diária</label>
                <input v-model="config.metaPadrao" type="number">
              </div>
              <div class="config-item">
                <label>Timeout de Sessão (horas)</label>
                <input v-model="config.timeoutSessao" type="number">
              </div>
            </div>
            <button @click="salvarConfig" class="btn-primary">Salvar Configurações</button>
          </div>

          <!-- CONFIG ALERTAS -->
          <div class="card config-alertas">
            <h3>Alertas Inteligentes</h3>

            <div class="config-toggle-row">
              <div class="config-toggle-info">
                <strong>Ativar alertas</strong>
                <p>Mostrar alertas de meta, inatividade e qualidade</p>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="configAlertas.mostrarAlertas">
                <span class="toggle-slider"></span>
              </label>
            </div>

            <div class="config-slider-row" v-if="configAlertas.mostrarAlertas">
              <div class="config-slider-info">
                <strong>Meta mínima de eficiência</strong>
                <p>Alertar quando eficiência estiver abaixo de {{ configAlertas.metaMinima }}%</p>
              </div>
              <div class="config-slider-control">
                <input type="range" v-model.number="configAlertas.metaMinima" min="50" max="100" step="5">
                <span class="slider-value">{{ configAlertas.metaMinima }}%</span>
              </div>
            </div>

            <div class="config-slider-row" v-if="configAlertas.mostrarAlertas">
              <div class="config-slider-info">
                <strong>Tempo de inatividade</strong>
                <p>Alertar quando operário ficar {{ configAlertas.inatividadeMin }}min sem registrar</p>
              </div>
              <div class="config-slider-control">
                <input type="range" v-model.number="configAlertas.inatividadeMin" min="10" max="120" step="5">
                <span class="slider-value">{{ configAlertas.inatividadeMin }}min</span>
              </div>
            </div>

            <div class="config-toggle-row" v-if="configAlertas.mostrarAlertas">
              <div class="config-toggle-info">
                <strong>Notificar no chat</strong>
                <p>Enviar alertas como mensagens no chat</p>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="configAlertas.notificarChat">
                <span class="toggle-slider"></span>
              </label>
            </div>

            <div class="config-toggle-row" v-if="configAlertas.mostrarAlertas">
              <div class="config-toggle-info">
                <strong>Som de notificação</strong>
                <p>Tocar som quando chegar alerta</p>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="configAlertas.notificarSom">
                <span class="toggle-slider"></span>
              </label>
            </div>

            <button @click="salvarConfigAlertas" class="btn-primary">Salvar Alertas</button>
          </div>
        </section>

        <!-- SETUP INTELIGENTE -->
        <section v-if="secaoAtiva === 'setup'" class="section">
          <!-- RESUMO GERAL -->
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Total Setups</span>
              <span class="stat-value">{{ setupStore.totalSetups }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Valeram a Pena</span>
              <span class="stat-value green">{{ setupStore.setupsQueValeram }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Neutros</span>
              <span class="stat-value yellow">{{ setupStore.setupsNeutros }}</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Não Adiantaram</span>
              <span class="stat-value red">{{ setupStore.setupsNaoValeram }}</span>
            </div>
          </div>

          <!-- TEMPO TOTAL -->
          <div class="card">
            <div class="setup-total-tempo">
              <span><Clock :size="14" /> Tempo total investido em setups:</span>
              <strong>{{ Math.round(setupStore.tempoTotalSetup / 60000) }} minutos</strong>
            </div>
          </div>

          <!-- BOTÃO DETECTAR AUTOMÁTICO -->
          <div class="card">
            <button @click="detectarSetups" class="btn-primary btn-full">
              <Search :size="14" /> Detectar Setups Automaticamente
            </button>
            <p class="setup-hint">Busca paradas com motivo de setup/ajuste nos registros</p>
          </div>

          <!-- LISTA DE SETUPS -->
          <div class="card">
            <h3>Análise de Setups</h3>
            <div class="setups-lista">
              <div v-if="setupStore.setups.length === 0" class="setup-empty">
                Nenhum setup registrado ainda
              </div>
              <div v-for="setup in setupStore.setupsComAnalise" :key="setup.id" class="setup-card" :class="setup.analise?.veredito">
                <div class="setup-header">
                  <div class="setup-info">
                    <strong>{{ setup.motivo }}</strong>
                    <span>{{ setup.user_nome }} — {{ setup.robo }}</span>
                    <span>{{ formatarData(setup.inicio) }}</span>
                  </div>
                  <div class="setup-tempo">
                    <span class="setup-duracao">{{ Math.round(setup.duracao / 60000) }}min</span>
                  </div>
                </div>

                <!-- ANÁLISE ANTES/DEPOIS -->
                <div v-if="setup.analise" class="setup-analise">
                  <div class="setup-comparacao">
                    <div class="setup-lado antes">
                      <span class="setup-lado-label">ANTES</span>
                      <span class="setup-lado-valor">{{ setup.analise.qualidadeAntes }}%</span>
                      <span class="setup-lado-detail">{{ setup.analise.antes.total }} peças</span>
                    </div>
                    <div class="setup-seta">
                      <span v-if="setup.analise.melhoria > 0"><TrendingUp :size="14" /> +{{ setup.analise.melhoria }}%</span>
                      <span v-else-if="setup.analise.melhoria < 0"><TrendingDown :size="14" /> {{ setup.analise.melhoria }}%</span>
                      <span v-else><ArrowRight :size="14" /> {{ setup.analise.melhoria }}%</span>
                    </div>
                    <div class="setup-lado depois">
                      <span class="setup-lado-label">DEPOIS</span>
                      <span class="setup-lado-valor">{{ setup.analise.qualidadeDepois }}%</span>
                      <span class="setup-lado-detail">{{ setup.analise.depois.total }} peças</span>
                    </div>
                  </div>

                  <!-- VEREDITO -->
                  <div class="setup-veredito" :class="setup.analise.cor">
                    <span class="setup-veredito-icone">{{ setup.analise.icone }}</span>
                    <span class="setup-veredito-texto">{{ setup.analise.mensagem }}</span>
                  </div>

                  <!-- DETALHES -->
                  <div class="setup-detalhes">
                    <div class="setup-detalhe">
                      <span>Boas: {{ setup.analise.antes.boas }} → {{ setup.analise.depois.boas }}</span>
                    </div>
                    <div class="setup-detalhe">
                      <span>Defeitos: {{ setup.analise.antes.defeitos }} → {{ setup.analise.depois.defeitos }}</span>
                    </div>
                    <div class="setup-detalhe">
                      <span>Retrabalho: {{ setup.analise.antes.retrabalhos }} → {{ setup.analise.depois.retrabalhos }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- HORAS -->
        <section v-if="secaoAtiva === 'horas'" class="section">
          <!-- FILTRO -->
          <div class="filtro-periodo">
            <button @click="periodoHoras = 'hoje'" :class="{ active: periodoHoras === 'hoje' }">Hoje</button>
            <button @click="periodoHoras = 'semana'" :class="{ active: periodoHoras === 'semana' }">Semana</button>
            <button @click="periodoHoras = 'mes'" :class="{ active: periodoHoras === 'mes' }">Mês</button>
            <button @click="horasStore.exportarCSV(periodoHoras)" class="btn-export"><Download :size="14" /> CSV</button>
          </div>

          <!-- RESUMO -->
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Hoje</span>
              <span class="stat-value">{{ totalHorasHoje.horas }}h</span>
              <span class="stat-sub" v-if="totalHorasHoje.extras > 0">+{{ totalHorasHoje.extras }}h extra</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Semana</span>
              <span class="stat-value">{{ horasStore.totalHorasSemana.horas }}h</span>
              <span class="stat-sub" v-if="horasStore.totalHorasSemana.extras > 0">+{{ horasStore.totalHorasSemana.extras }}h extra</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">Mês</span>
              <span class="stat-value">{{ horasStore.totalHorasMes.horas }}h</span>
              <span class="stat-sub" v-if="horasStore.totalHorasMes.extras > 0">+{{ horasStore.totalHorasMes.extras }}h extra</span>
            </div>
          </div>

          <!-- TABELA DE REGISTROS -->
          <div class="card">
            <h3>Registros de Horas</h3>
            <div class="horas-tabela">
              <div class="horas-row horas-header">
                <span>Data</span>
                <span>Dia</span>
                <span>Turno</span>
                <span>Entrada</span>
                <span>Saída</span>
                <span>Horas</span>
                <span>Extras</span>
              </div>
              <div v-if="horasFiltradas.length === 0" class="horas-empty">
                Nenhum registro no período
              </div>
              <div v-for="r in horasFiltradas" :key="r.id" class="horas-row" :class="{ aberto: r.status === 'aberto' }">
                <span>{{ r.data?.split('-').reverse().join('/') }}</span>
                <span>{{ r.dia_semana }}</span>
                <span>{{ r.turno }}</span>
                <span>{{ formatarHora(r.entrada_real) }}</span>
                <span>{{ r.saida_real ? formatarHora(r.saida_real) : '—' }}</span>
                <span class="horas-valor">{{ r.horas_completas }}h</span>
                <span class="horas-extra" v-if="r.horas_extras > 0">+{{ r.horas_extras }}h</span>
                <span v-else>—</span>
              </div>
            </div>
          </div>

          <!-- BOTÃO REGISTRAR ENTRADA/SAÍDA -->
          <div class="card" v-if="turnoAbertoAtual">
            <div class="turno-atual">
              <div>
                <strong>Turno aberto</strong>
                <span>Entrada: {{ formatarHora(turnoAbertoAtual.entrada_real) }}</span>
              </div>
              <button @click="registrarSaidaTurno" class="btn-danger">Registrar Saída</button>
            </div>
          </div>
          <div class="card" v-else>
            <button @click="registrarEntradaTurno" class="btn-primary btn-full">Registrar Entrada</button>
          </div>
        </section>

        <!-- RELATÓRIOS -->
        <section v-if="secaoAtiva === 'relatorios'" class="section">
          <!-- FILTROS -->
          <div class="filtro-periodo">
            <button @click="periodoRelatorio = 'hoje'" :class="{ active: periodoRelatorio === 'hoje' }">Hoje</button>
            <button @click="periodoRelatorio = 'semana'" :class="{ active: periodoRelatorio === 'semana' }">7 dias</button>
            <button @click="periodoRelatorio = 'mes'" :class="{ active: periodoRelatorio === 'mes' }">30 dias</button>
            <button @click="periodoRelatorio = 'trimestre'" :class="{ active: periodoRelatorio === 'trimestre' }">90 dias</button>
          </div>

          <!-- TOTAIS -->
          <div class="stats-grid">
            <div class="stat-card"><span class="stat-label">Total</span><span class="stat-value">{{ dadosRelatorio.totais.total }}</span></div>
            <div class="stat-card"><span class="stat-label">Boas</span><span class="stat-value green">{{ dadosRelatorio.totais.boas }}</span></div>
            <div class="stat-card"><span class="stat-label">Defeitos</span><span class="stat-value red">{{ dadosRelatorio.totais.defeitos }}</span></div>
            <div class="stat-card"><span class="stat-label">Qualidade</span><span class="stat-value" :class="dadosRelatorio.totais.qualidade >= 95 ? 'green' : 'yellow'">{{ dadosRelatorio.totais.qualidade }}%</span></div>
          </div>

          <!-- GRÁFICO -->
          <div class="card">
            <h3>Produção por Dia</h3>
            <div class="relatorio-grafico">
              <div v-if="graficoRelatorio.length === 0" style="text-align:center;color:var(--mut);padding:40px;font-size:14px">
                Sem dados no período
              </div>
              <div v-else class="relatorio-barras">
                <div v-for="(d, i) in graficoRelatorio" :key="i" class="relatorio-bar-col">
                  <div class="relatorio-bar" :style="{height: d.altura + '%'}">
                    <span class="relatorio-bar-val">{{ d.total }}</span>
                  </div>
                  <span class="relatorio-bar-dia">{{ d.dia }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- POR USUÁRIO -->
          <div class="card">
            <h3>Por Operário</h3>
            <div class="relatorio-tabela">
              <div class="relatorio-row relatorio-header">
                <span>Nome</span>
                <span>Boas</span>
                <span>Defeitos</span>
                <span>Total</span>
                <span>Qualidade</span>
              </div>
              <div v-for="u in dadosRelatorio.porUsuario" :key="u.id" class="relatorio-row">
                <span>{{ u.nome }}</span>
                <span class="green">{{ u.boas }}</span>
                <span class="red">{{ u.defeitos }}</span>
                <span>{{ u.total }}</span>
                <span>{{ u.boas + u.defeitos > 0 ? Math.round((u.boas / (u.boas + u.defeitos)) * 100) : 100 }}%</span>
              </div>
            </div>
          </div>

          <!-- POR PEÇA -->
          <div class="card">
            <h3>Por Peça</h3>
            <div class="relatorio-tabela">
              <div class="relatorio-row relatorio-header">
                <span>Peça</span>
                <span>Boas</span>
                <span>Defeitos</span>
                <span>Total</span>
                <span>Qualidade</span>
              </div>
              <div v-for="p in dadosRelatorio.porPeca" :key="p.peca" class="relatorio-row">
                <span>{{ p.peca }}</span>
                <span class="green">{{ p.boas }}</span>
                <span class="red">{{ p.defeitos }}</span>
                <span>{{ p.total }}</span>
                <span>{{ p.boas + p.defeitos > 0 ? Math.round((p.boas / (p.boas + p.defeitos)) * 100) : 100 }}%</span>
              </div>
            </div>
          </div>
        </section>

        <!-- DADOS -->
        <section v-if="secaoAtiva === 'dados'" class="section">
          <div class="card">
            <h3>Gerenciamento de Dados</h3>
            <div class="dados-acoes">
              <button @click="exportarTodosDados" class="btn-primary"><Download :size="18" /> Exportar Todos os Dados</button>
              <button @click="mostrarImport = true" class="btn-secondary"><Upload :size="18" /> Importar Dados</button>
              <button @click="limparDados" class="btn-danger"><Trash2 :size="18" /> Limpar Dados Locais</button>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- BOTTOM TAB BAR (mobile) -->
    <nav class="bottom-bar">
      <button v-for="item in bottomTabs" :key="item.id"
        @click="secaoAtiva = item.id"
        :class="{ active: secaoAtiva === item.id }"
        class="bottom-tab">
        <component :is="item.icon" :size="22" />
        <span class="bottom-label">{{ item.label }}</span>
        <span v-if="item.badge" class="bottom-badge">{{ item.badge }}</span>
      </button>
      <button @click="mostrarMaisMenu = true" class="bottom-tab">
        <Menu :size="22" />
        <span class="bottom-label">Mais</span>
      </button>
    </nav>

    <!-- FAB AÇÃO PRIMÁRIA -->
    <button @click="acaoFab" class="fab" :class="{ open: fabOpen }">
      <Plus :size="28" v-if="!fabOpen" />
      <X :size="28" v-else />
    </button>
    <div v-if="fabOpen" class="fab-menu">
      <button @click="fabAcao('producao')" class="fab-item">
        <Package :size="20" />
        <span>Registrar produção</span>
      </button>
      <button @click="fabAcao('pedido')" class="fab-item">
        <ClipboardList :size="20" />
        <span>Novo pedido</span>
      </button>
      <button @click="fabAcao('mensagem')" class="fab-item">
        <MessageSquare :size="20" />
        <span>Mensagem</span>
      </button>
    </div>

    <!-- SHEET "MAIS" (mobile) -->
    <div v-if="mostrarMaisMenu" class="sheet-overlay" @click="mostrarMaisMenu = false">
      <div class="sheet" @click.stop>
        <div class="sheet-handle"></div>
        <h3 class="sheet-title">Todas as seções</h3>
        <div class="sheet-grid">
          <button v-for="item in todasSecoes" :key="item.id"
            @click="secaoAtiva = item.id; mostrarMaisMenu = false"
            :class="{ active: secaoAtiva === item.id }"
            class="sheet-item">
            <component :is="item.icon" :size="24" />
            <span>{{ item.label }}</span>
            <span v-if="item.badge" class="sheet-badge">{{ item.badge }}</span>
          </button>
        </div>
      </div>
    </div>


    <!-- WIZARD PRODUÇÃO -->
    <div v-if="wizardProducao.aberto" class="wizard-overlay" @click="wizardProducao.aberto = false">
      <div class="wizard" @click.stop>
        <div class="wizard-header">
          <h3>Registrar Produção</h3>
          <div class="wizard-progress">
            <div class="wizard-dot" :class="{ active: wizardProducao.passo >= 0, done: wizardProducao.passo > 0 }"></div>
            <div class="wizard-line" :class="{ done: wizardProducao.passo > 0 }"></div>
            <div class="wizard-dot" :class="{ active: wizardProducao.passo >= 1, done: wizardProducao.passo > 1 }"></div>
            <div class="wizard-line" :class="{ done: wizardProducao.passo > 1 }"></div>
            <div class="wizard-dot" :class="{ active: wizardProducao.passo >= 2 }"></div>
          </div>
        </div>

        <div class="wizard-body">
          <!-- PASSO 0: TIPO -->
          <div v-if="wizardProducao.passo === 0" class="wizard-step">
            <h4>Tipo de registro</h4>
            <div class="wizard-options">
              <button @click="wizardProducaoDados.tipo = 'boa'" :class="{ selected: wizardProducaoDados.tipo === 'boa' }" class="wizard-opt boa">
                <Check :size="24" /><span>BOA</span>
              </button>
              <button @click="wizardProducaoDados.tipo = 'defeito'" :class="{ selected: wizardProducaoDados.tipo === 'defeito' }" class="wizard-opt defeito">
                <X :size="24" /><span>DEFEITO</span>
              </button>
              <button @click="wizardProducaoDados.tipo = 'retrabalho'" :class="{ selected: wizardProducaoDados.tipo === 'retrabalho' }" class="wizard-opt retrabalho">
                <RotateCcw :size="24" /><span>RETRABALHO</span>
              </button>
              <button @click="wizardProducaoDados.tipo = 'parada'" :class="{ selected: wizardProducaoDados.tipo === 'parada' }" class="wizard-opt parada">
                <Pause :size="24" /><span>PARADA</span>
              </button>
            </div>
          </div>

          <!-- PASSO 1: PEÇA -->
          <div v-if="wizardProducao.passo === 1" class="wizard-step">
            <h4>Peça</h4>
            <div class="wizard-field">
              <label>Selecionar peça existente</label>
              <select v-model="wizardProducaoDados.peca" @change="wizardProducaoDados.tipoPeca = 'existente'">
                <option value="">— Nova peça —</option>
                <option v-for="p in pecasExistentes" :key="p" :value="p">{{ p }}</option>
              </select>
            </div>
            <div class="wizard-ou">ou</div>
            <div class="wizard-field">
              <label>Nova peça</label>
              <input v-model="wizardProducaoDados.pecaNova" placeholder="Nome da nova peça" @input="wizardProducaoDados.peca = ''">
            </div>
            <div class="wizard-field" v-if="wizardProducaoDados.tipo === 'parada'">
              <label>Motivo da parada</label>
              <input v-model="wizardProducaoDados.motivo" placeholder="Ex: fio enrolou, falta material...">
            </div>
          </div>

          <!-- PASSO 2: ROBÔ + MESA -->
          <div v-if="wizardProducao.passo === 2" class="wizard-step">
            <h4>Localização</h4>
            <div class="wizard-field">
              <label>Robô</label>
              <select v-model="wizardProducaoDados.robo">
                <option value="MGM-1">MGM-1</option>
                <option value="MGM-2">MGM-2</option>
              </select>
            </div>
            <div class="wizard-field">
              <label>Mesa</label>
              <select v-model="wizardProducaoDados.mesa">
                <option value="M1">Mesa 1</option>
                <option value="M2">Mesa 2</option>
                <option value="M3">Mesa 3</option>
                <option value="M4">Mesa 4</option>
              </select>
            </div>
            <div class="wizard-field">
              <label>Quantidade</label>
              <input type="number" v-model.number="wizardProducaoDados.quantidade" min="1" max="99">
            </div>
          </div>
        </div>

        <div class="wizard-footer">
          <button v-if="wizardProducao.passo > 0" @click="wizardProducao.passo--" class="btn-secondary">Voltar</button>
          <button v-if="wizardProducao.passo < 2" @click="wizardProducao.passo++" class="btn-primary">Próximo</button>
          <button v-else @click="confirmarWizardProducao" class="btn-primary">Confirmar</button>
        </div>
      </div>
    </div>

    <!-- WIZARD PEDIDO -->
    <div v-if="wizardPedido.aberto" class="wizard-overlay" @click="wizardPedido.aberto = false">
      <div class="wizard" @click.stop>
        <div class="wizard-header">
          <h3>Novo Pedido</h3>
          <div class="wizard-progress">
            <div class="wizard-dot" :class="{ active: wizardPedido.passo >= 0, done: wizardPedido.passo > 0 }"></div>
            <div class="wizard-line" :class="{ done: wizardPedido.passo > 0 }"></div>
            <div class="wizard-dot" :class="{ active: wizardPedido.passo >= 1, done: wizardPedido.passo > 1 }"></div>
            <div class="wizard-line" :class="{ done: wizardPedido.passo > 1 }"></div>
            <div class="wizard-dot" :class="{ active: wizardPedido.passo >= 2 }"></div>
          </div>
        </div>

        <div class="wizard-body">
          <!-- PASSO 0: PEÇA -->
          <div v-if="wizardPedido.passo === 0" class="wizard-step">
            <h4>Peça</h4>
            <div class="wizard-options">
              <button @click="wizardPedidoDados.tipo = 'existente'" :class="{ selected: wizardPedidoDados.tipo === 'existente' }" class="wizard-opt">
                <Package :size="20" /><span>Existente</span>
              </button>
              <button @click="wizardPedidoDados.tipo = 'nova'" :class="{ selected: wizardPedidoDados.tipo === 'nova' }" class="wizard-opt">
                <Plus :size="20" /><span>Nova</span>
              </button>
            </div>
            <div class="wizard-field" v-if="wizardPedidoDados.tipo === 'existente'">
              <label>Selecionar peça</label>
              <select v-model="wizardPedidoDados.peca">
                <option value="">Selecione...</option>
                <option v-for="p in pecasExistentes" :key="p" :value="p">{{ p }}</option>
              </select>
            </div>
            <div class="wizard-field" v-else>
              <label>Nome da nova peça</label>
              <input v-model="wizardPedidoDados.pecaNova" placeholder="Ex: Suporte V2, Braço articulado...">
            </div>
            <div class="wizard-field">
              <label>Quantidade</label>
              <input type="number" v-model.number="wizardPedidoDados.quantidade" min="1" max="999">
            </div>
          </div>

          <!-- PASSO 1: PRIORIDADE -->
          <div v-if="wizardPedido.passo === 1" class="wizard-step">
            <h4>Prioridade</h4>
            <div class="wizard-options">
              <button @click="wizardPedidoDados.prioridade = 'baixa'" :class="{ selected: wizardPedidoDados.prioridade === 'baixa' }" class="wizard-opt baixa">
                <span>BAIXA</span>
              </button>
              <button @click="wizardPedidoDados.prioridade = 'media'" :class="{ selected: wizardPedidoDados.prioridade === 'media' }" class="wizard-opt media">
                <span>MÉDIA</span>
              </button>
              <button @click="wizardPedidoDados.prioridade = 'alta'" :class="{ selected: wizardPedidoDados.prioridade === 'alta' }" class="wizard-opt alta">
                <span>ALTA</span>
              </button>
            </div>
            <div class="wizard-field">
              <label>Observações</label>
              <textarea v-model="wizardPedidoDados.observacoes" rows="3" placeholder="Instruções especiais..."></textarea>
            </div>
          </div>

          <!-- PASSO 2: RECORRÊNCIA -->
          <div v-if="wizardPedido.passo === 2" class="wizard-step">
            <h4>Recorrência</h4>
            <div class="wizard-options">
              <button @click="wizardPedidoDados.recorrencia = 'nunca'" :class="{ selected: wizardPedidoDados.recorrencia === 'nunca' }" class="wizard-opt">
                <span>Uma vez</span>
              </button>
              <button @click="wizardPedidoDados.recorrencia = 'diario'" :class="{ selected: wizardPedidoDados.recorrencia === 'diario' }" class="wizard-opt">
                <span>Diário</span>
              </button>
              <button @click="wizardPedidoDados.recorrencia = 'semanal'" :class="{ selected: wizardPedidoDados.recorrencia === 'semanal' }" class="wizard-opt">
                <span>Semanal</span>
              </button>
              <button @click="wizardPedidoDados.recorrencia = 'mensal'" :class="{ selected: wizardPedidoDados.recorrencia === 'mensal' }" class="wizard-opt">
                <span>Mensal</span>
              </button>
            </div>
            <div class="wizard-resumo" v-if="wizardPedidoDados.recorrencia !== 'nunca'">
              <p>Este pedido será recriado automaticamente a cada {{ wizardPedidoDados.recorrencia === 'diario' ? 'dia' : wizardPedidoDados.recorrencia === 'semanal' ? 'semana' : 'mês' }}.</p>
            </div>
          </div>
        </div>

        <div class="wizard-footer">
          <button v-if="wizardPedido.passo > 0" @click="wizardPedido.passo--" class="btn-secondary">Voltar</button>
          <button v-if="wizardPedido.passo < 2" @click="wizardPedido.passo++" class="btn-primary">Próximo</button>
          <button v-else @click="confirmarWizardPedido" class="btn-primary">Criar Pedido</button>
        </div>
      </div>
    </div>


    <!-- MODAL EDITAR USUÁRIO -->
    <div v-if="mostrarEditUsuario" class="modal-overlay" @click="mostrarEditUsuario = false">
      <div class="modal" @click.stop>
        <h3>Editar Usuário</h3>
        <div class="form-group">
          <label>Nome</label>
          <input v-model="formEditUsuario.nome" type="text" placeholder="Nome completo">
        </div>
        <div class="form-group">
          <label>Matrícula</label>
          <input v-model="formEditUsuario.matricula" type="text" placeholder="Ex: 0801">
        </div>
        <div class="form-group">
          <label>Função</label>
          <select v-model="formEditUsuario.role">
            <option value="operario">Operário</option>
            <option value="admin">Admin</option>
            <option value="owner">Owner</option>
          </select>
        </div>
        <div class="form-group">
          <label>Foto URL (opcional)</label>
          <input v-model="formEditUsuario.foto" type="text" placeholder="https://...">
        </div>
        <div class="modal-acoes">
          <button @click="mostrarEditUsuario = false" class="btn-secondary">Cancelar</button>
          <button @click="salvarEdicaoUsuario" class="btn-primary">Salvar</button>
        </div>
      </div>
    </div>


    <!-- MODAL EDITAR DISPOSITIVO -->
    <div v-if="mostrarEditDisp" class="modal-overlay" @click="mostrarEditDisp = false">
      <div class="modal" @click.stop>
        <h3>Editar Dispositivo</h3>
        <div class="form-group">
          <label>Nome do dispositivo</label>
          <input v-model="formEditDisp.nome" type="text" placeholder="Ex: iPhone 15 do Abner">
        </div>
        <div class="form-group">
          <label>Usuário vinculado</label>
          <select v-model="formEditDisp.user_id">
            <option value="">— Sem usuário —</option>
            <option v-for="u in equipe" :key="u.id" :value="u.id">{{ u.nome }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Status</label>
          <select v-model="formEditDisp.status">
            <option value="autorizado">Autorizado</option>
            <option value="bloqueado">Bloqueado</option>
            <option value="pendente">Pendente</option>
          </select>
        </div>
        <div class="modal-acoes">
          <button @click="mostrarEditDisp = false" class="btn-secondary">Cancelar</button>
          <button @click="salvarEdicaoDispositivo" class="btn-primary">Salvar</button>
        </div>
      </div>
    </div>

    <!-- MODAIS -->
    <!-- (adicionar conforme necessário) -->
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useProducaoStore } from '../stores/producao'
import { usePedidosStore } from '../stores/pedidos'
import { useChatStore } from '../stores/chat'
import { useDispositivosStore } from '../stores/dispositivos'
import { useTurnosStore } from '../stores/turnos'
import FanucLogo from '../components/FanucLogo.vue'
import RobotSVG from '../components/RobotSVG.vue'
import TeachPendantSVG from '../components/TeachPendantSVG.vue'
import { supabase } from '../lib/supabase'
import { useLogsStore } from '../stores/logs'
import { useBugsStore } from '../stores/bugs'
import { onRealtime } from '../lib/realtime'
import { useHorasStore } from '../stores/horas'
import { useSetupStore } from '../stores/setup'
import DeviceIcon from '../components/DeviceIcon.vue'
import ThemeToggle from '../components/ThemeToggle.vue'
import { 
  LayoutDashboard, Factory, Users, Package, ClipboardList, MessageSquare, 
  Calendar, Smartphone, ScrollText, ShieldCheck, Bot, BarChart3, Database, 
  Settings, LogOut, Bell, Menu, Plus, Edit2, Trash2, Check, X, Download, Upload, Eye, UserCog, Bug
, AlertTriangle, ArrowRight, Camera, ChevronLeft, Clock, Coffee, Flame, Hand, HelpCircle, Lock, Moon, Pause, Pin, RefreshCw, RotateCcw, Search, Send, TrendingDown, TrendingUp, Unlock, User, Wrench, Zap} from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()
const producaoStore = useProducaoStore()
const pedidosStore = usePedidosStore()
const chatStore = useChatStore()
const dispositivosStore = useDispositivosStore()
const turnosStore = useTurnosStore()
const logsStore = useLogsStore()
const bugsStore = useBugsStore()
const horasStore = useHorasStore()
const setupStore = useSetupStore()



// ===== MAPA EM TEMPO REAL =====
const mapaMesas = computed(() => {
  const regs = todosRegistros.value || []
  const hoje = new Date().toISOString().slice(0, 10)
  const ativos = turnosStore.usuariosAtivos || []

  return [1, 2, 3, 4].map(i => {
    const mesaId = 'M' + i
    const operario = ativos[i - 1]

    let status = 'livre'
    let peca = null
    let tempo = null

    if (operario) {
      const ultimoReg = regs
        .filter(r => r.user_id === operario.id && r.dia === hoje)
        .sort((a, b) => b.ts - a.ts)[0]

      if (ultimoReg) {
        const minutos = (Date.now() - ultimoReg.ts) / 60000
        peca = ultimoReg.peca_nome

        if (minutos > 10) status = 'offline'
        else if (new Date().getHours() >= 13 && new Date().getHours() < 14) status = 'lanche'
        else if (ultimoReg.tipo === 'parada' && (ultimoReg.motivo?.includes('ajuste') || ultimoReg.motivo?.includes('setup'))) status = 'ajustando'
        else if (ultimoReg.tipo === 'parada') status = 'pausa'
        else if (minutos <= 2) status = 'soldando'
        else status = 'produzindo'

        tempo = minutos < 60 ? Math.floor(minutos) + 'min' : Math.floor(minutos/60) + 'h' + Math.floor(minutos%60) + 'min'
      }
    }

    return { id: mesaId, nome: 'Mesa ' + i, status, operario, peca, tempo }
  })
})

const mapaRobos = computed(() => {
  const regs = todosRegistros.value || []
  const hoje = new Date().toISOString().slice(0, 10)

  return ['MGM-1', 'MGM-2'].map(nome => {
    const ultimoReg = regs.filter(r => r.robo === nome && r.dia === hoje).sort((a, b) => b.ts - a.ts)[0]

    if (!ultimoReg) return { nome, status: 'offline', operario: null }

    const minutos = (Date.now() - ultimoReg.ts) / 60000
    let status = 'produzindo'

    if (minutos > 10) status = 'offline'
    else if (ultimoReg.tipo === 'parada' && (ultimoReg.motivo?.includes('ajuste') || ultimoReg.motivo?.includes('setup'))) status = 'ajustando'
    else if (ultimoReg.tipo === 'parada') status = 'pausa'
    else if (minutos <= 2) status = 'soldando'

    return { nome, status, operario: ultimoReg.user_nome }
  })
})

const mapaAtivos = computed(() => turnosStore.usuariosAtivos || [])
const mapaSoldando = computed(() => mapaMesas.value.filter(m => m.status === 'soldando').length)
const mapaAjustando = computed(() => mapaMesas.value.filter(m => m.status === 'ajustando').length)
const mapaPausa = computed(() => mapaMesas.value.filter(m => m.status === 'pausa' || m.status === 'lanche').length)

const getMapaEmoji = (status) => {
  const emojis = { lanche: '<Coffee :size="14" />', pausa: '<Pause :size="14" />', offline: '<Moon :size="14" />', livre: '<Check :size="14" />' }
  return emojis[status] || '<HelpCircle :size="14" />'
}

const formatarMapaStatus = (status) => {
  const labels = {
    soldando: '<Flame :size="14" /> Soldando',
    produzindo: '<Settings :size="14" /> Produzindo',
    ajustando: '<Wrench :size="14" /> Ajustando',
    pausa: '<Pause :size="14" /> Pausa',
    lanche: '<Coffee :size="14" /> Lanche',
    offline: '<Moon :size="14" /> Offline',
    livre: '<Check :size="14" /> Livre'
  }
  return labels[status] || status
}

const sidebarOpen = ref(false)
const secaoAtiva = ref('visao')
const mostrarNotificacoes = ref(false)
const mostrarAddUsuario = ref(false)
const mostrarNovoPedido = ref(false)
const mostrarImport = ref(false)
const mostrarMaisMenu = ref(false)

// ===== ALERTAS INTELIGENTES =====
const configAlertas = ref({
  metaMinima: 80,
  inatividadeMin: 30,
  mostrarAlertas: true,
  notificarChat: true,
  notificarSom: true,
  emailAlertas: false
})

const salvarConfigAlertas = () => {
  localStorage.setItem('tasukete_config_alertas', JSON.stringify(configAlertas.value))
  alert('Configurações salvas!')
}

// Carregar configurações salvas
const configSalva = localStorage.getItem('tasukete_config_alertas')
if (configSalva) {
  try { configAlertas.value = { ...configAlertas.value, ...JSON.parse(configSalva) } } catch(e) {}
}

const alertasInteligentes = computed(() => {
  if (!configAlertas.value.mostrarAlertas) return []
  const lista = []
  const hoje = new Date().toISOString().slice(0, 10)
  const agora = Date.now()

  // 1. Meta abaixo do mínimo
  const eficiencia = producaoStore.metaPercentual || 0
  if (eficiencia > 0 && eficiencia < configAlertas.value.metaMinima) {
    lista.push({
      tipo: 'meta',
      nivel: 'critico',
      icon: TrendingDown,
      titulo: 'Meta abaixo do esperado',
      descricao: `Eficiência em ${eficiencia}% (mínimo: ${configAlertas.value.metaMinima}%)`,
      acao: () => { secaoAtiva.value = 'producao' }
    })
  }

  // 2. Funcionário sem atividade
  equipe.value.forEach(u => {
    const ultimoReg = todosRegistros.value
      .filter(r => r.dia === hoje && r.user_id === u.id)
      .sort((a, b) => b.ts - a.ts)[0]

    if (!ultimoReg) {
      // Nenhum registro hoje
      const loginAt = turnosStore.usuariosAtivos?.find(t => t.id === u.id)?.login_at
      if (loginAt && (agora - loginAt) > configAlertas.value.inatividadeMin * 60000) {
        lista.push({
          tipo: 'inatividade',
          nivel: 'aviso',
          icon: Clock,
          titulo: `${u.nome} sem registros`,
          descricao: `Nenhuma produção desde o login (${Math.floor((agora - loginAt) / 60000)}min)`,
          usuario: u
        })
      }
    } else {
      const minutosSemReg = Math.floor((agora - ultimoReg.ts) / 60000)
      if (minutosSemReg > configAlertas.value.inatividadeMin) {
        lista.push({
          tipo: 'inatividade',
          nivel: 'aviso',
          icon: Clock,
          titulo: `${u.nome} parado há ${minutosSemReg}min`,
          descricao: `Último registro: ${ultimoReg.tipo} às ${formatarHora(ultimoReg.ts)}`,
          usuario: u
        })
      }
    }
  })

  // 3. Muitos defeitos seguidos
  const ultimos10 = todosRegistros.value
    .filter(r => r.dia === hoje)
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 10)
  const defeitosSeguidos = ultimos10.filter(r => r.tipo === 'defeito').length
  if (defeitosSeguidos >= 3) {
    lista.push({
      tipo: 'qualidade',
      nivel: 'critico',
      icon: AlertTriangle,
      titulo: 'Sequência de defeitos',
      descricao: `${defeitosSeguidos} defeitos nos últimos ${ultimos10.length} registros`,
      acao: () => { secaoAtiva.value = 'producao' }
    })
  }

  return lista
})

const totalAlertasAtivos = computed(() => alertasInteligentes.value.length)

// ===== RELATÓRIOS AVANÇADOS =====
const periodoRelatorio = ref('semana')
const tipoRelatorio = ref('geral')

const dadosRelatorio = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  let dataInicio
  if (periodoRelatorio.value === 'hoje') dataInicio = hoje
  else if (periodoRelatorio.value === 'semana') dataInicio = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
  else if (periodoRelatorio.value === 'mes') dataInicio = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
  else dataInicio = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10)

  const regs = todosRegistros.value.filter(r => r.dia >= dataInicio && r.dia <= hoje)

  // Por dia
  const porDia = {}
  regs.forEach(r => {
    if (!porDia[r.dia]) porDia[r.dia] = { boas: 0, defeitos: 0, retrabalhos: 0, paradas: 0, total: 0 }
    porDia[r.dia][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : r.tipo === 'retrabalho' ? 'retrabalhos' : 'paradas']++
    porDia[r.dia].total++
  })

  // Por usuário
  const porUsuario = {}
  regs.forEach(r => {
    if (!porUsuario[r.user_id]) porUsuario[r.user_id] = { nome: r.user_nome, boas: 0, defeitos: 0, total: 0 }
    porUsuario[r.user_id][r.tipo === 'boa' ? 'boas' : 'defeitos']++
    porUsuario[r.user_id].total++
  })

  // Por peça
  const porPeca = {}
  regs.forEach(r => {
    if (!r.peca_nome) return
    if (!porPeca[r.peca_nome]) porPeca[r.peca_nome] = { boas: 0, defeitos: 0, total: 0 }
    porPeca[r.peca_nome][r.tipo === 'boa' ? 'boas' : 'defeitos']++
    porPeca[r.peca_nome].total++
  })

  // Totais
  const total = regs.length
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length
  const retrabalhos = regs.filter(r => r.tipo === 'retrabalho').length
  const paradas = regs.filter(r => r.tipo === 'parada').length

  return {
    porDia: Object.entries(porDia).map(([dia, v]) => ({ dia, ...v })).sort((a, b) => a.dia.localeCompare(b.dia)),
    porUsuario: Object.entries(porUsuario).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.total - a.total),
    porPeca: Object.entries(porPeca).map(([peca, v]) => ({ peca, ...v })).sort((a, b) => b.total - a.total),
    totais: { total, boas, defeitos, retrabalhos, paradas, qualidade: (boas + defeitos) > 0 ? Math.round((boas / (boas + defeitos)) * 100) : 100 }
  }
})

const graficoRelatorio = computed(() => {
  const dados = dadosRelatorio.value.porDia
  if (dados.length === 0) return []
  const maxTotal = Math.max(...dados.map(d => d.total), 1)
  return dados.map(d => ({
    dia: d.dia.split('-').slice(2).join('/'),
    total: d.total,
    boas: d.boas,
    defeitos: d.defeitos,
    altura: Math.round((d.total / maxTotal) * 100)
  }))
})
const fabOpen = ref(false)

// ===== BOTTOM TABS (mobile) =====
const bottomTabs = computed(() => [
  { id: 'visao', icon: LayoutDashboard, label: 'Início' },
  { id: 'producao', icon: Package, label: 'Produção' },
  { id: 'equipe', icon: Users, label: 'Equipe' },
  { id: 'chat', icon: MessageSquare, label: 'Chat', badge: chatStore.totalNaoLidas > 0 ? chatStore.totalNaoLidas : '' },
  { id: 'pedidos', icon: ClipboardList, label: 'Pedidos', badge: pedidosStore.totalPendentes > 0 ? pedidosStore.totalPendentes : '' }
])

const todasSecoes = computed(() => [
  ...navPrincipal,
  ...navProducao,
  ...navSistema
])

const acaoFab = () => { fabOpen.value = !fabOpen.value }
// ===== WIZARDS =====
const wizardProducao = ref({ aberto: false, passo: 0 })
const wizardPedido = ref({ aberto: false, passo: 0 })

const wizardProducaoDados = ref({
  tipo: 'boa',
  peca: '',
  pecaNova: '',
  robo: 'MGM-1',
  mesa: 'M1',
  motivo: '',
  quantidade: 1
})

const wizardPedidoDados = ref({
  tipo: 'existente', // 'existente' ou 'nova'
  peca: '',
  pecaNova: '',
  quantidade: 1,
  prioridade: 'media',
  recorrencia: 'nunca', // 'nunca', 'diario', 'semanal', 'mensal'
  observacoes: ''
})

const pecasExistentes = computed(() => {
  const pecas = new Set()
  todosRegistros.value.forEach(r => { if (r.peca_nome) pecas.add(r.peca_nome) })
  return [...pecas].sort()
})

const abrirWizardProducao = () => {
  wizardProducao.value = { aberto: true, passo: 0 }
  wizardProducaoDados.value = { tipo: 'boa', peca: '', pecaNova: '', robo: 'MGM-1', mesa: 'M1', motivo: '', quantidade: 1 }
}

const abrirWizardPedido = () => {
  wizardPedido.value = { aberto: true, passo: 0 }
  wizardPedidoDados.value = { tipo: 'existente', peca: '', pecaNova: '', quantidade: 1, prioridade: 'media', recorrencia: 'nunca', observacoes: '' }
}

const confirmarWizardProducao = async () => {
  logsStore.registrarLogTrabalho('peca_' + wizardProducaoDados.value.tipo, wizardProducaoDados.value.pecaNova || wizardProducaoDados.value.peca)
  const d = wizardProducaoDados.value
  const pecaFinal = d.tipo === 'nova' ? d.pecaNova : d.peca
  for (let i = 0; i < d.quantidade; i++) {
    await producaoStore.registrarProducao(d.tipo, pecaFinal, auth.user.id, auth.user.nome, d.robo, d.mesa, d.motivo)
  }
  wizardProducao.value.aberto = false
  await producaoStore.carregarTodosRegistros()
  todosRegistros.value = producaoStore.registros || []
}

const confirmarWizardPedido = async () => {
  const d = wizardPedidoDados.value
  const pecaFinal = d.tipo === 'nova' ? d.pecaNova : d.peca
  await pedidosStore.criarPedido({
    peca: pecaFinal,
    quantidade: d.quantidade,
    prioridade: d.prioridade,
    recorrencia: d.recorrencia,
    observacoes: d.observacoes,
    criadoPor: auth.user.id,
    criadoEm: Date.now()
  })
  wizardPedido.value.aberto = false
}

// ===== ADMINISTRAÇÃO DE DISPOSITIVOS =====
// Editar dispositivo
const mostrarEditDisp = ref(false)
const dispositivoEditando = ref(null)
const formEditDisp = ref({ nome: '', user_id: '', status: 'autorizado' })

const abrirModalEditarDispositivo = (d) => {
  dispositivoEditando.value = d
  formEditDisp.value = {
    nome: d.nome || '',
    user_id: d.user_id || '',
    status: d.status || 'autorizado'
  }
  mostrarEditDisp.value = true
}

const salvarEdicaoDispositivo = async () => {
  try {
    const { error } = await supabase
      .from('dispositivos')
      .update({
        nome: formEditDisp.value.nome,
        user_id: formEditDisp.value.user_id || null,
        status: formEditDisp.value.status
      })
      .eq('id', dispositivoEditando.value.id)

    if (error) throw error

    // Atualizar local
    const idx = dispositivosStore.dispositivos.findIndex(d => d.id === dispositivoEditando.value.id)
    if (idx > -1) {
      dispositivosStore.dispositivos[idx] = { 
        ...dispositivosStore.dispositivos[idx], 
        ...formEditDisp.value 
      }
    }

    mostrarEditDisp.value = false
    mostrarToast('Dispositivo atualizado!')
    logsStore.registrarLog('editar_dispositivo', formEditDisp.value.nome)
  } catch (e) {
    mostrarToast('Erro: ' + e.message, 'erro')
  }
}

// ===== ADMINISTRAÇÃO DE DISPOSITIVOS =====
// Computeds locais que expõem os getters do store pro template
const solicitacoesPendentes = computed(() => dispositivosStore.solicitacoesPendentes || [])
const dispositivosAutorizados = computed(() => dispositivosStore.dispositivosAutorizados || [])
const dispositivosBloqueados = computed(() => dispositivosStore.dispositivosBloqueados || [])

const modalBloquear = ref({ aberto: false, dispositivoId: null, motivo: '' })
const modalRecusar = ref({ aberto: false, solicitacaoId: null, mensagem: '' })

const getNomeUsuario = (userId) => {
  const u = equipe.value.find(e => e.id === userId)
  return u?.nome || 'Usuário desconhecido'
}

const formatarData = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('pt-BR', { 
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
  })
}

const abrirModalBloquear = (dispositivoId) => {
  modalBloquear.value = { aberto: true, dispositivoId, motivo: '' }
}

const confirmarBloquear = async () => {
  const result = await dispositivosStore.bloquearDispositivo(
    modalBloquear.value.dispositivoId,
    modalBloquear.value.motivo
  )
  if (result.success) {
    modalBloquear.value.aberto = false
    mostrarToast('Dispositivo bloqueado')
  } else {
    mostrarToast('Erro: ' + result.error)
  }
}

const desbloquearDispositivo = async (dispositivoId) => {
  const result = await dispositivosStore.desbloquearDispositivo(dispositivoId)
  if (result.success) {
    mostrarToast('Dispositivo desbloqueado')
  } else {
    mostrarToast('Erro: ' + result.error)
  }
}

const abrirModalRecusar = (solicitacaoId) => {
  modalRecusar.value = { aberto: true, solicitacaoId, mensagem: '' }
}

const confirmarRecusar = async () => {
  const result = await dispositivosStore.recusarSolicitacao(
    modalRecusar.value.solicitacaoId,
    modalRecusar.value.mensagem
  )
  if (result.success) {
    modalRecusar.value.aberto = false
    mostrarToast('Solicitação recusada')
  } else {
    mostrarToast('Erro: ' + result.error)
  }
}

const aceitarSolicitacao = async (solicitacaoId) => {
  const result = await dispositivosStore.aceitarSolicitacao(solicitacaoId, null)
  if (result.success) {
    mostrarToast('Solicitação aceita')
  } else {
    mostrarToast('Erro: ' + result.error)
  }
}

const removerDispositivo = async (dispositivoId) => {
  if (!confirm('Remover este dispositivo permanentemente?')) return
  const result = await dispositivosStore.removerDispositivo(dispositivoId)
  if (result.success) {
    mostrarToast('Dispositivo removido')
  } else {
    mostrarToast('Erro: ' + result.error)
  }
}

const getIconeLog = (acao) => {
  const icones = {
    'login': '<Lock :size="14" />',
    'logout': '<Hand :size="14" />',
    'registrar_producao': '<Settings :size="14" />',
    'exportar_csv': '<Download :size="14" />',
    'registrar_parada': '<Pause :size="14" />',
    'criar_pedido': '<ClipboardList :size="14" />',
    'editar_usuario': '<Edit2 :size="14" />',
    'excluir_usuario': '<Trash2 :size="14" />',
    'bloquear_dispositivo': '<Lock :size="14" />',
    'desbloquear_dispositivo': '<Unlock :size="14" />'
  }
  return icones[acao] || '<Pin :size="14" />'
}

const formatarAcaoLog = (acao) => {
  const acoes = {
    'login': 'fez login',
    'logout': 'saiu do sistema',
    'registrar_producao': 'registrou produção',
    'exportar_csv': 'baixou relatório',
    'registrar_parada': 'registrou parada',
    'criar_pedido': 'criou pedido',
    'editar_usuario': 'editou usuário',
    'excluir_usuario': 'excluiu usuário',
    'bloquear_dispositivo': 'bloqueou dispositivo',
    'desbloquear_dispositivo': 'desbloqueou dispositivo'
  }
  return acoes[acao] || acao
}

// ===== CONTROLE DE HORAS =====
const periodoHoras = ref('semana')

const totalHorasHoje = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = horasStore.registros.filter(r => r.data === hoje && r.status === 'fechado')
  return {
    horas: regs.reduce((sum, r) => sum + (r.horas_completas || 0), 0),
    extras: regs.reduce((sum, r) => sum + (r.horas_extras || 0), 0)
  }
})

const horasFiltradas = computed(() => {
  let regs = horasStore.registros
  const hoje = new Date().toISOString().slice(0, 10)

  if (periodoHoras.value === 'hoje') {
    regs = regs.filter(r => r.data === hoje)
  } else if (periodoHoras.value === 'semana') {
    const semanaAtras = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
    regs = regs.filter(r => r.data >= semanaAtras)
  } else if (periodoHoras.value === 'mes') {
    const mesAtual = new Date().toISOString().slice(0, 7)
    regs = regs.filter(r => r.data?.startsWith(mesAtual))
  }

  return regs.slice(0, 50)
})

const turnoAbertoAtual = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  return horasStore.registros.find(r => r.data === hoje && r.status === 'aberto')
})

const registrarEntradaTurno = async () => {
  await horasStore.registrarEntrada(auth.user.id, auth.user.nome)
  mostrarToast('Entrada registrada!')
  logsStore.registrarLog('registrar_entrada', 'Turno ' + new Date().getHours() + 'h')
}

const registrarSaidaTurno = async () => {
  if (!turnoAbertoAtual.value) return
  await horasStore.registrarSaida(turnoAbertoAtual.value.id)
  mostrarToast('Saída registrada!')
  logsStore.registrarLog('registrar_saida', 'Turno fechado')
}

const detectarSetups = () => {
  setupStore.detectarSetupsAutomaticos()
  mostrarToast('Setups detectados!')
  logsStore.registrarLog('detectar_setups', setupStore.totalSetups + ' setups encontrados')
}

// ===== LOGS DE TRABALHO =====
const getIconeTrabalho = (acao) => {
  const icones = {
    'peca_boa': '<Check :size="14" />',
    'peca_defeito': '<X :size="14" />',
    'peca_retrabalho': '<RotateCcw :size="14" />',
    'inicio_turno': '▶️',
    'fim_turno': '⏹️',
    'almoco': '<Coffee :size="14" />',
    'pausa': '<Pause :size="14" />',
    'voltou': '▶️',
    'setup_inicio': '<Wrench :size="14" />',
    'setup_fim': '<Check :size="14" />',
    'parada': '<AlertTriangle :size="14" />',
    'retomada': '<Check :size="14" />'
  }
  return icones[acao] || '<Wrench :size="14" />'
}

const formatarAcaoTrabalho = (acao) => {
  const acoes = {
    'peca_boa': 'entregou +1 peça boa',
    'peca_defeito': 'encontrou defeito em peça',
    'peca_retrabalho': 'registrou retrabalho',
    'inicio_turno': 'começou o turno',
    'fim_turno': 'terminou o turno',
    'almoco': 'foi almoçar',
    'pausa': 'fez uma pausa',
    'voltou': 'voltou ao trabalho',
    'setup_inicio': 'começou a ajustar pontos',
    'setup_fim': 'terminou o ajuste',
    'parada': 'parou o robô',
    'retomada': 'retomou a produção'
  }
  return acoes[acao] || acao
}

// Registrar eventos de trabalho automaticamente
const registrarEventoTrabalho = (acao, detalhe = '') => {
  logsStore.registrarLogTrabalho(acao, detalhe)
}

// ===== CHAT STATUS (estilo WhatsApp) =====
const getStatusIcon = (status) => {
  const icons = {
    'enviado': '<Check :size="12" />',
    'entregue': '<Check :size="12" /><Check :size="12" />',
    'lido': '<Check :size="12" /><Check :size="12" />'
  }
  return icons[status] || '<Check :size="12" />'
}

const getStatusTitle = (status) => {
  const titles = {
    'enviado': 'Enviado',
    'entregue': 'Entregue',
    'lido': 'Lido'
  }
  return titles[status] || status
}

// Marcar mensagens como lidas quando abre o chat
const marcarComoLidas = () => {
  chatMensagens.value.forEach(m => {
    if (m.remetenteId !== auth.user?.id && m.status !== 'lido') {
      m.status = 'lido'
      m.lidoEm = Date.now()
    }
  })
}

const fabAcao = (tipo) => {
  fabOpen.value = false
  if (tipo === 'producao') { abrirWizardProducao() }
  else if (tipo === 'pedido') { abrirWizardPedido() }
  else if (tipo === 'mensagem') { secaoAtiva.value = 'chat' }
}

const navPrincipal = [
  { id: 'visao', icon: LayoutDashboard, label: 'Visão Geral' },
  { id: 'mapa', icon: Factory, label: 'Mapa da Fábrica' },
  { id: 'equipe', icon: Users, label: 'Equipe' },
]

const navProducao = [
  { id: 'producao', icon: Package, label: 'Produção' },
  { id: 'pedidos', icon: ClipboardList, label: 'Pedidos', badge: computed(() => pedidosStore.totalPendentes || '') },
  { id: 'chat', icon: MessageSquare, label: 'Chat' },
  { id: 'calendario', icon: Calendar, label: 'Calendário' },
]

const navSistema = [
  { id: 'dispositivos', icon: Smartphone, label: 'Dispositivos', badge: computed(() => dispositivosStore.totalPendentes || '') },
  { id: 'bugs', icon: Bug, label: 'Bugs & Sugestões', badge: computed(() => bugsStore.totalAbertos || '') },
  { id: 'logs', icon: ScrollText, label: 'Logs' },
  { id: '_modo_operario', icon: HardHat, label: 'Modo Operário', acao: () => router.push('/operario') },
  { id: 'seguranca', icon: ShieldCheck, label: 'Segurança' },
  { id: 'fanuc', icon: Bot, label: 'FANUC Programas' },
  { id: 'relatorios', icon: BarChart3, label: 'Relatórios' },
  { id: 'dados', icon: Database, label: 'Dados' },
  { id: 'config', icon: Settings, label: 'Configurações' },
]

const secaoTitulo = computed(() => {
  const all = [...navPrincipal, ...navProducao, ...navSistema]
  const item = all.find(n => n.id === secaoAtiva.value)
  return item?.label || 'Dashboard'
})

// ===== DADOS REAIS DOS STORES =====
const stats = computed(() => ({
  producaoHoje: producaoStore.producaoHoje || 0,
  ativos: turnosStore.usuariosAtivos?.length || 0,
  totalOperarios: equipe.length || 0,
  eficiencia: producaoStore.metaPercentual || 0,
  alertas: pedidosStore.temPrioridadeAlta ? 1 : 0
}))

// Produção por hora — calculado dos registros reais, com labels
const producaoPorHora = computed(() => {
  const horas = Array(12).fill(0)
  const registros = producaoStore.registros?.filter(r => r.tipo === 'boa') || []
  registros.forEach(r => {
    const h = new Date(r.ts).getHours()
    const idx = h - 6 // turno começa às 6h
    if (idx >= 0 && idx < 12) horas[idx]++
  })
  const max = Math.max(...horas, 1)
  return horas.map((v, i) => ({
    hora: (i + 6) + 'h',
    valor: Math.round((v / max) * 100),
    total: v
  }))
})

// Alertas reais: pedidos prioritários + paradas de produção
const alertasReais = computed(() => {
  const lista = []
  // Pedidos prioritários
  const pedidosUrgentes = pedidosStore.pedidos?.filter(p => p.prioridade === 'alta' && p.status !== 'concluido') || []
  pedidosUrgentes.forEach(p => {
    lista.push({
      tipo: 'pedido',
      icon: ClipboardList,
      titulo: 'Pedido prioritário',
      descricao: p.descricao || p.produto || 'Sem descrição',
      hora: formatarHora(p.criado_em || p.ts)
    })
  })
  // Paradas de produção
  const paradas = producaoStore.registros?.filter(r => r.tipo === 'parada') || []
  paradas.slice(0, 3).forEach(p => {
    lista.push({
      tipo: 'parada',
      icon: ShieldCheck,
      titulo: 'Parada registrada',
      descricao: p.motivo || 'Sem motivo',
      hora: formatarHora(p.ts)
    })
  })
  return lista.slice(0, 5)
})

// Tarefas pendentes de administração
const tarefasAdmin = computed(() => {
  const tarefas = []
  // Solicitações de dispositivos pendentes
  const solicitacoes = dispositivosStore.solicitacoesPendentes || []
  solicitacoes.forEach(s => {
    tarefas.push({
      tipo: 'dispositivo',
      icon: Smartphone,
      titulo: 'Autorizar dispositivo',
      descricao: s.usuarioNome || s.usuarioId || 'Usuário desconhecido',
      acao: () => aprovarDispositivo(s)
    })
  })
  // Pedidos pendentes de aprovação
  const pendentes = pedidosStore.pedidos?.filter(p => p.status === 'pendente') || []
  pendentes.slice(0, 3).forEach(p => {
    tarefas.push({
      tipo: 'pedido',
      icon: Package,
      titulo: 'Aprovar pedido',
      descricao: p.descricao || p.produto || 'Sem descrição',
      acao: () => console.log('Aprovar pedido:', p.id)
    })
  })
  // Usuários sem turno aberto (se houver equipe mas ninguém ativo)
  if (equipe.length > 0 && turnosStore.usuariosAtivos.length === 0) {
    tarefas.push({
      tipo: 'turno',
      icon: Users,
      titulo: 'Iniciar turno',
      descricao: 'Nenhum operário com turno aberto',
      acao: () => turnosStore.inicializarTurno(auth.user?.id)
    })
  }
  return tarefas.slice(0, 4)
})

// Mesas — mapeadas dos usuários ativos no turno
const mesasStatus = computed(() => {
  const ativos = turnosStore.usuariosAtivos || []
  const mesas = []
  for (let i = 1; i <= 4; i++) {
    const user = ativos[i - 1]
    mesas.push({
      id: 'M' + i,
      nome: 'Mesa ' + i,
      status: user ? 'active' : 'idle',
      operario: user?.nome || null
    })
  }
  return mesas
})

// Atividade recente — últimos registros reais
const atividadeRecente = computed(() => {
  const regs = producaoStore.registros?.slice(0, 5) || []
  const icones = { boa: Check, defeito: X, retrabalho: Upload, parada: ShieldCheck }
  const textos = {
    boa: 'registrou BOA',
    defeito: 'registrou DEFEITO',
    retrabalho: 'registrou RETRABALHO',
    parada: 'registrou PARADA'
  }
  return regs.map(r => ({
    tipo: r.tipo,
    icon: icones[r.tipo] || Check,
    texto: (r.usuario_nome || 'Operário') + ' ' + (textos[r.tipo] || 'registrou'),
    hora: formatarHora(r.ts)
  }))
})


const producao = computed(() => ({
  boas: producaoStore.contadores?.boa || 0,
  defeitos: producaoStore.contadores?.defeito || 0,
  retrabalhos: producaoStore.contadores?.retrabalho || 0,
  paradas: producaoStore.contadores?.parada || 0,
  registros: producaoStore.registros || []
}))

// ===== FILTRO DE PERÍODO =====
const periodoProducao = ref('hoje')
const todosRegistros = ref([])

const producaoFiltrada = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const semanaAtras = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
  let regs = []
  if (periodoProducao.value === 'hoje') {
    regs = todosRegistros.value.filter(r => r.dia === hoje)
  } else if (periodoProducao.value === 'ontem') {
    regs = todosRegistros.value.filter(r => r.dia === ontem)
  } else {
    regs = todosRegistros.value.filter(r => r.dia >= semanaAtras)
  }
  return {
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    retrabalhos: regs.filter(r => r.tipo === 'retrabalho').length,
    paradas: regs.filter(r => r.tipo === 'parada').length,
    registros: regs.sort((a, b) => b.ts - a.ts)
  }
})

const metricasAvancadas = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const boas = todosRegistros.value.filter(r => r.dia === hoje && r.tipo === 'boa')
  const total = todosRegistros.value.filter(r => r.dia === hoje && r.tipo !== 'parada')
  if (boas.length === 0) return { pecasPorHora: 0, tempoPorPeca: 0, tempoProdutivo: '0h', qualidade: 100 }
  const agora = new Date()
  const inicioTurno = new Date()
  inicioTurno.setHours(6, 0, 0, 0)
  const horasDecorridas = Math.max(0.5, (agora - inicioTurno) / (1000 * 60 * 60))
  const pecasPorHora = (boas.length / horasDecorridas).toFixed(1)
  const tempoPorPeca = ((horasDecorridas * 60) / boas.length).toFixed(1)
  const paradas = todosRegistros.value.filter(r => r.dia === hoje && r.tipo === 'parada')
  const minutosParada = paradas.length * 10
  const minutosProdutivos = Math.max(0, (horasDecorridas * 60) - minutosParada)
  const tempoProdutivo = Math.floor(minutosProdutivos / 60) + 'h' + Math.round(minutosProdutivos % 60) + 'm'
  const qualidade = total.length > 0 ? Math.round((boas.length / total.length) * 100) : 100
  return { pecasPorHora, tempoPorPeca, tempoProdutivo, qualidade }
})

const exportarCSV = () => {
  logsStore.registrarLogSistema('exportar_csv', 'Exportou relatório ' + periodoProducao.value)
  const regs = producaoFiltrada.value.registros
  if (regs.length === 0) return alert('Sem registros pra exportar')
  const header = 'Data,Hora,Tipo,Peça,Robô,Mesa,Operário,Motivo\n'
  const rows = regs.map(r => {
    return [r.dia || '', formatarHora(r.ts), r.tipo, r.peca_nome || '', r.robo || '', r.mesa || '', r.user_nome || '', r.motivo || ''].join(',')
  }).join('\n')
  const blob = new Blob([header + rows], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'producao_' + periodoProducao.value + '_' + new Date().toISOString().slice(0,10) + '.csv'
  a.click()
  URL.revokeObjectURL(url)
}
const pedidos = computed(() => pedidosStore.pedidosPorPrioridade || [])
// ===== CHAT MELHORADO =====
const conversas = ref([
  { id: 'geral', nome: 'Geral', ultimaMsg: '', naoLidas: 0, hora: '' },
  { id: 'producao', nome: 'Produção', ultimaMsg: '', naoLidas: 0, hora: '' }
])
const conversaAtiva = ref('geral')
const conversaAberta = ref(false)
const novaMensagem = ref('')
const digitando = ref(false)
const digitandoNome = ref('')
const fotoAmpliada = ref(null)
const chatContainer = ref(null)

const chatMensagens = computed(() => chatStore.mensagensConversaAtiva || [])

const chatMensagensComData = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  let ultimaData = ''

  return chatMensagens.value.map(m => {
    const dataMsg = new Date(m.ts).toISOString().slice(0, 10)
    let separador = ''
    let mostrarData = false

    if (dataMsg !== ultimaData) {
      mostrarData = true
      if (dataMsg === hoje) separador = 'Hoje'
      else if (dataMsg === ontem) separador = 'Ontem'
      else separador = dataMsg.split('-').reverse().join('/')
      ultimaData = dataMsg
    }

    return { ...m, mostrarData, separadorData: separador }
  })
})

const conversaAtualNome = computed(() => 
  conversas.value.find(c => c.id === conversaAtiva.value)?.nome || 'Chat'
)

const totalNaoLidas = computed(() => 
  conversas.value.reduce((sum, c) => sum + (c.naoLidas || 0), 0)
)

const abrirConversa = (id) => {
  conversaAtiva.value = id
  conversaAberta.value = true
  const c = conversas.value.find(x => x.id === id)
  if (c) c.naoLidas = 0
}

const onDigitando = () => {
  digitando.value = true
  digitandoNome.value = 'Alguém'
  setTimeout(() => { digitando.value = false }, 2000)
}

const enviarFoto = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    chatStore.enviarMensagem(conversaAtiva.value, '', auth.user.id, auth.user.nome, ev.target.result)
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const ampliarFoto = (url) => { fotoAmpliada.value = url }

// Auto-scroll
const scrollToBottom = () => {
  setTimeout(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  }, 100)
}
const dispositivos = computed(() => dispositivosStore.dispositivosAutorizados || [])
const solicitacoesDispositivo = computed(() => dispositivosStore.solicitacoesPendentes || [])
const logs = ref([])
const logsSeguranca = ref([])
const tentativasFalhas = ref([])
const programasTP = ref([])
const programaSelecionado = ref(null)
// ===== CALENDÁRIO =====
const mesAtual = ref(new Date().getMonth())
const anoAtual = ref(new Date().getFullYear())
const diaSelecionado = ref(null)

const nomesMeses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const diasSemana = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

const producaoPorDia = computed(() => {
  const map = {}
  todosRegistros.value.forEach(r => {
    if (!map[r.dia]) map[r.dia] = { boas: 0, defeitos: 0, paradas: 0, total: 0 }
    map[r.dia][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : 'paradas']++
    map[r.dia].total++
  })
  return map
})

const calendarioDias = computed(() => {
  const primeiro = new Date(anoAtual.value, mesAtual.value, 1)
  const ultimo = new Date(anoAtual.value, mesAtual.value + 1, 0)
  const dias = []
  for (let i = 0; i < primeiro.getDay(); i++) {
    dias.push({ vazio: true })
  }
  for (let d = 1; d <= ultimo.getDate(); d++) {
    const data = anoAtual.value + '-' + String(mesAtual.value + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
    const prod = producaoPorDia.value[data]
    dias.push({
      dia: d,
      data: data,
      producao: prod || null,
      hoje: data === new Date().toISOString().slice(0, 10),
      selecionado: diaSelecionado.value === data
    })
  }
  return dias
})

const statsMes = computed(() => {
  const mes = String(mesAtual.value + 1).padStart(2, '0')
  const prefix = anoAtual.value + '-' + mes
  const regs = todosRegistros.value.filter(r => r.dia?.startsWith(prefix))
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length
  return { total: regs.length, boas, defeitos, qualidade: (boas + defeitos) > 0 ? Math.round((boas / (boas + defeitos)) * 100) : 100 }
})

const detalheDia = computed(() => {
  if (!diaSelecionado.value) return null
  const regs = todosRegistros.value.filter(r => r.dia === diaSelecionado.value)
  return {
    data: diaSelecionado.value,
    regs: regs.sort((a, b) => b.ts - a.ts),
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    paradas: regs.filter(r => r.tipo === 'parada').length
  }
})

const mesAnterior = () => {
  if (mesAtual.value === 0) { mesAtual.value = 11; anoAtual.value-- }
  else mesAtual.value--
}
const proximoMes = () => {
  if (mesAtual.value === 11) { mesAtual.value = 0; anoAtual.value++ }
  else mesAtual.value++
}
const selecionarDia = (d) => { diaSelecionado.value = d.data }
const corProducao = (p) => {
  if (!p || p.total === 0) return 'nenhuma'
  if (p.total >= 50) return 'alta'
  if (p.total >= 20) return 'media'
  return 'baixa'
}
const config = ref({ apiUrl: '', metaPadrao: 200, timeoutSessao: 12 })
const notificacoesNaoLidas = computed(() => dispositivosStore.totalPendentes || 0)

const getMesaStatus = (id) => mesasStatus.value.find(m => m.id === id)?.status || 'idle'
const selecionarMesa = (id) => console.log('Mesa selecionada:', id)
const formatarHora = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'}) : '—'
// ===== MODO OPERÁRIO =====
const modoOperario = ref(false)

const toggleModoOperario = () => {
  // Navegar pra tela de operário
  router.push('/operario')
  mostrarToast('Modo Operário ativado')
}

// Computed: seções visíveis dependem do modo
const secoesVisiveis = computed(() => {
  if (modoOperario.value) {
    // Modo operário: só o essencial
    return [
      { id: 'producao', icon: Package, label: 'Produção' },
      { id: 'chat', icon: MessageSquare, label: 'Chat' }
    ]
  }
  return todasSecoes.value
})

const logout = () => { auth.logout(); router.push('/login') }

// ===== AÇÕES =====
const enviarMensagem = async () => {
  if (!novaMensagem.value.trim()) return
  await chatStore.enviarMensagem(conversaAtiva.value, novaMensagem.value, auth.user.id, auth.user.nome)
  novaMensagem.value = ''
  scrollToBottom()
}

const concluirPedido = async (id) => {
  await pedidosStore.concluirPedido(id, auth.user.id)
}

const aprovarDispositivo = async (s) => {
  await dispositivosStore.autorizarDispositivo(s.usuarioId, s.info, auth.user.nome)
}

const rejeitarDispositivo = async (s) => {
  dispositivosStore.solicitacoesPendentes = dispositivosStore.solicitacoesPendentes.filter(x => x.id !== s.id)
}

const revogarDispositivo = async (deviceId) => {
  if (confirm('Revogar acesso deste dispositivo?')) {
    await dispositivosStore.removerAutorizacao(deviceId)
  }
}

// ===== EDITAR USUÁRIO =====
const mostrarEditUsuario = ref(false)
const usuarioEditando = ref(null)
const formEditUsuario = ref({ nome: '', matricula: '', role: 'operario', foto: '' })

const editarUsuario = (u) => {
  usuarioEditando.value = u
  formEditUsuario.value = {
    nome: u.nome || '',
    matricula: u.matricula || '',
    role: u.role || 'operario',
    foto: u.foto || ''
  }
  mostrarEditUsuario.value = true
}

const salvarEdicaoUsuario = async () => {
  if (!formEditUsuario.value.nome || !formEditUsuario.value.matricula) {
    mostrarToast('Nome e matrícula são obrigatórios', 'erro')
    return
  }

  try {
    const { error } = await supabase
      .from('usuarios')
      .update({
        nome: formEditUsuario.value.nome,
        matricula: formEditUsuario.value.matricula,
        role: formEditUsuario.value.role,
        foto: formEditUsuario.value.foto
      })
      .eq('id', usuarioEditando.value.id)

    if (error) throw error

    // Atualizar local
    const idx = equipe.value.findIndex(e => e.id === usuarioEditando.value.id)
    if (idx > -1) {
      equipe.value[idx] = { ...equipe.value[idx], ...formEditUsuario.value }
    }

    mostrarEditUsuario.value = false
    mostrarToast('Usuário atualizado!')
    logsStore.registrarLog('editar_usuario', formEditUsuario.value.nome)
  } catch (e) {
    mostrarToast('Erro: ' + e.message, 'erro')
  }
}

// ===== REMOVER USUÁRIO =====
const removerUsuario = async (u) => {
  if (!confirm(`Remover ${u.nome} permanentemente?`)) return

  try {
    // Remover logs do usuário primeiro
    await supabase.from('logs_atividade').delete().eq('user_id', u.id)

    // Remover dispositivos do usuário
    await supabase.from('dispositivos').delete().eq('user_id', u.id)

    // Remover usuário
    const { error } = await supabase.from('usuarios').delete().eq('id', u.id)
    if (error) throw error

    // Remover da lista local
    equipe.value = equipe.value.filter(e => e.id !== u.id)

    mostrarToast('Usuário removido')
    logsStore.registrarLog('excluir_usuario', u.nome)
  } catch (e) {
    mostrarToast('Erro: ' + e.message, 'erro')
  }
}
const gerarRelatorio = (tipo) => console.log('Relatório:', tipo)
const exportarLogs = () => console.log('Exportar logs')
const exportarTodosDados = () => console.log('Exportar tudo')
const limparDados = () => console.log('Limpar dados')
const salvarConfig = () => console.log('Salvar config')
const processarArquivoTP = (e) => console.log('Arquivo TP:', e.target.files[0])
const verPrograma = (p) => { programaSelecionado.value = p }
const compararPrograma = (p) => console.log('Comparar:', p)


const carregando = ref(true)
const equipe = ref([])
const buscaEquipe = ref('')
const usuarioSelecionado = ref(null)

const equipeFiltrada = computed(() => {
  if (!buscaEquipe.value) return equipe.value
  const q = buscaEquipe.value.toLowerCase()
  return equipe.value.filter(u => u.nome?.toLowerCase().includes(q) || String(u.matricula).includes(q))
})

const producaoPorUsuario = (userId) => {
  const hoje = new Date().toISOString().slice(0, 10)
  return todosRegistros.value.filter(r => r.dia === hoje && r.user_id === userId && r.tipo === 'boa').length
}

const infoDispositivoUsuario = computed(() => {
  if (!usuarioSelecionado.value) return null
  const disp = dispositivosStore.dispositivosAutorizados?.find(d => d.usuarioId === usuarioSelecionado.value.id)
  if (!disp) return { status: 'sem_dispositivo' }
  return {
    status: 'autorizado',
    nome: disp.nome || 'Dispositivo',
    fingerprint: disp.fingerprint || disp.id?.slice(0, 16) || 'N/A',
    ip: disp.ip || disp.ultimoIp || 'N/A',
    hardware: disp.hardware || disp.userAgent?.slice(0, 50) || 'N/A',
    ultimoAcesso: disp.ultimoAcesso ? formatarHora(disp.ultimoAcesso) : 'N/A'
  }
})

const producaoUsuarioSelecionado = computed(() => {
  if (!usuarioSelecionado.value) return { boas: 0, defeitos: 0, retrabalhos: 0, paradas: 0, registros: [] }
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value.filter(r => r.dia === hoje && r.user_id === usuarioSelecionado.value.id)
  return {
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    retrabalhos: regs.filter(r => r.tipo === 'retrabalho').length,
    paradas: regs.filter(r => r.tipo === 'parada').length,
    registros: regs.sort((a, b) => b.ts - a.ts).slice(0, 10)
  }
})

const selecionarUsuario = (u) => { usuarioSelecionado.value = u }
const mensagemDireta = (u) => {
  secaoAtiva.value = 'chat'
  console.log('[WS] msg direta pra', u.nome)
}

// ===== OEE (Overall Equipment Effectiveness) =====
const oeeHoje = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value?.filter(r => r.dia === hoje) || []

  // Turno 6h-14h (8h = 480min = 28800s)
  const inicioTurno = new Date()
  inicioTurno.setHours(6, 0, 0, 0)
  const agora = Date.now()
  const tempoPlanejado = Math.min(28800, Math.floor((agora - inicioTurno.getTime()) / 1000)) // segundos desde 6h, máx 8h

  // Disponibilidade: tempo produzindo / tempo planejado
  const paradas = regs.filter(r => r.tipo === 'parada')
  const tempoParado = paradas.reduce((sum, p) => sum + (p.duracao || 300), 0) // assume 5min se não tem duração
  const tempoProduzindo = tempoPlanejado - tempoParado
  const disponibilidade = tempoPlanejado > 0 ? Math.round((tempoProduzindo / tempoPlanejado) * 100) : 100

  // Performance: peças feitas / tempo produzindo (peças por hora)
  const totalProduzido = regs.filter(r => r.tipo !== 'parada').length
  const horasProduzindo = tempoProduzindo / 3600
  const pecasPorHora = horasProduzindo > 0 ? Math.round(totalProduzido / horasProduzindo * 10) / 10 : 0
  // Ideal: 10 peças/hora (meta)
  const performance = Math.min(100, Math.round((pecasPorHora / 10) * 100))

  // Qualidade: boas / total
  const boas = regs.filter(r => r.tipo === 'boa').length
  const total = regs.filter(r => r.tipo !== 'parada').length
  const qualidade = total > 0 ? Math.round((boas / total) * 100) : 100

  // OEE final
  const oee = Math.round((disponibilidade / 100) * (performance / 100) * (qualidade / 100) * 100)

  return {
    disponibilidade,
    performance,
    qualidade,
    oee,
    tempoProduzindo: Math.round(tempoProduzindo / 60), // minutos
    tempoParado: Math.round(tempoParado / 60),
    pecasPorHora,
    classificacao: oee >= 85 ? 'excelente' : oee >= 60 ? 'bom' : 'atencao'
  }
})

// Cycle Time — tempo médio entre peças
const cycleTime = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value
    ?.filter(r => r.dia === hoje && r.tipo !== 'parada')
    .sort((a, b) => a.ts - b.ts) || []

  if (regs.length < 2) return { atual: 0, ideal: 360, desvio: 0 } // ideal: 6min = 360s

  // Calcula intervalos entre peças consecutivas
  const intervalos = []
  for (let i = 1; i < regs.length; i++) {
    intervalos.push((regs[i].ts - regs[i-1].ts) / 1000) // segundos
  }

  const medio = intervalos.reduce((a, b) => a + b, 0) / intervalos.length
  const ultimo = intervalos[intervalos.length - 1]

  return {
    atual: Math.round(medio),
    ultimo: Math.round(ultimo),
    ideal: 360, // 6 minutos
    desvio: Math.round(((medio - 360) / 360) * 100), // % acima/abaixo do ideal
    trend: ultimo < medio ? 'melhorando' : ultimo > medio ? 'piorando' : 'estavel'
  }
})

// First-pass yield — % que passa sem retrabalho
const firstPassYield = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value?.filter(r => r.dia === hoje && r.tipo !== 'parada') || []
  const boas = regs.filter(r => r.tipo === 'boa').length
  const total = regs.length
  return total > 0 ? Math.round((boas / total) * 100) : 100
})

// ===== PARETO DE PERDAS (Top motivos de parada) =====
const paretoPerdas = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const paradas = todosRegistros.value?.filter(r => r.dia === hoje && r.tipo === 'parada') || []

  // Agrupa por motivo
  const porMotivo = {}
  paradas.forEach(p => {
    const motivo = p.motivo || 'Sem motivo'
    if (!porMotivo[motivo]) {
      porMotivo[motivo] = { motivo, count: 0, tempoTotal: 0 }
    }
    porMotivo[motivo].count++
    porMotivo[motivo].tempoTotal += p.duracao || 300 // assume 5min se não tem
  })

  // Converte pra array, ordena por count, pega top 5
  return Object.values(porMotivo)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(item => ({
      ...item,
      tempoMin: Math.round(item.tempoTotal / 60),
      percent: paradas.length > 0 ? Math.round((item.count / paradas.length) * 100) : 0
    }))
})

// ===== DASHBOARD DETALHADO POR PEÇA =====
const producaoPorPeca = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value?.filter(r => r.dia === hoje) || []

  // Agrupa por peça
  const porPeca = {}
  regs.forEach(r => {
    const peca = r.peca_nome || 'Sem nome'
    if (!porPeca[peca]) {
      porPeca[peca] = {
        nome: peca,
        total: 0,
        boas: 0,
        defeitos: 0,
        retrabalhos: 0,
        paradas: 0,
        operarios: {}, // { nome: { boas, defeitos, retrabalhos } }
        ultimaVez: r.ts
      }
    }

    porPeca[peca].total++
    porPeca[peca][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : r.tipo === 'retrabalho' ? 'retrabalhos' : 'paradas']++

    // Track por operário
    const opNome = r.user_nome || 'Desconhecido'
    if (!porPeca[peca].operarios[opNome]) {
      porPeca[peca].operarios[opNome] = { boas: 0, defeitos: 0, retrabalhos: 0 }
    }
    porPeca[peca].operarios[opNome][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : 'retrabalhos']++

    if (r.ts > porPeca[peca].ultimaVez) {
      porPeca[peca].ultimaVez = r.ts
    }
  })

  // Converte pra array e ordena por total
  return Object.values(porPeca).sort((a, b) => b.total - a.total)
})

// Resumo geral do dia
const resumoGeral = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = todosRegistros.value?.filter(r => r.dia === hoje) || []

  const total = regs.length
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length
  const retrabalhos = regs.filter(r => r.tipo === 'retrabalho').length
  const paradas = regs.filter(r => r.tipo === 'parada').length

  return {
    total,
    boas,
    defeitos,
    retrabalhos,
    paradas,
    qualidade: total > 0 ? Math.round((boas / total) * 100) : 100,
    taxaRetrabalho: total > 0 ? Math.round((retrabalhos / total) * 100) : 0
  }
})

// ===== REALTIME LISTENERS =====
let removerRealtimeListeners = []

const configurarRealtime = () => {
  // Chat — nova mensagem aparece na hora
  removerRealtimeListeners.push(
    onRealtime('chat', (payload) => {
      if (payload.eventType === 'INSERT') {
        const novaMsg = payload.new
        if (novaMsg.remetente_id !== auth.user?.id) {
          // Mensagem de outra pessoa — adiciona na lista
          if (!chatMensagens.value.find(m => m.id === novaMsg.id)) {
            chatMensagens.value.push({
              id: novaMsg.id,
              remetenteId: novaMsg.remetente_id,
              remetenteNome: novaMsg.remetente_nome,
              texto: novaMsg.texto,
              ts: novaMsg.ts,
              status: 'entregue',
              _realtime: true
            })
            scrollToBottom()
            mostrarNotificacaoChat(novaMsg.remetente_nome, novaMsg.texto)
          }
        }
      }
    })
  )

  // Produção — atualiza quando alguém registra
  removerRealtimeListeners.push(
    onRealtime('producao', (payload) => {
      if (payload.eventType === 'INSERT') {
        const novoReg = payload.new
        // Se não é meu próprio registro (já adicionei optimistic)
        if (novoReg.user_id !== auth.user?.id) {
          if (!todosRegistros.value.find(r => r.id === novoReg.id)) {
            todosRegistros.value.unshift(novoReg)
            // Atualiza contadores se for de hoje
            const hoje = new Date().toISOString().slice(0, 10)
            if (novoReg.dia === hoje) {
              // Força reatividade
              todosRegistros.value = [...todosRegistros.value]
            }
          }
        }
      }
    })
  )

  // Dispositivos — atualiza quando muda status
  removerRealtimeListeners.push(
    onRealtime('dispositivos', () => {
      dispositivosStore.carregarDispositivos()
    })
  )

  // Solicitações — atualiza quando chega nova
  removerRealtimeListeners.push(
    onRealtime('solicitacoes', () => {
      dispositivosStore.carregarSolicitacoes()
    })
  )
}

// Notificação visual de nova mensagem no chat
const mostrarNotificacaoChat = (nome, texto) => {
  // Se não tá na aba chat, mostra badge ou toast
  if (secaoAtiva.value !== 'chat') {
    mostrarToast(`<MessageSquare :size="14" /> ${nome}: ${texto?.slice(0, 30)}${texto?.length > 30 ? '...' : ''}`)
  }
}

onMounted(async () => {
  // Configurar listeners realtime
  configurarRealtime()
  
  // Registrar log de login
  logsStore.registrarLogSistema('login', 'Entrou no workspace')
  console.log('[WS] onMounted iniciando')

  // Equipe
  try {
    const usuarios = await auth.getUsuarios()
    console.log('[WS] usuarios:', usuarios.length, usuarios.map(u=>u.nome).join(', '))
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
    console.log('[WS] equipe populado:', equipe.length)
  } catch(e) {
    console.error('[WS] equipe erro:', e.message, e)
    equipe.length = 0
  }

  // Turno
  try {
    await turnosStore.inicializarTurno(auth.user?.id)
    console.log('[WS] turno:', turnosStore.turnoAberto?.id, 'ativos:', turnosStore.usuariosAtivos.length)
  } catch(e) {
    console.error('[WS] turno erro:', e.message, e)
  }

  // Produção
  try {
    await producaoStore.carregarTodosRegistros()
    todosRegistros.value = producaoStore.registros || []
    console.log('[WS] producao registros:', producaoStore.registros.length, 'hoje:', producaoStore.producaoHoje)
  } catch(e) {
    console.error('[WS] producao erro:', e.message, e)
  }

  // Pedidos
  try {
    await pedidosStore.carregarPedidos(auth.user?.id)
    console.log('[WS] pedidos:', pedidosStore.pedidos.length)
  } catch(e) {
    console.error('[WS] pedidos erro:', e.message, e)
  }

  // Dispositivos
  try {
    await dispositivosStore.carregarDispositivos()
    await dispositivosStore.carregarSolicitacoes()
    console.log('[WS] dispositivos:', dispositivosStore.dispositivosAutorizados.length, 'solicitacoes:', dispositivosStore.solicitacoesPendentes.length)
  } catch(e) {
    console.error('[WS] dispositivos erro:', e.message, e)
  }

  carregando.value = false
  console.log('[WS] onMounted completo, equipe:', equipe.length, 'producao:', producaoStore.registros.length)
})

// ===== CLEANUP =====
import { onUnmounted } from 'vue'
onUnmounted(() => {
  // Remove listeners realtime
  removerRealtimeListeners.forEach(remover => remover())
  removerRealtimeListeners = []
})

</script>

<style scoped>
.workspace { display: flex; min-height: 100vh; background: var(--bg); }

/* SIDEBAR */
.spinner {
  width: 32px; height: 32px; border: 3px solid var(--border);
  border-top-color: var(--orange); border-radius: 50%;
  animation: spin 1s linear infinite; margin: 0 auto 12px;
}
@keyframes spin { to { transform: rotate(360deg); } }

.sidebar {
  width: 260px; 
  background: var(--card); 
  border-right: 1px solid var(--border);
  display: flex; 
  flex-direction: column; 
  position: fixed; 
  top: 0;
  left: 0;
  bottom: 0;
  height: 100vh;
  z-index: 100;
  transition: transform 0.3s;
  overflow: hidden;
}
.sidebar-header { padding: 20px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--border); }
.sidebar-logo { flex-shrink: 0; }
.sidebar-title h1 { font-size: 18px; margin: 0; }
.sidebar-title span { font-size: 12px; color: var(--mut); }

.sidebar-nav { flex: 1; overflow-y: auto; padding: 12px; }
.nav-section { margin-bottom: 20px; }
.nav-label { font-size: 11px; text-transform: uppercase; color: var(--mut); letter-spacing: 1px; padding: 0 12px; margin-bottom: 6px; display: block; }
.nav-item {
  width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  border-radius: 8px; border: none; background: none; color: var(--txt); cursor: pointer;
  font-size: 14px; transition: all 0.15s; text-align: left;
}
.nav-item:hover { background: var(--bg); }
.nav-item.active { background: var(--orange); color: white; }
.nav-icon { font-size: 18px; }
.nav-text { flex: 1; }
.nav-badge { background: var(--red); color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; font-weight: bold; }
.nav-badge.warn { background: var(--yellow); }

.sidebar-footer { 
  padding: 12px 16px; 
  border-top: 1px solid var(--border);
  background: var(--bg);
  flex-shrink: 0;
}

.user-card { 
  display: flex; 
  align-items: center; 
  gap: 10px;
  padding: 8px;
  border-radius: 10px;
  transition: background 0.2s;
}

.user-card:hover {
  background: var(--card);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-avatar-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--orange);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-info strong {
  display: block;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-info span {
  font-size: 11px;
  color: var(--mut);
  text-transform: uppercase;
}

.btn-logout {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--mut);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: var(--red);
  color: white;
}

/* MODO OPERÁRIO */
.modo-operario-btn {
  width: 100%;
  padding: 10px;
  margin-top: 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}

.modo-operario-btn:hover {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

.modo-operario-btn.ativo {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

/* SCROLL DA SIDEBAR */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 2px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: var(--mut);
}
.user-card { display: flex; align-items: center; gap: 10px; }
.user-avatar, .user-avatar-placeholder { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.user-avatar-placeholder { background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; }
.user-info { flex: 1; }
.user-info strong { display: block; font-size: 14px; }
.user-info span { font-size: 12px; color: var(--mut); }
.btn-logout { background: none; border: none; font-size: 20px; cursor: pointer; }

/* MAIN */
.main { flex: 1; margin-left: 260px; display: flex; flex-direction: column; }
.topbar {
  height: 64px; background: var(--card); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; gap: 16px; padding: 0 24px;
}
.btn-menu { display: none; background: none; border: none; font-size: 24px; cursor: pointer; }
.topbar h2 { flex: 1; font-size: 20px; margin: 0; }
.topbar-actions { display: flex; gap: 12px; align-items: center; }
.icon-btn { position: relative; background: none; border: none; font-size: 22px; cursor: pointer; }
.icon-btn .dot { position: absolute; top: 0; right: 0; width: 8px; height: 8px; background: var(--red); border-radius: 50%; }

.content { flex: 1; padding: 24px; overflow-y: auto; }
.section { max-width: 1200px; }

/* STATS */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { background: var(--card); border-radius: 12px; padding: 20px; border: 1px solid var(--border); }
.stat-card.warn { border-color: var(--yellow); }
.stat-label { font-size: 13px; color: var(--mut); display: block; margin-bottom: 8px; }
.stat-value { font-size: 32px; font-weight: bold; display: block; }
.stat-value.green { color: var(--green); }
.stat-value.red { color: var(--red); }
.stat-value.yellow { color: var(--yellow); }
.stat-trend { font-size: 12px; margin-top: 4px; display: block; }
.stat-trend.up { color: var(--green); }
.stat-trend.down { color: var(--red); }
.stat-sub { font-size: 12px; color: var(--mut); }
.progress-bar { height: 6px; background: var(--bg); border-radius: 3px; margin-top: 8px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--green); transition: width 0.5s; }

/* DASHBOARD GRID */
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.card { background: var(--card); border-radius: 12px; padding: 20px; border: 1px solid var(--border); margin-bottom: 16px; }
.card h3 { margin: 0 0 16px; font-size: 16px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-header h3 { margin: 0; }

.chart-placeholder { display: flex; align-items: flex-end; gap: 4px; height: 120px; }
.chart-placeholder .bar { flex: 1; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; }

.mesas-status { display: flex; flex-direction: column; gap: 8px; }
.mesa-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; background: var(--bg); }
.mesa-item.active { background: #dcfce7; }
.mesa-item.paused { background: #fef3c7; }
.mesa-item.idle { background: var(--bg); }
.mesa-nome { font-weight: bold; }
.mesa-info { flex: 1; font-size: 13px; color: var(--mut); }
.mesa-dot { width: 10px; height: 10px; border-radius: 50%; }
.mesa-item.active .mesa-dot { background: var(--green); }
.mesa-item.paused .mesa-dot { background: var(--yellow); }
.mesa-item.off .mesa-dot { background: var(--mut); opacity: 0.4; }

/* FEED */
.feed { display: flex; flex-direction: column; gap: 12px; }
.feed-item { display: flex; gap: 12px; align-items: flex-start; }
.feed-icon { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
.feed-icon.boa { background: #dcfce7; }
.feed-icon.login { background: #dbeafe; }
.feed-icon.parada { background: #fee2e2; }
.feed-content p { margin: 0; font-size: 14px; }
.feed-time { font-size: 12px; color: var(--mut); }

/* MAPA */
.mapa-card { overflow: hidden; }
.mapa-svg { width: 100%; height: auto; }
.mesa { fill: var(--bg); stroke: var(--border); stroke-width: 2; cursor: pointer; transition: all 0.2s; }
.mesa.active { fill: #dcfce7; stroke: var(--green); }
.mesa.paused { fill: #fef3c7; stroke: var(--yellow); }
.mesa:hover { stroke: var(--orange); stroke-width: 3; }
.mesa-label { font-size: 14px; font-weight: bold; fill: var(--txt); pointer-events: none; }
.robo { fill: var(--orange); opacity: 0.8; }
.robo-label { font-size: 12px; fill: white; font-weight: bold; }

/* TABELA */
.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; padding: 12px; border-bottom: 2px solid var(--border); font-size: 12px; text-transform: uppercase; color: var(--mut); }
.table td { padding: 12px; border-bottom: 1px solid var(--border); font-size: 14px; }
.table-avatar, .table-avatar-placeholder { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
.table-avatar-placeholder { background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; }
.badge { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
.badge.owner { background: #fef3c7; color: #92400e; }
.badge.admin { background: #dbeafe; color: #1e40af; }
.badge.operario { background: #dcfce7; color: #166534; }
.status-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.status-dot.active { background: var(--green); }
.status-dot.inactive { background: var(--mut); }
.mono { font-family: monospace; font-size: 12px; }

/* BOTÕES */
.btn-primary { background: var(--orange); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-primary-sm { background: var(--orange); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: bold; cursor: pointer; }
.btn-secondary { background: var(--border); color: var(--txt); border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-danger { background: var(--red); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-sm { padding: 6px 12px; border-radius: 6px; font-size: 12px; border: none; cursor: pointer; background: var(--bg); }
.btn-sm.green { background: var(--green); color: white; }
.btn-sm.red { background: var(--red); color: white; }
.btn-icon { background: none; border: none; cursor: pointer; font-size: 16px; padding: 4px; }
.btn-icon.danger { color: var(--red); }

/* REGISTROS */
.registros-lista { display: flex; flex-direction: column; gap: 8px; }
.registro-item { display: flex; gap: 12px; padding: 10px; border-radius: 8px; background: var(--bg); align-items: center; }
.registro-item.boa { border-left: 4px solid var(--green); }
.registro-item.defeito { border-left: 4px solid var(--red); }
.reg-tipo { font-weight: bold; font-size: 12px; text-transform: uppercase; }
.registro-item.boa .reg-tipo { color: var(--green); }
.registro-item.defeito .reg-tipo { color: var(--red); }
.reg-peca { flex: 1; }
.reg-user { font-size: 13px; color: var(--mut); }
.reg-hora { font-size: 12px; color: var(--mut); }

/* PEDIDOS */
.pedidos-lista { display: flex; flex-direction: column; gap: 12px; }
.pedido-item { border-radius: 10px; padding: 16px; border-left: 4px solid var(--border); background: var(--bg); }
.pedido-item.alta { border-left-color: var(--red); }
.pedido-item.media { border-left-color: var(--yellow); }
.pedido-item.baixa { border-left-color: var(--blue); }
.pedido-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.pedido-titulo { font-weight: bold; }
.pedido-prioridade { font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 2px 8px; border-radius: 10px; }
.pedido-prioridade.alta { background: #fee2e2; color: var(--red); }
.pedido-prioridade.media { background: #fef3c7; color: var(--yellow); }
.pedido-prioridade.baixa { background: #dbeafe; color: var(--blue); }
.pedido-desc { font-size: 14px; color: var(--mut); margin: 0 0 12px; }
.pedido-footer { display: flex; gap: 16px; font-size: 13px; color: var(--mut); align-items: center; }

/* CHAT */
.chat-card { display: flex; flex-direction: column; height: 500px; }
.chat-mensagens { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 12px; }
.chat-msg { display: flex; }
.chat-msg.own { justify-content: flex-end; }
.chat-bubble { max-width: 70%; background: var(--bg); border-radius: 12px; padding: 10px 14px; }
.chat-msg.own .chat-bubble { background: var(--orange); color: white; }
.chat-bubble strong { font-size: 12px; display: block; margin-bottom: 4px; }
.chat-bubble p { margin: 0; font-size: 14px; }
.chat-hora { font-size: 11px; opacity: 0.7; display: block; margin-top: 4px; text-align: right; }
.chat-input { display: flex; gap: 10px; padding: 12px; border-top: 1px solid var(--border); }
.chat-input input { flex: 1; padding: 10px; border: 1px solid var(--border); border-radius: 8px; }

/* CALENDÁRIO */
.calendario-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
.cal-dia { aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; background: var(--bg); cursor: pointer; position: relative; }
.cal-dia.hoje { background: var(--orange); color: white; }
.cal-dia.tem { border: 2px solid var(--green); }
.cal-num { font-size: 16px; font-weight: 500; }
.cal-prod { font-size: 11px; font-weight: bold; color: var(--green); }

/* DISPOSITIVOS */
.dispositivos-lista { display: flex; flex-direction: column; gap: 12px; }
.disp-item { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 10px; background: var(--bg); }
.disp-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.disp-info strong { font-size: 15px; }
.disp-info span { font-size: 13px; color: var(--mut); }
.disp-status { font-size: 12px; font-weight: bold; padding: 4px 10px; border-radius: 12px; background: var(--border); }
.disp-status.online { background: #dcfce7; color: var(--green); }

.solic-item { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 10px; background: #fef3c7; margin-bottom: 10px; }
.solic-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }

/* LOGS */
.logs-lista { display: flex; flex-direction: column; gap: 6px; max-height: 400px; overflow-y: auto; }
.log-item { display: flex; gap: 12px; padding: 10px; border-radius: 8px; background: var(--bg); font-size: 13px; align-items: center; }
.log-item.error { background: #fee2e2; }
.log-tipo { font-weight: bold; font-size: 11px; text-transform: uppercase; padding: 2px 8px; border-radius: 8px; background: var(--border); flex-shrink: 0; }
.log-item.error .log-tipo { background: var(--red); color: white; }
.log-desc { flex: 1; }
.log-user { font-size: 12px; color: var(--mut); }
.log-hora { font-size: 12px; color: var(--mut); flex-shrink: 0; }

/* FANUC */
.fanuc-upload { border: 2px dashed var(--border); border-radius: 12px; padding: 40px; text-align: center; margin-bottom: 20px; }
.file-input { display: none; }
.programas-lista { display: flex; flex-direction: column; gap: 8px; }
.prog-item { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 8px; background: var(--bg); }
.prog-nome { font-weight: bold; font-family: monospace; }
.prog-linhas { flex: 1; font-size: 13px; color: var(--mut); }
.codigo-tp { background: #1a1a2e; color: #a5f3fc; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 13px; overflow-x: auto; white-space: pre; }

/* CONFIG */
.config-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin-bottom: 20px; }
.config-item label { display: block; font-size: 13px; margin-bottom: 6px; color: var(--mut); }
.config-item input { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; }

/* RELATÓRIOS */
.relatorios-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.btn-relatorio { padding: 24px; border-radius: 12px; border: 2px solid var(--border); background: var(--card); cursor: pointer; font-size: 16px; font-weight: bold; transition: all 0.2s; }
.btn-relatorio:hover { border-color: var(--orange); background: var(--bg); }

/* DADOS */
.dados-acoes { display: flex; gap: 12px; flex-wrap: wrap; }

/* RESPONSIVE */
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar-open .sidebar { transform: translateX(0); }
  .main { margin-left: 0; }
  .btn-menu { display: block; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .dashboard-grid { grid-template-columns: 1fr; }
  .content { padding: 12px; }
  .table { display: block; }
  .table thead { display: none; }
  .table tbody { display: block; }
  .table tr { display: block; background: var(--card); border-radius: 12px; margin-bottom: 12px; padding: 14px; border: 1px solid var(--border); box-shadow: 0 2px 8px var(--shadow); }
  .table td { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
  .table td:last-child { border-bottom: none; }
  .table td::before { content: attr(data-label); font-weight: bold; color: var(--mut); font-size: 12px; text-transform: uppercase; }
  .table-avatar, .table-avatar-placeholder { width: 48px; height: 48px; }
  .stats-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stat-value { font-size: 24px; }
  .card { padding: 14px; margin-bottom: 12px; }
  .card h3 { font-size: 15px; }
  .btn-icon { padding: 8px; font-size: 18px; }
  .btn-sm { padding: 8px 14px; font-size: 13px; }
  .chat-bubble { max-width: 85%; }
  .cal-num { font-size: 14px; }
  .disp-item { flex-wrap: wrap; }
  .pedido-footer { flex-wrap: wrap; gap: 8px; }
}

/* CHART COM LABELS */
.chart-with-labels { display: flex; align-items: flex-end; gap: 6px; height: 140px; padding-bottom: 20px; position: relative; }
.bar-wrapper { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
.bar-wrapper .bar { width: 100%; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; transition: height 0.3s; }
.bar-wrapper .bar:hover { opacity: 1; }
.bar-label { font-size: 10px; color: var(--mut); margin-top: 4px; position: absolute; bottom: 0; }

/* ALERTAS */
.alertas-lista { display: flex; flex-direction: column; gap: 10px; }
.alerta-item { display: flex; gap: 12px; padding: 12px; border-radius: 8px; background: var(--bg); border-left: 3px solid var(--orange); }
.alerta-item.pedido { border-left-color: var(--red); }
.alerta-item.parada { border-left-color: var(--yellow); }
.alerta-icon { flex-shrink: 0; margin-top: 2px; }
.alerta-item.pedido .alerta-icon { color: var(--red); }
.alerta-item.parada .alerta-icon { color: var(--yellow); }
.alerta-content { flex: 1; }
.alerta-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.alerta-content p { font-size: 12px; color: var(--mut); margin: 0 0 4px; }
.alerta-hora { font-size: 11px; color: var(--mut); }

/* TAREFAS */
.tarefas-lista { display: flex; flex-direction: column; gap: 10px; }
.tarefa-item { display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 8px; background: var(--bg); }
.tarefa-icon { flex-shrink: 0; color: var(--blue); }
.tarefa-content { flex: 1; }
.tarefa-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.tarefa-content p { font-size: 12px; color: var(--mut); margin: 0; }
.btn-acao { padding: 6px 12px; border-radius: 6px; border: none; background: var(--orange); color: white; font-size: 12px; cursor: pointer; }
.btn-acao:hover { opacity: 0.9; }

/* DASHBOARD GRID 2 COLUNAS */
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
@media (max-width: 768px) {
  .dashboard-grid { grid-template-columns: 1fr; }
}


.filtro-periodo { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
.filtro-periodo button { padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); color: var(--txt); cursor: pointer; font-size: 13px; }
.filtro-periodo button.active { background: var(--orange); color: white; border-color: var(--orange); }
.filtro-periodo .btn-export { margin-left: auto; background: var(--green); color: white; border-color: var(--green); }
.reg-robo { font-size: 12px; color: var(--mut); }
.stat-value.blue { color: var(--blue); }


/* DRAWER USUÁRIO */
.drawer-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; justify-content: flex-end; }
.drawer { width: 400px; max-width: 90vw; height: 100%; background: var(--card); overflow-y: auto; animation: slideIn 0.3s; }
@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
.drawer-header { display: flex; align-items: center; gap: 16px; padding: 20px; border-bottom: 1px solid var(--border); }
.drawer-avatar-placeholder { width: 56px; height: 56px; border-radius: 50%; background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 600; }
.drawer-info { flex: 1; }
.drawer-info h3 { margin: 0; font-size: 18px; }
.drawer-info p { margin: 4px 0 0; font-size: 13px; color: var(--mut); }
.drawer-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--mut); padding: 0; width: 32px; height: 32px; }
.drawer-body { padding: 20px; }
.drawer-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
.dstat { text-align: center; padding: 12px; background: var(--bg); border-radius: 8px; }
.dstat-val { display: block; font-size: 24px; font-weight: 700; }
.dstat-val.green { color: var(--green); }
.dstat-val.red { color: var(--red); }
.dstat-val.yellow { color: var(--yellow); }
.dstat-label { font-size: 11px; color: var(--mut); }
.drawer-body h4 { margin: 0 0 12px; font-size: 14px; }
.drawer-regs { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.drawer-empty { text-align: center; color: var(--mut); padding: 20px; font-size: 13px; }
.drawer-reg { display: flex; justify-content: space-between; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; }
.drawer-reg.boa { border-left: 3px solid var(--green); }
.drawer-reg.defeito { border-left: 3px solid var(--red); }
.drawer-reg.retrabalho { border-left: 3px solid var(--yellow); }
.drawer-reg.parada { border-left: 3px solid var(--mut); }
.drawer-actions { display: flex; gap: 12px; }
.btn-secondary { padding: 10px 20px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); color: var(--txt); cursor: pointer; }
.row-clickable { cursor: pointer; }
.row-clickable:hover { background: var(--bg); }
.header-actions { display: flex; gap: 12px; align-items: center; }
.input-busca { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 13px; width: 200px; }


/* CALENDÁRIO */
.calendario-layout { display: grid; grid-template-columns: 1fr 350px; gap: 16px; }
@media (max-width: 900px) { .calendario-layout { grid-template-columns: 1fr; } }
.calendario-card { padding: 20px; }
.cal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.cal-header h3 { margin: 0; font-size: 18px; }
.cal-nav { width: 36px; height: 36px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); cursor: pointer; font-size: 16px; }
.cal-nav:hover { background: var(--orange); color: white; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.cal-dia-semana { text-align: center; font-size: 11px; color: var(--mut); padding: 8px 0; font-weight: 600; text-transform: uppercase; }
.cal-dia { aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; cursor: pointer; position: relative; transition: all 0.2s; font-size: 13px; }
.cal-dia.vazio { cursor: default; background: transparent; }
.cal-dia.nenhuma { background: var(--bg); color: var(--mut); }
.cal-dia.baixa { background: #dcfce7; color: #166534; }
.cal-dia.media { background: #86efac; color: #14532d; }
.cal-dia.alta { background: #16a34a; color: white; }
.cal-dia:hover:not(.vazio) { transform: scale(1.05); box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
.cal-dia.hoje { border: 2px solid var(--orange); }
.cal-dia.selecionado { border: 2px solid var(--blue); }
.cal-num { font-weight: 600; }
.cal-badge { position: absolute; bottom: 4px; font-size: 10px; background: rgba(0,0,0,0.2); padding: 1px 5px; border-radius: 8px; }
.cal-legenda { display: flex; gap: 16px; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border); }
.leg-item { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--mut); }
.leg-cor { width: 14px; height: 14px; border-radius: 4px; }
.leg-cor.nenhuma { background: var(--bg); border: 1px solid var(--border); }
.leg-cor.baixa { background: #dcfce7; }
.leg-cor.media { background: #86efac; }
.leg-cor.alta { background: #16a34a; }
.detalhe-card { padding: 16px; max-height: 500px; overflow-y: auto; }
.detalhe-card.vazio { display: flex; align-items: center; justify-content: center; }
.detalhe-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.detalhe-header h3 { margin: 0; font-size: 16px; }
.btn-close-sm { width: 28px; height: 28px; border-radius: 6px; border: none; background: var(--bg); color: var(--mut); cursor: pointer; font-size: 16px; }
.detalhe-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
.detalhe-regs { display: flex; flex-direction: column; gap: 6px; }


/* ===== BOTTOM TAB BAR (mobile) ===== */
.bottom-bar { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: var(--card); border-top: 1px solid var(--border); z-index: 90; padding: 4px 0 max(4px, env(safe-area-inset-bottom)); box-shadow: 0 -2px 12px rgba(0,0,0,0.08); }
.bottom-tab { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 4px; border: none; background: none; color: var(--mut); cursor: pointer; font-size: 10px; position: relative; transition: color 0.2s; }
.bottom-tab.active { color: var(--orange); }
.bottom-tab.active::before { content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 24px; height: 3px; background: var(--orange); border-radius: 0 0 4px 4px; }
.bottom-label { font-size: 10px; font-weight: 500; }
.bottom-badge { position: absolute; top: 2px; right: calc(50% - 18px); min-width: 16px; height: 16px; padding: 0 4px; background: var(--red); color: white; border-radius: 8px; font-size: 9px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

/* ===== FAB ===== */
.fab { display: none; position: fixed; bottom: 80px; right: 16px; width: 56px; height: 56px; border-radius: 50%; background: var(--orange); color: white; border: none; cursor: pointer; z-index: 95; box-shadow: 0 4px 16px rgba(0,0,0,0.2); align-items: center; justify-content: center; transition: transform 0.2s, box-shadow 0.2s; }
.fab:hover { transform: scale(1.05); box-shadow: 0 6px 20px rgba(0,0,0,0.25); }
.fab.open { transform: rotate(45deg); }
.fab-menu { display: none; position: fixed; bottom: 148px; right: 16px; z-index: 95; flex-direction: column; gap: 8px; }
.fab-item { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: var(--card); border: 1px solid var(--border); border-radius: 24px; color: var(--txt); cursor: pointer; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); white-space: nowrap; }
.fab-item:hover { background: var(--orange); color: white; border-color: var(--orange); }

/* ===== SHEET "MAIS" ===== */
.sheet-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 150; display: flex; align-items: flex-end; animation: fadeIn 0.2s; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.sheet { width: 100%; max-height: 70vh; background: var(--card); border-radius: 20px 20px 0 0; padding: 8px 20px 20px; overflow-y: auto; animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
.sheet-handle { width: 36px; height: 4px; background: var(--border); border-radius: 2px; margin: 8px auto 16px; }
.sheet-title { margin: 0 0 16px; font-size: 16px; text-align: center; }
.sheet-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.sheet-item { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; color: var(--txt); cursor: pointer; font-size: 12px; position: relative; }
.sheet-item.active { background: var(--orange); color: white; border-color: var(--orange); }
.sheet-badge { position: absolute; top: 4px; right: 4px; min-width: 18px; height: 18px; padding: 0 5px; background: var(--red); color: white; border-radius: 9px; font-size: 10px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar.open { transform: translateX(0); }
  .main { margin-left: 0 !important; padding-bottom: 80px; }
  .bottom-bar { display: flex; }
  .fab { display: flex; }
  .fab-menu { display: flex; }
  .content { padding: 12px; }
}
@media (min-width: 769px) {
  .sidebar { transform: translateX(0); }
  .bottom-bar { display: none; }
  .fab { display: none; }
  .fab-menu { display: none; }
}


/* ALERTAS INTELIGENTES */
.alertas-card { border-left: 4px solid var(--orange); }
.alertas-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.alertas-header h3 { margin: 0; font-size: 15px; }
.alertas-count { background: var(--red); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.alerta-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 8px; margin-bottom: 8px; cursor: pointer; transition: background 0.2s; }
.alerta-item:hover { background: var(--bg); }
.alerta-item.critico { background: #fef2f2; border-left: 3px solid var(--red); }
.alerta-item.aviso { background: #fffbeb; border-left: 3px solid var(--yellow); }
.alerta-icon { flex-shrink: 0; margin-top: 2px; }
.alerta-item.critico .alerta-icon { color: var(--red); }
.alerta-item.aviso .alerta-icon { color: var(--yellow); }
.alerta-content { flex: 1; }
.alerta-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.alerta-content p { font-size: 12px; color: var(--mut); margin: 0; }
.alerta-nivel { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.alerta-item.critico .alerta-nivel { background: var(--red); color: white; }
.alerta-item.aviso .alerta-nivel { background: var(--yellow); color: white; }


/* CHAT MELHORADO */
.chat-layout { display: grid; grid-template-columns: 300px 1fr; gap: 0; height: calc(100vh - 140px); }
.chat-sidebar { border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.chat-sidebar.hidden { display: none; }
.chat-sidebar-header { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid var(--border); }
.chat-sidebar-header h3 { margin: 0; font-size: 16px; }
.chat-badge { background: var(--red); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.chat-conversas { flex: 1; overflow-y: auto; }
.chat-conversa { display: flex; align-items: center; gap: 12px; padding: 12px 16px; cursor: pointer; border-bottom: 1px solid var(--border); transition: background 0.2s; }
.chat-conversa:hover { background: var(--bg); }
.chat-conversa.active { background: var(--bg); border-left: 3px solid var(--orange); }
.conversa-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 600; flex-shrink: 0; }
.conversa-info { flex: 1; min-width: 0; }
.conversa-info strong { display: block; font-size: 14px; margin-bottom: 2px; }
.conversa-preview { font-size: 12px; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.conversa-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.conversa-hora { font-size: 11px; color: var(--mut); }
.conversa-badge { background: var(--green); color: white; font-size: 10px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

.chat-main { display: flex; flex-direction: column; overflow: hidden; }
.chat-main.active { display: flex; }
.chat-header { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border); }
.chat-voltar { display: none; background: none; border: none; cursor: pointer; color: var(--txt); padding: 4px; }
.chat-header-info h3 { margin: 0; font-size: 15px; }
.chat-digitando { font-size: 12px; color: var(--green); }

.chat-mensagens { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 8px; }
.chat-data-sep { text-align: center; margin: 12px 0; }
.chat-data-sep span { background: var(--bg); color: var(--mut); font-size: 11px; padding: 4px 12px; border-radius: 12px; }
.chat-msg { display: flex; gap: 8px; align-items: flex-end; }
.chat-msg.own { flex-direction: row-reverse; }
.chat-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--blue); color: white; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.chat-bubble { max-width: 70%; padding: 10px 14px; border-radius: 16px; background: var(--bg); position: relative; }
.chat-msg.own .chat-bubble { background: #dcf8c6; color: #1a1a1a; }
.chat-bubble-header strong { font-size: 12px; color: var(--orange); display: block; margin-bottom: 4px; }
.chat-bubble p { margin: 0; font-size: 14px; line-height: 1.4; word-break: break-word; }
.chat-img { max-width: 200px; border-radius: 8px; margin-top: 6px; cursor: pointer; }
.chat-bubble-footer { display: flex; align-items: center; gap: 4px; justify-content: flex-end; margin-top: 4px; }
.chat-hora { font-size: 11px; color: var(--mut); }
.chat-status { font-size: 11px; color: var(--mut); }
.chat-status.lido { color: var(--blue); }
.chat-bubble.typing { display: flex; gap: 4px; padding: 16px 20px; }
.typing-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--mut); animation: typing 1.4s infinite; }
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typing { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }

.chat-input-area { display: flex; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--border); background: var(--card); }
.chat-input { flex: 1; padding: 12px 16px; border-radius: 24px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; outline: none; }
.chat-input:focus { border-color: var(--orange); }
.chat-btn-icon { width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--bg); color: var(--mut); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.chat-btn-icon:hover { background: var(--border); }
.chat-btn-send { width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--orange); color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.chat-btn-send:disabled { opacity: 0.5; cursor: not-allowed; }

.modal-foto { position: fixed; inset: 0; background: rgba(0,0,0,0.9); z-index: 300; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.modal-foto-img { max-width: 90vw; max-height: 90vh; border-radius: 8px; }
.modal-foto-close { position: absolute; top: 20px; right: 20px; width: 40px; height: 40px; border-radius: 50%; border: none; background: rgba(255,255,255,0.2); color: white; font-size: 24px; cursor: pointer; }

/* RESPONSIVE CHAT */
@media (max-width: 768px) {
  .chat-layout { grid-template-columns: 1fr; height: calc(100vh - 180px); }
  .chat-sidebar { display: flex; }
  .chat-sidebar.hidden { display: none; }
  .chat-main { display: none; }
  .chat-main.active { display: flex; }
  .chat-voltar { display: block; }
  .chat-bubble { max-width: 85%; }
}


/* RELATÓRIOS */
.relatorio-grafico { padding: 20px 0; }
.relatorio-barras { display: flex; align-items: flex-end; gap: 8px; height: 200px; padding-bottom: 24px; position: relative; }
.relatorio-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; position: relative; }
.relatorio-bar { width: 100%; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; transition: height 0.3s; position: relative; min-height: 4px; }
.relatorio-bar:hover { opacity: 1; }
.relatorio-bar-val { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 11px; font-weight: 600; color: var(--txt); }
.relatorio-bar-dia { position: absolute; bottom: -20px; font-size: 10px; color: var(--mut); }
.relatorio-tabela { display: flex; flex-direction: column; gap: 4px; }
.relatorio-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; gap: 8px; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; align-items: center; }
.relatorio-row.relatorio-header { background: var(--border); font-weight: 600; font-size: 12px; text-transform: uppercase; }
.relatorio-row .green { color: var(--green); font-weight: 600; }
.relatorio-row .red { color: var(--red); font-weight: 600; }


/* CONFIG ALERTAS */
.config-alertas { margin-top: 20px; }
.config-toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--border); }
.config-toggle-info strong { font-size: 14px; display: block; margin-bottom: 4px; }
.config-toggle-info p { font-size: 12px; color: var(--mut); margin: 0; }
.toggle { position: relative; width: 48px; height: 26px; flex-shrink: 0; }
.toggle input { opacity: 0; width: 0; height: 0; }
.toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border); border-radius: 26px; transition: 0.3s; }
.toggle-slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; }
.toggle input:checked + .toggle-slider { background: var(--orange); }
.toggle input:checked + .toggle-slider:before { transform: translateX(22px); }
.config-slider-row { padding: 16px 0; border-bottom: 1px solid var(--border); }
.config-slider-info strong { font-size: 14px; display: block; margin-bottom: 4px; }
.config-slider-info p { font-size: 12px; color: var(--mut); margin: 0 0 12px; }
.config-slider-control { display: flex; align-items: center; gap: 12px; }
.config-slider-control input[type="range"] { flex: 1; height: 6px; border-radius: 3px; background: var(--border); outline: none; -webkit-appearance: none; }
.config-slider-control input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: var(--orange); cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,0.2); }
.slider-value { font-size: 14px; font-weight: 600; color: var(--orange); min-width: 48px; text-align: right; }


/* DRAWER DISPOSITIVO */
.drawer-dispositivo { margin: 16px 0; padding: 12px; background: var(--bg); border-radius: 8px; }
.drawer-dispositivo h4 { margin: 0 0 10px; font-size: 13px; color: var(--mut); text-transform: uppercase; }
.disp-status { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.disp-status.autorizado { color: var(--green); }
.disp-status.sem_dispositivo { color: var(--mut); }
.disp-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: pulse 2s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.disp-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid var(--border); font-size: 12px; }
.disp-row:last-child { border-bottom: none; }
.disp-row span { color: var(--mut); }
.disp-row code { background: var(--card); padding: 2px 6px; border-radius: 4px; font-size: 11px; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }


/* WIZARD */
.wizard-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s; }
.wizard { width: 100%; max-width: 480px; background: var(--card); border-radius: 20px; overflow: hidden; animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1); max-height: 90vh; display: flex; flex-direction: column; }
.wizard-header { padding: 20px 20px 0; }
.wizard-header h3 { margin: 0 0 16px; font-size: 18px; text-align: center; }
.wizard-progress { display: flex; align-items: center; justify-content: center; gap: 0; margin-bottom: 20px; }
.wizard-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--border); transition: all 0.3s; }
.wizard-dot.active { background: var(--orange); }
.wizard-dot.done { background: var(--green); }
.wizard-line { width: 40px; height: 2px; background: var(--border); transition: all 0.3s; }
.wizard-line.done { background: var(--green); }
.wizard-body { flex: 1; overflow-y: auto; padding: 0 20px; }
.wizard-step { padding: 10px 0; }
.wizard-step h4 { margin: 0 0 16px; font-size: 15px; color: var(--mut); text-transform: uppercase; letter-spacing: 0.5px; }
.wizard-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.wizard-opt { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 12px; border-radius: 12px; border: 2px solid var(--border); background: var(--bg); color: var(--txt); cursor: pointer; font-size: 13px; font-weight: 600; transition: all 0.2s; }
.wizard-opt:hover { border-color: var(--orange); }
.wizard-opt.selected { border-color: var(--orange); background: var(--orange); color: white; }
.wizard-opt.boa.selected { background: var(--green); border-color: var(--green); }
.wizard-opt.defeito.selected { background: var(--red); border-color: var(--red); }
.wizard-opt.retrabalho.selected { background: var(--yellow); border-color: var(--yellow); }
.wizard-opt.parada.selected { background: var(--mut); border-color: var(--mut); }
.wizard-opt.alta.selected { background: var(--red); border-color: var(--red); }
.wizard-opt.media.selected { background: var(--yellow); border-color: var(--yellow); }
.wizard-opt.baixa.selected { background: var(--green); border-color: var(--green); }
.wizard-field { margin-bottom: 14px; }
.wizard-field label { display: block; font-size: 12px; color: var(--mut); margin-bottom: 6px; font-weight: 500; }
.wizard-field input, .wizard-field select, .wizard-field textarea { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; outline: none; }
.wizard-field input:focus, .wizard-field select:focus, .wizard-field textarea:focus { border-color: var(--orange); }
.wizard-ou { text-align: center; font-size: 12px; color: var(--mut); margin: 8px 0; }
.wizard-resumo { padding: 12px; background: var(--bg); border-radius: 8px; margin-top: 12px; }
.wizard-resumo p { margin: 0; font-size: 13px; color: var(--mut); }
.wizard-footer { display: flex; gap: 12px; padding: 16px 20px 20px; }
.wizard-footer button { flex: 1; padding: 14px; border-radius: 12px; border: none; font-size: 15px; font-weight: 600; cursor: pointer; }


/* HEADER FANUC */
.header-brand { display: flex; align-items: center; gap: 10px; flex: 1; }
.fanuc-arm { animation: armIdle 3s ease-in-out infinite; }
@keyframes armIdle { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-2deg); } }
.arm-segment { animation: armMove 2s ease-in-out infinite; transform-origin: 50px 60px; }
@keyframes armMove { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-4deg); } }
.arm-wrist { animation: wristMove 2s ease-in-out infinite; transform-origin: 38px 32px; }
@keyframes wristMove { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
.weld-spark .spark { animation: sparkFly 1.2s ease-out infinite; opacity: 0; }
.spark.s1 { animation-delay: 0s; }
.spark.s2 { animation-delay: 0.15s; }
.spark.s3 { animation-delay: 0.3s; }
.spark.s4 { animation-delay: 0.45s; }
.spark.s5 { animation-delay: 0.6s; }
@keyframes sparkFly { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(-4px, -8px) scale(0.3); } }
.brand-text { display: flex; flex-direction: column; }
.brand-name { margin: 0; font-size: 16px; font-weight: 800; color: var(--orange); letter-spacing: 1.5px; line-height: 1; }
.brand-sub { font-size: 10px; color: var(--mut); margin-top: 2px; }
@media (max-width: 480px) {
  .brand-name { font-size: 14px; }
  .brand-sub { font-size: 9px; }
  .fanuc-arm { width: 36px; height: 36px; }
}


/* ADMINISTRAÇÃO DE DISPOSITIVOS */
.solicitacoes-lista { display: flex; flex-direction: column; gap: 12px; }
.solicitacao-item { display: flex; gap: 16px; padding: 16px; background: var(--bg); border-radius: 12px; border-left: 4px solid var(--orange); }
.sol-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.sol-icon.novo { background: #dbeafe; color: var(--blue); }
.sol-icon.troca { background: #fef3c7; color: var(--yellow); }
.sol-icon.desbloqueio { background: #fee2e2; color: var(--red); }
.sol-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sol-info strong { font-size: 14px; }
.sol-usuario { font-size: 13px; color: var(--orange); font-weight: 600; }
.sol-hardware { font-size: 12px; color: var(--mut); }
.sol-ip { font-size: 11px; color: var(--mut); font-family: monospace; }
.sol-msg { font-size: 12px; font-style: italic; color: var(--txt); padding: 6px; background: var(--card); border-radius: 6px; margin-top: 4px; }
.sol-data { font-size: 11px; color: var(--mut); margin-top: 4px; }
.sol-acoes { display: flex; flex-direction: column; gap: 8px; justify-content: center; }
.btn-success-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--green); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn-danger-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--red); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn-warning-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--yellow); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }

.dispositivos-lista { display: flex; flex-direction: column; gap: 12px; }
.disp-item { display: flex; gap: 16px; padding: 16px; background: var(--bg); border-radius: 12px; align-items: flex-start; }
.disp-item.bloqueado { opacity: 0.7; border-left: 4px solid var(--red); }
.disp-icon { width: 48px; height: 48px; border-radius: 12px; background: var(--card); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--orange); }
.disp-icon.bloqueado { color: var(--red); }
.disp-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.disp-info strong { font-size: 14px; }
.disp-usuario { font-size: 13px; color: var(--orange); font-weight: 600; }
.disp-detail { font-size: 11px; color: var(--mut); font-family: monospace; }
.disp-motivo { font-size: 12px; color: var(--red); font-style: italic; }
.disp-acoes { display: flex; gap: 8px; align-items: center; }
.empty-state { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }

/* MODAIS */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; }
.modal { width: 100%; max-width: 400px; background: var(--card); border-radius: 16px; padding: 24px; }
.modal h3 { margin: 0 0 12px; font-size: 18px; }
.modal p { margin: 0 0 12px; color: var(--mut); font-size: 14px; }
.modal textarea { width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; resize: vertical; }
.modal-acoes { display: flex; gap: 12px; margin-top: 16px; }
.modal-acoes button { flex: 1; padding: 12px; border-radius: 8px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-danger { background: var(--red); color: white; }


/* LOGS DE ATIVIDADE */
.logs-card { border-left: 4px solid var(--blue); }
.logs-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.logs-card .card-header h3 { margin: 0; font-size: 15px; }
.btn-refresh-sm { width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--mut); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.btn-refresh-sm:hover { background: var(--orange); color: white; border-color: var(--orange); }
.logs-lista { display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto; }
.logs-empty { text-align: center; color: var(--mut); padding: 20px; font-size: 13px; }
.log-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; background: var(--bg); border-radius: 8px; font-size: 13px; }
.log-icone { font-size: 16px; flex-shrink: 0; }
.log-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.log-info strong { font-size: 13px; }
.log-acao { font-size: 12px; color: var(--txt); }
.log-detalhe { font-size: 11px; color: var(--mut); font-style: italic; }
.log-hora { font-size: 11px; color: var(--mut); flex-shrink: 0; }
.log-item.login { border-left: 3px solid var(--green); }
.log-item.logout { border-left: 3px solid var(--mut); }
.log-item.registrar_producao { border-left: 3px solid var(--orange); }
.log-item.exportar_csv { border-left: 3px solid var(--blue); }
.log-item.registrar_parada { border-left: 3px solid var(--yellow); }


/* FORMULÁRIO MODAL */
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; color: var(--mut); margin-bottom: 6px; font-weight: 500; }
.form-group input, .form-group select { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; }
.form-group input:focus, .form-group select:focus { border-color: var(--orange); outline: none; }


/* CONTROLE DE HORAS */
.horas-tabela { display: flex; flex-direction: column; gap: 4px; }
.horas-row { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr 0.8fr 0.8fr; gap: 8px; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; align-items: center; }
.horas-row.horas-header { background: var(--border); font-weight: 600; font-size: 11px; text-transform: uppercase; }
.horas-row.aberto { border-left: 3px solid var(--green); }
.horas-valor { font-weight: 700; color: var(--orange); }
.horas-extra { font-weight: 600; color: var(--red); }
.horas-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }
.turno-atual { display: flex; justify-content: space-between; align-items: center; padding: 16px; background: var(--bg); border-radius: 10px; }
.turno-atual strong { display: block; font-size: 15px; }
.turno-atual span { font-size: 13px; color: var(--mut); }
.btn-full { width: 100%; padding: 16px; font-size: 16px; }


/* SETUP INTELIGENTE */
.setup-total-tempo { display: flex; justify-content: space-between; align-items: center; padding: 16px; background: var(--bg); border-radius: 10px; font-size: 14px; }
.setup-total-tempo strong { font-size: 18px; color: var(--orange); }
.setup-hint { text-align: center; color: var(--mut); font-size: 12px; margin-top: 8px; }
.setups-lista { display: flex; flex-direction: column; gap: 16px; }
.setup-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }
.setup-card { background: var(--bg); border-radius: 12px; padding: 16px; border-left: 4px solid var(--border); }
.setup-card.valeu { border-left-color: var(--green); }
.setup-card.neutro { border-left-color: var(--yellow); }
.setup-card.nao_valeu { border-left-color: var(--red); }
.setup-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.setup-info { display: flex; flex-direction: column; gap: 4px; }
.setup-info strong { font-size: 14px; }
.setup-info span { font-size: 12px; color: var(--mut); }
.setup-duracao { font-size: 20px; font-weight: 700; color: var(--orange); }
.setup-analise { margin-top: 12px; }
.setup-comparacao { display: grid; grid-template-columns: 1fr auto 1fr; gap: 16px; align-items: center; margin-bottom: 12px; }
.setup-lado { text-align: center; padding: 12px; background: var(--card); border-radius: 10px; }
.setup-lado.antes { border: 2px solid var(--red); }
.setup-lado.depois { border: 2px solid var(--green); }
.setup-lado-label { display: block; font-size: 10px; color: var(--mut); text-transform: uppercase; margin-bottom: 4px; }
.setup-lado-valor { display: block; font-size: 28px; font-weight: 700; }
.setup-lado.antes .setup-lado-valor { color: var(--red); }
.setup-lado.depois .setup-lado-valor { color: var(--green); }
.setup-lado-detail { display: block; font-size: 11px; color: var(--mut); margin-top: 4px; }
.setup-seta { text-align: center; font-size: 16px; font-weight: 700; }
.setup-veredito { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 8px; margin-bottom: 12px; }
.setup-veredito.green { background: #dcfce7; color: #166534; }
.setup-veredito.yellow { background: #fef9c3; color: #854d0e; }
.setup-veredito.red { background: #fee2e2; color: #991b1b; }
.setup-veredito-icone { font-size: 20px; flex-shrink: 0; }
.setup-veredito-texto { font-size: 13px; font-weight: 600; line-height: 1.4; }
.setup-detalhes { display: flex; gap: 16px; flex-wrap: wrap; }
.setup-detalhe { font-size: 12px; color: var(--mut); }


/* LOGS SEPARADOS */
.logs-trabalho-card { border-left: 4px solid var(--green); }
.logs-sistema-card { border-left: 4px solid var(--mut); opacity: 0.9; }
.logs-count { background: var(--mut); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; }
.log-item.trabalho { border-left: 3px solid var(--green); }
.log-item.sistema { border-left: 3px solid var(--mut); }
.log-item.trabalho.peca_boa { border-left-color: var(--green); }
.log-item.trabalho.peca_defeito { border-left-color: var(--red); }
.log-item.trabalho.peca_retrabalho { border-left-color: var(--yellow); }
.log-item.trabalho.almoco, .log-item.trabalho.pausa { border-left-color: var(--blue); }
.log-item.trabalho.setup_inicio, .log-item.trabalho.setup_fim { border-left-color: var(--orange); }
.log-header { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.log-device { font-size: 10px; color: var(--mut); background: var(--bg); padding: 2px 6px; border-radius: 4px; }
.log-meta { font-size: 10px; color: var(--mut); margin-top: 4px; }


/* MAPA EM TEMPO REAL */
.mapa-tempo-real { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
@media (max-width: 600px) { .mapa-tempo-real { grid-template-columns: 1fr; } }
.mapa-mesa-card { background: var(--card); border-radius: 14px; padding: 14px; border: 2px solid var(--border); display: flex; align-items: center; gap: 12px; }
.mapa-mesa-card.soldando { border-color: var(--green); background: rgba(34, 197, 94, 0.05); }
.mapa-mesa-card.produzindo { border-color: var(--green); }
.mapa-mesa-card.ajustando { border-color: var(--orange); background: rgba(255, 107, 53, 0.05); }
.mapa-mesa-card.pausa { border-color: var(--mut); }
.mapa-mesa-card.lanche { border-color: var(--blue); background: rgba(74, 158, 255, 0.05); }
.mapa-mesa-card.offline { border-color: var(--border); opacity: 0.6; }
.mapa-mesa-icon { flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.mapa-emoji-lg { font-size: 36px; }
.mapa-mesa-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.mapa-mesa-info strong { font-size: 14px; }
.mapa-mesa-status { font-size: 12px; font-weight: 600; }
.mapa-mesa-card.soldando .mapa-mesa-status { color: var(--green); }
.mapa-mesa-card.ajustando .mapa-mesa-status { color: var(--orange); }
.mapa-mesa-card.lanche .mapa-mesa-status { color: var(--blue); }
.mapa-mesa-user, .mapa-mesa-peca { font-size: 11px; color: var(--mut); }
.mapa-mesa-tempo { font-size: 10px; color: var(--mut); flex-shrink: 0; }
.mapa-robos-lista { display: flex; flex-direction: column; gap: 8px; }
.mapa-robo-row { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 10px; background: var(--bg); }
.mapa-robo-row.soldando { border-left: 3px solid var(--green); }
.mapa-robo-row.ajustando { border-left: 3px solid var(--orange); }
.mapa-robo-row.pausa, .mapa-robo-row.lanche { border-left: 3px solid var(--blue); }
.mapa-robo-row.offline { border-left: 3px solid var(--border); opacity: 0.6; }
.mapa-robo-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.mapa-robo-info strong { font-size: 13px; }
.mapa-robo-info span { font-size: 11px; color: var(--mut); }
.mapa-robo-status { font-size: 12px; font-weight: 600; }


/* CHAT STATUS (estilo WhatsApp) */
.chat-status {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  margin-left: 4px;
}

.chat-status .status-icon {
  letter-spacing: -2px;
}

.chat-status.enviado {
  color: #8696a0; /* Cinza WhatsApp */
}

.chat-status.entregue {
  color: #8696a0; /* Cinza WhatsApp */
}

.chat-status.lido {
  color: #53bdeb; /* Azul WhatsApp */
}

.chat-status .status-tempo {
  font-size: 9px;
  margin-left: 4px;
  opacity: 0.7;
}

/* Animação quando muda de status */
.chat-status {
  transition: color 0.3s ease;
}

/* Bolha de mensagem própria (verde WhatsApp) */
.chat-msg.own .chat-bubble {
  background: #d9fdd3 !important; /* Verde claro WhatsApp */
  color: #111b21;
}

.chat-msg:not(.own) .chat-bubble {
  background: #ffffff;
  color: #111b21;
}

/* Dark mode */
body.dark-mode .chat-msg.own .chat-bubble {
  background: #005c4b !important;
  color: #e9edef;
}

body.dark-mode .chat-msg:not(.own) .chat-bubble {
  background: #202c33;
  color: #e9edef;
}

body.dark-mode .chat-status.enviado,
body.dark-mode .chat-status.entregue {
  color: #8696a0;
}

body.dark-mode .chat-status.lido {
  color: #53bdeb;
}


/* ===== DASHBOARD DETALHADO POR PEÇA ===== */
.dashboard-pecas-card { margin-bottom: 16px; }
.dashboard-pecas-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.pecas-count { font-size: 12px; color: var(--mut); background: var(--bg); padding: 4px 12px; border-radius: 12px; }

/* Resumo geral */
.resumo-geral { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 16px; }
.resumo-item { text-align: center; padding: 12px; background: var(--bg); border-radius: 10px; }
.resumo-num { display: block; font-size: 22px; font-weight: 700; }
.resumo-label { font-size: 11px; color: var(--mut); }
.resumo-item.boas .resumo-num { color: var(--green); }
.resumo-item.defeitos .resumo-num { color: var(--red); }
.resumo-item.retrabalhos .resumo-num { color: var(--yellow); }
.resumo-item.qualidade.boa .resumo-num { color: var(--green); }
.resumo-item.qualidade.media .resumo-num { color: var(--yellow); }
.resumo-item.qualidade.ruim .resumo-num { color: var(--red); }

/* Lista de peças */
.pecas-lista { display: flex; flex-direction: column; gap: 12px; }
.pecas-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }

/* Card de peça */
.peca-card { background: var(--bg); border-radius: 12px; padding: 14px; border-left: 4px solid var(--border); transition: all 0.3s; }
.peca-card:hover { transform: translateX(4px); box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

.peca-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.peca-nome { font-size: 15px; font-weight: 700; color: var(--txt); }
.peca-total { font-size: 12px; color: var(--mut); background: var(--card); padding: 2px 10px; border-radius: 10px; }

.peca-contadores { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
.peca-contador { text-align: center; padding: 8px; background: var(--card); border-radius: 8px; }
.peca-num { display: block; font-size: 18px; font-weight: 700; }
.peca-label { font-size: 10px; color: var(--mut); text-transform: uppercase; }
.peca-contador.boas .peca-num { color: var(--green); }
.peca-contador.defeitos .peca-num { color: var(--red); }
.peca-contador.retrabalhos .peca-num { color: var(--yellow); }
.peca-contador.tempo .peca-num { color: var(--blue); font-size: 14px; }

.peca-operarios { margin-bottom: 10px; }
.peca-operarios-label { font-size: 11px; color: var(--mut); display: block; margin-bottom: 4px; }
.peca-operarios-lista { display: flex; flex-wrap: wrap; gap: 6px; }
.peca-operario-badge { font-size: 11px; padding: 4px 10px; border-radius: 12px; background: var(--card); color: var(--txt); }
.peca-operario-badge.tem-defeito { background: rgba(239, 68, 68, 0.1); border: 1px solid var(--red); }

.peca-qualidade-bar { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
.peca-qualidade-fill { height: 100%; transition: width 0.3s ease; }
.peca-qualidade-fill.boa { background: var(--green); }
.peca-qualidade-fill.media { background: var(--yellow); }
.peca-qualidade-fill.ruim { background: var(--red); }

/* Responsive */
@media (max-width: 480px) {
  .resumo-geral { grid-template-columns: repeat(3, 1fr); }
  .peca-contadores { grid-template-columns: repeat(2, 1fr); }
}

/* Animação quando nova peça aparece */
@keyframes pecaNova {
  0% { opacity: 0; transform: translateY(-10px); }
  100% { opacity: 1; transform: translateY(0); }
}

.peca-card { animation: pecaNova 0.4s ease; }


/* ===== OEE CARD ===== */
.oee-card { margin-bottom: 16px; border-left: 4px solid var(--border); }
.oee-card.excelente { border-left-color: var(--green); }
.oee-card.bom { border-left-color: var(--yellow); }
.oee-card.atencao { border-left-color: var(--red); }

.oee-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.oee-header h3 { margin: 0; font-size: 16px; }
.oee-score { font-size: 32px; font-weight: 800; }
.oee-score.excelente { color: var(--green); }
.oee-score.bom { color: var(--yellow); }
.oee-score.atencao { color: var(--red); }

.oee-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
@media (max-width: 600px) { .oee-grid { grid-template-columns: 1fr; } }

.oee-metrico { padding: 12px; background: var(--bg); border-radius: 10px; }
.oee-metrico-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.oee-metrico-label { font-size: 12px; color: var(--mut); font-weight: 500; }
.oee-metrico-valor { font-size: 24px; font-weight: 700; }
.oee-metrico.boa .oee-metrico-valor { color: var(--green); }
.oee-metrico.media .oee-metrico-valor { color: var(--yellow); }
.oee-metrico.ruim .oee-metrico-valor { color: var(--red); }

.oee-bar { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; margin-bottom: 6px; }
.oee-bar-fill { height: 100%; border-radius: 3px; transition: width 0.3s ease; }
.oee-metrico.boa .oee-bar-fill { background: var(--green); }
.oee-metrico.media .oee-bar-fill { background: var(--yellow); }
.oee-metrico.ruim .oee-bar-fill { background: var(--red); }

.oee-metrico-sub { font-size: 11px; color: var(--mut); }

/* Cycle Time */
.cycle-time-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding-top: 12px; border-top: 1px solid var(--border); }
@media (max-width: 600px) { .cycle-time-row { grid-template-columns: repeat(2, 1fr); } }

.cycle-time-item { text-align: center; }
.cycle-label { display: block; font-size: 11px; color: var(--mut); margin-bottom: 4px; }
.cycle-valor { font-size: 18px; font-weight: 700; }
.cycle-valor.boa { color: var(--green); }
.cycle-valor.media { color: var(--yellow); }
.cycle-valor.ruim { color: var(--red); }
.cycle-valor.melhorando { color: var(--green); }
.cycle-valor.piorando { color: var(--red); }
.cycle-valor.estavel { color: var(--blue); }

.cycle-trend { font-size: 14px; margin-left: 4px; }


/* ===== PARETO DE PERDAS ===== */
.pareto-card { margin-bottom: 16px; border-left: 4px solid var(--yellow); }
.pareto-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.pareto-total { font-size: 12px; color: var(--mut); background: var(--bg); padding: 4px 12px; border-radius: 12px; }

.pareto-lista { display: flex; flex-direction: column; gap: 12px; }

.pareto-item { background: var(--bg); border-radius: 10px; padding: 12px; }
.pareto-item.top-1 { border-left: 4px solid var(--red); }
.pareto-item.top-2 { border-left: 4px solid var(--orange); }
.pareto-item.top-3 { border-left: 4px solid var(--yellow); }

.pareto-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.pareto-rank { font-size: 12px; font-weight: 700; color: var(--mut); }
.pareto-item.top-1 .pareto-rank { color: var(--red); }
.pareto-item.top-2 .pareto-rank { color: var(--orange); }
.pareto-item.top-3 .pareto-rank { color: var(--yellow); }

.pareto-motivo { flex: 1; font-size: 14px; }
.pareto-count { font-size: 16px; font-weight: 700; color: var(--txt); }

.pareto-bar-container { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; margin-bottom: 8px; }
.pareto-bar { height: 100%; border-radius: 4px; transition: width 0.3s ease; }
.pareto-item.top-1 .pareto-bar { background: var(--red); }
.pareto-item.top-2 .pareto-bar { background: var(--orange); }
.pareto-item.top-3 .pareto-bar { background: var(--yellow); }
.pareto-item:not(.top-1):not(.top-2):not(.top-3) .pareto-bar { background: var(--mut); }

.pareto-footer { display: flex; justify-content: space-between; font-size: 12px; color: var(--mut); }
.pareto-tempo { font-weight: 500; }
.pareto-percent { font-weight: 600; }


/* NAV ACTION (Modo Operário) */
.nav-item.nav-action {
  border-left: 3px solid var(--orange);
  background: rgba(255, 107, 53, 0.08);
}

.nav-item.nav-action:hover {
  background: rgba(255, 107, 53, 0.15);
}

.nav-item.nav-action .nav-icon {
  color: var(--orange);
}

</style>
