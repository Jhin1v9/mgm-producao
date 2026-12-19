# Tasukete Robots — Sistema de Gestao de Producao (Solda Robotizada)

Contador de pecas com foto obrigatoria para a area de solda robotizada
FANUC da Ferros Planes (celulas MGM). PWA offline-first.

## Como usar (operario)
1. Abrir `client/index.html` no Chrome do celular
2. Login com PIN: operario `1234`, supervisor `9999`, admin `0000`
3. Selecionar ROBO -> MESA -> PECA
4. Contar: BOA / DEFEITO / RETRABALHO / PARADA (foto obrigatoria)
5. Admin: exportar CSV / configurar servidor

## Estrutura
- `client/`  — app (HTML unico, IndexedDB, funciona offline)
- `server/`  — backend Node.js (Fase C)
- `database/`— schema PostgreSQL
- `docs/`    — plano e decisoes

## Roadmap
- B1 MVP offline  [FEITO]
- B2 Parser .TP FANUC (upload + mapa de pontos)
- C1 Backend Node.js + PostgreSQL (schema pronto em database/schema.sql)
- C2 Cloudflare Tunnel + sync automatico
- D  Dashboard de analises

## Deploy do servidor (Fase C)
1. Criar banco: `psql -U postgres -f database/schema.sql`
2. `cd server && npm install && npm start`
3. Tunnel: `cloudflared tunnel --url http://localhost:3000`
4. Colar a URL do tunnel no app (Admin -> URL do servidor)
