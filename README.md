# TASUKETE ROBOTS — Sistema de Gestão de Produção (Solda Robotizada FANUC)

Sistema completo para área de solda robotizada da Ferros Planes (Uruá). 
3 robôs FANUC de braço amarelo, 4 mesas de trabalho. 
Controle de produção em tempo real com dashboard, mapa SVG animado da fábrica, 
notificações WhatsApp via Luna, e rastreamento por usuário.

## Decisões de Arquitetura

- **Servidor:** PC do owner (DESKTOP-ETELEUS) com PostgreSQL local. Sem Supabase, sem banco de terceiros.
- **Real-time:** Socket.io (WebSocket) para atualizações <100ms
- **Offline-first:** Tablets guardam no IndexedDB, sincronizam quando online
- **Push notifications:** Firebase Cloud Messaging (grátis)
- **WhatsApp:** Luna envia mensagens quando robô parar (com motivo)
- **Acesso externo:** Cloudflare Tunnel named (grátis, estável) ou port forwarding
- **Frontend:** PWA (HTML+CSS+JS vanilla), tema claro industrial, Lucide icons
- **Custo total:** R$ 0 (máximo grátis)

## Layout da Fábrica

```
┌─────────────────────────────────────────┐
│           FÁBRICA FERROS PLANES          │
│                                         │
│  [MESA 1] ←──→ [ROBÔ A] ←──→ [MESA 2]  │
│  (foto 1)      R-2000iA       (foto 2)  │
│                                         │
│  [MESA 3] ←──→ [ROBÔ B] ←──→ [MESA 4]  │
│  (foto 3)      COMPACT 370    (foto 4)  │
│                                         │
│  Robô A serve mesas 1 e 2               │
│  Robô B serve mesas 3 e 4               │
└─────────────────────────────────────────┘
```

## Mapa SVG (2 níveis)

1. **Mapa geral (visão de cima):** Mostra todas as mesas, robôs, status (produzindo/parado/offline), alertas
2. **Mapa individual por mesa:** Mostra detalhes da mesa específica:
   - Qual peça está sendo produzida
   - Quem está operando (usuário logado)
   - Se está sozinho ou acompanhado
   - Meta do dia / progresso
   - Últimos registros (boas/defeitos)
   - Tempo de parada (se houver)

## Requisitos Funcionais

- [ ] Login por usuário (nome + PIN) com "Bem-vindo, [nome]!"
- [ ] Cada registro vinculado ao usuário (boa/defeito/retrabalho/parada)
- [ ] Dashboard supervisor acessível de fora da fábrica
- [ ] Real-time: robô parar → aparece no servidor na mesma hora
- [ ] WhatsApp: Luna envia msg quando robô parar (com motivo customizado)
- [ ] Motivos de parada customizáveis (ex: "fio da solda enrolou")
- [ ] Mapa SVG animado com status visual
- [ ] Notificações push (Firebase)
- [ ] Offline-first: tablet guarda local, sincroniza depois

## Stack Técnico

- **Backend:** Node.js + Express + Socket.io
- **Banco:** PostgreSQL (local no PC do owner)
- **Frontend:** PWA (HTML+CSS+JS vanilla), IndexedDB, Service Worker
- **Real-time:** Socket.io
- **WhatsApp:** Luna (integração existente)
- **Push:** Firebase Cloud Messaging
- **Deploy:** GitHub Pages (frontend) + PC owner (backend via Cloudflare Tunnel)

## Banco de Dados (Schema)

```sql
usuarios(id, nome, pin, role, ativo)
robos(id, nome, modelo, area, ip_address)
mesas(id, nome, descricao)
pecas(id, nome, foto_url, meta, pontos JSONB)
producao(id, peca_id, robo_id, mesa_id, tipo, foto_url, ponto, comentario, turno, operador_id, timestamp)
metas(id, data, peca_id, quantidade, turno)
paradas(id, robo_id, motivo, inicio, fim, duracao, comentario, operador_id)
motivos_parada(id, nome, icone, ativo) -- customizáveis
ajustes_programa(id, programa_id, ponto_id, tipo_ajuste, valor_anterior, valor_novo, efetivo)
programas(id, peca_id, robo_id, nome_arquivo, versao, conteudo)
pontos_programa(id, programa_id, linha_inicio, linha_fim, tipo, nome, schedule)
```

## Fases de Implementação

- [x] FASE A: Setup projeto (pastas, git, GitHub)
- [x] FASE B1: MVP offline (login PIN, contador, foto, CSV)
- [ ] FASE B2: Parser .TP FANUC
- [ ] FASE C1: Backend Node.js + PostgreSQL
- [ ] FASE C2: Cloudflare Tunnel + sync
- [ ] FASE D: Dashboard real-time + mapa SVG
- [ ] FASE E: WhatsApp + push notifications
- [ ] FASE F: PWA instalável

## Fotos da Fábrica (referência)

- Mesa 1: Robô R-2000iA grande, mesa com fixadores vermelhos
- Mesa 2: Vista do robô trabalhando, arco de solda azul
- Mesa 3: Robô menor, mesa metálica, equipamento COMPACT 370
- Mesa 4: Área com grades amarelas, alimentador de arame

## Próximos Passos Imediatos

1. Criar schema PostgreSQL completo
2. Configurar Cloudflare Tunnel named
3. Backend Node.js + Socket.io
4. Mapa SVG animado (visão geral + individual por mesa)
5. Sistema de login por usuário
6. Integração WhatsApp (Luna)

## Links

- GitHub: https://github.com/Jhin1v9/mgm-producao
- App (MVP): https://jhin1v9.github.io/mgm-producao/
