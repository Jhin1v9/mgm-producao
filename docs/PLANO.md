# TASUKETE ROBOTS — Sistema de Gestao de Producao (Solda Robotizada FANUC)

## Visao
Area de solda robotizada da Ferros Planes (3 robos FANUC braco amarelo, celulas MGM).
Registrar producao (pecas boas/defeito/retrabalho) com foto OBRIGATORIA, vincular defeitos
a pontos do programa .TP, metas por peca, paradas com motivo. Frontend no celular do
operario (offline-first), dashboard web pra supervisor/admin.

## Decisoes de arquitetura (owner 2026-12-19)
- 3 robos FANUC: MGM-1, MGM-2, MGM-3
- Tablets/celulares Android do proprio time; acesso web pra analise (PC ou celular)
- Servidor: PC do owner (DESKTOP-ETELEUS) com PostgreSQL JA INSTALADO. Sem Supabase.
- Rede: WiFi da fabrica. Frontend estatico pode ir no GitHub Pages; backend via Cloudflare Tunnel
- Meta por TIPO DE PECA, podendo ser anexada a robo/mesa (ex: "MGM-1 / Mesa G2 / Alsina")
- Troca de peca rapida: select ROB -> MESA -> PECA, area ja mapeada
- Niveis de acesso: operario / supervisor / admin (owner ve tudo)
- Feedback no celular: VIBRACAO (ambiente barulhento)
- Modulos: contador + arsenal de pecas + programas FANUC + relatorios

## Stack
- Frontend: HTML5 + CSS + JS vanilla (PWA), IndexedDB offline, Camera API, vibração
- Backend: Node.js + Express + PostgreSQL (PC owner)
- Sync: fila local no IndexedDB, push quando online (uuid_cliente anti-duplicata)
- Fotos: compressao client-side (1280px, JPEG 70%, ~300KB)

## Estrutura de pastas
mgm-producao/
  client/     -> app (index.html unico no MVP)
  server/     -> Node.js + Express (Fase C)
  database/   -> schema.sql PostgreSQL
  docs/       -> este plano + decisoes

## Banco de dados (resumo — ver database/schema.sql)
usuarios(pin, role) | robos(nome) | mesas(nome) | pecas(nome, foto)
producao(peca, robo, mesa, tipo, foto, turno, ponto_programa, uuid_cliente)
metas(peca, qtd_dia) | paradas(motivo, inicio, fim) | programas/pontos FANUC
ajustes_programa (historico do programador, efetividade)

## Fluxo operario (celular)
1. Login por PIN -> 2. Selecao ROB/MESA/PECA -> 3. Contador (BOA/DEFEITO/RETRABALHO/PARADA)
4. Foto obrigatoria + preview -> 5. Se defeito: escolher ponto do programa + comentario
6. Vibration confirm -> salva local -> sync quando online

## Fluxo admin (PC/celular web)
Dashboard: producao ao vivo por robo, meta vs real, alertas de defeitos recorrentes,
relatorios (defeitos por ponto de programa, comparativo turnos, OEE), export CSV.

## FANUC TP (parser planejado)
Extrair de .TP: LBL[n:nome], Arc Start/End[n] (schedule), movimentos L/C com velocidade,
JMP, CALL, IF DI. Agrupar ARC_START->movimentos->ARC_END em segmentos de solda nomeados.
Defeito registrado aponta pra segmento/linha. Upload manual do .TP na Fase B2,
FTP automatico do robo fica pra fase futura.

## Fases
- FASE A (feito): setup de pastas + plano
- FASE B1: MVP offline — login PIN, arsenal de pecas, contador, foto+compressao, meta, CSV
- FASE B2: parser .TP + vinculo defeito->ponto do programa
- FASE C: backend Node+PostgreSQL no PC owner, Cloudflare Tunnel, sync automatico
- FASE D: relatorios/dashboard admin, exportacao
- FASE E (futuro): FTP FANUC automatico, PWA instalavel, multi-idioma

## Edge cases mapeados
- Offline total: tudo grava no IndexedDB, sem bloqueio
- Foto borrada: preview com confirmar/refazer
- Registro errado: undo 10s apos contagem
- Sync duplicado: uuid_cliente unico, upsert no servidor
- PC desligado: fila no celular sincroniza quando voltar
- Troca de peca no meio do turno: select rapido reseta contador da peca anterior (mantem historico)
