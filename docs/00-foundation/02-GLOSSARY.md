# 02-GLOSSARY.md — Glossário do Domínio

> **Status:** APPROVED
> **Última atualização:** 2026-12-21

---

## Termos de negócio (MGM Produção)

| Termo | Definição | Sinônimos |
|---|---|---|
| **Célula** | Estação de trabalho com robô FANUC de solda | Estação, posto |
| **Dispositivo** | Peça/produto sendo fabricado, identificado por QR único | Peça, lote, trabalho |
| **Operário** | Trabalhador da fábrica que opera a célula | Operador, colaborador |
| **Turno** | Período de trabalho (Manhã/Tarde/Noite) | Shift |
| **Parada** | Interrupção da produção (falha, falta de material, etc.) | Downtime, parada de máquina |
| **OEE** | Overall Equipment Effectiveness — métrica de eficiência | Eficiência global |
| **Matrícula** | Código numérico do operário (ex: 0801) | ID, código |
| **PIN** | Senha numérica de 4 dígitos do operário | Senha, password |
| **Owner** | Dono da fábrica — administra o app (configuração, usuários, billing) | Gerente, patrão |
| **Chefe de Fábrica** | Comanda a operação de solda — prioridades, metas, qualidade | Supervisor técnico |
| **Soldador** | Faz solda manual, cria peças/utillajes, analisa defeitos | Solda manual |
| **Supervisor** | App desktop usado por Owner + Chefe de Fábrica | Admin, dashboard |
| **Parceiro** | Relação entre operários da mesma mesa (não é cargo) | Colega de mesa |
| **Utillaje** | Ferramenta/dispositivo de fixação para soldar peças | Fixture, jig |
| **Mantimento** | Papel operacional — resolve problemas técnicos (máquina parada, material, etc.) | Manutenção, mecânico |
| **Solicitação de mantimento** | Pedido de ajuda técnica feito pelo operário | Chamado, ticket |
| **Rolê** | Turno/designação de trabalho (gíria brasileira) | Turno, shift |
| **Tempo de ciclo** | Tempo entre produção de uma peça e a seguinte | Cycle time, takt time |
| **Média móvel** | Média dos últimos N ciclos (janela deslizante) | Moving average |
| **Parada inusual** | Tempo sem produzir acima do esperado pela média | Anomalia, parada anômala |
| **Limiar de alerta** | Ponto onde o sistema dispara alerta de anomalia | Threshold, limite |
| **Modo parceiro** | Fluxo de produção sem vínculo de turno (ver BR-TURNO-003) | Modo externo |
| **Sync** | Sincronização de dados offline com Supabase | Sincronização |
| **Sync ID** | UUID único por operação para idempotência | sync_id |

| **Produto** | Peça completa que a fábrica entrega (ex: Container de basura) | Produto final |
| **Etapa de fabricação** | Operação que produz parte do produto (ex: Lateral esquerda) | Etapa, fase |
| **Componente** | Material individual usado numa etapa (ex: Pezinho) | Material, peça componente |
| **Falta de material** | Registro de que um componente acabou ou está acabando | Escassez, falta |
| **Aviso preventivo** | Operador avisa que material está acabando (nível 1) | Acabando, running low |
| **Reposição urgente** | Material acabou, pedido com prioridade maior (nível 2) | Acabou, urgent restock |
| **Parada crítica** | Produção parada por falta de material (nível 3) | Critical stop |
| **Biblioteca visual** | Cards com foto dos componentes cadastrados | Galeria, catálogo visual |
| **Código interno** | Código opcional que identifica um componente | Internal code, SKU interno |
| **Ocorrência** | Registro individual de falta de material (1 componente pode ter N ocorrências) | Evento, registro |

| **Subconjunto** | Peça intermediária fabricável (lateral, base) | Peça intermediária |
| **Componente básico** | Material básico (ferro, pezinho) — não tem composição própria | Material, insumo |
| **Contador de produção** | Total acumulado de peças produzidas (cache do histórico) | Contador, total produzido |
| **Composição** | Estrutura que define quantos subconjuntos entram num produto | Bill of materials, BOM |
| **Saldo de subconjuntos** | Produzidas internas - usadas internas | Estoque de produção (não físico) |
| **Origem interna** | Componente produzido pela própria fábrica | Produção interna |
| **Origem externa** | Componente trazido de fora da fábrica | Compra externa |
| **Peça substituta** | Nova produção pra compensar defeito | Refação, reposição |
| **system_user** | Role do sistema (NOLOGIN) que bypassa RLS no contador | Role de sistema |

## Termos técnicos

| Termo | Definição |
|---|---|
| **PWA** | Progressive Web App — app web instalável no celular |
| **TDZ** | Temporal Dead Zone — erro de usar let/const antes da declaração |
| **RLS** | Row Level Security — políticas de acesso por linha no PostgreSQL |
| **Edge Function** | Função serverless rodando no edge da Supabase (Deno) |
| **IndexedDB** | Banco de dados NoSQL do navegador (usado para offline) |
| **Dexie.js** | Wrapper promise-based sobre IndexedDB |
| **Idempotência** | Propriedade de executar N vezes com mesmo efeito de 1 vez |
| **Service Worker** | Script que intercepta requisições de rede (PWA offline) |
| **Background Sync** | API do browser para sync quando reconecta |
| **Turborepo** | Build system para monorepos (cache, pipeline) |
| **pnpm** | Package manager rápido com workspaces |
| **Zod** | Biblioteca de validação de schemas TypeScript-first |
| **Pinia** | Store oficial do Vue 3 |
| **WebAuthn** | API de autenticação com chaves públicas/biometria |
| **Passkey** | Credencial WebAuthn armazenada no dispositivo |
| **factory_id** | UUID da fábrica — chave de isolamento multi-factory |
| **sync_queue** | Tabela IndexedDB de operações pendentes de sync |
| **last-write-wins** | Estratégia de resolução de conflito por timestamp |

## Abreviações de código

| Abrev | Significado |
|---|---|
| FR | Functional Requirement (requisito funcional) |
| NFR | Non-Functional Requirement (requisito não-funcional) |
| BR | Business Rule (regra de negócio) |
| ADR | Architecture Decision Record |
| PRD | Product Requirements Document |
| SDD | Software Design Document |
| E2E | End-to-End (teste) |
| CI/CD | Continuous Integration / Continuous Deployment |

## Convenções de nomenclatura

- **Arquivos:** kebab-case (`user-flows.md`)
- **Componentes Vue:** PascalCase (`ProductionForm.vue`)
- **Funções/variáveis:** camelCase (`registrarAcesso`)
- **Tipos/Interfaces:** PascalCase (`interface ProductionRecord`)
- **Constants:** SCREAMING_SNAKE_CASE (`MAX_RETRY_ATTEMPTS`)
- **Banco:** snake_case (`production_records`)
- **Edge functions:** kebab-case (`register-access`)

*Próximo documento: `03-SYSTEM-BOUNDARIES.md`*
