# 03-SYSTEM-BOUNDARIES.md — Limites do Sistema

> **Status:** APPROVED
> **Última atualização:** 2026-12-21

---

## Diagrama de contexto

```
┌─────────────────────────────────────────────────────────────┐
│                     TASUKETE ROBOTS                          │
│                                                              │
│  ┌──────────────┐         ┌──────────────┐                │
│  │   Operator    │         │    Admin      │                │
│  │  (Mobile PWA)│         │ (Desktop Web) │                │
│  └──────┬───────┘         └──────┬───────┘                │
│         │                        │                          │
│         └────────┬───────────────┘                          │
│                  │                                           │
│           ┌──────┴──────┐                                    │
│           │  Supabase    │                                    │
│           │  - Postgres  │                                    │
│           │  - Auth      │                                    │
│           │  - Storage   │                                    │
│           │  - Realtime  │                                    │
│           │  - Edge Fns  │                                    │
│           └──────┬──────┘                                    │
│                  │                                           │
│  ┌───────────────┼───────────────┐                          │
│  │               │               │                          │
│  ▼               ▼               ▼                          │
│ Celular        Navegador      (Fase 2: PLC FANUC)           │
│ operário       do owner                                        │
└─────────────────────────────────────────────────────────────┘
```

## Dentro do escopo (v1)

| Componente | Responsabilidade |
|---|---|
| Operator PWA | Login (matrícula+PIN), registro de produção, registro de parada, sync offline, histórico pessoal |
| Admin Web | Dashboards (OEE, produção, paradas), gestão de operários, gestão de dispositivos, relatórios, configuração de turnos |
| Supabase | Persistência, auth, realtime, storage de fotos, edge functions de negócio |
| Sync Engine | Fila offline (IndexedDB), resolução de conflitos, retry |

## Fora do escopo (v1) — integrações futuras

| Sistema | Interação futura | Fase |
|---|---|---|
| **PLC FANUC** | Leitura automática de ciclos, contadores de solda | 2 |
| **ERP** | Exportação de produção para contabilidade | 2 |
| **Sistema de ponto** | Integração com horários de trabalho reais | 3 |
| **Manutenção** | Ordens de serviço, checklist de preventiva | 3 |

## Limites de responsabilidade

**O Tasukete NÃO:**
- Controla o robô FANUC diretamente (apenas registra o que o operário produziu)
- Faz biometria/facial do operário (WebAuthn usa biometria do DISPOSITIVO, não do app)
- Substitui sistema de ponto oficial (registra turnos de produção, não jornada legal)
- Processa pagamentos (sem payroll)

**O Tasukete SIM:**
- Rastreia qual operário produziu qual dispositivo, quando, em qual célula
- Calcula OEE por célula/turno/fábrica
- Alerta paradas longas em tempo real
- Funciona 100% offline no celular do operário

## Fluxo de dados (macro)

```
Operário escaneia QR → Operator PWA grava no IndexedDB
                            │
                    ┌───────┴────────┐
                    ▼                ▼
              [online]           [offline]
                    │                │
              POST Supabase      fica na fila
                    │                │
                    ▼           [reconectou]
              Realtime push ◄─── sync automático
                    │
                    ▼
              Admin vê no dashboard
```

## Trust boundaries (fronteiras de confiança)

1. **Navegador ↔ Supabase:** TLS obrigatório, anon key pública (nunca service key no client)
2. **Edge Functions ↔ Postgres:** service key apenas server-side (Deno env)
3. **IndexedDB ↔ Sync:** dados sensíveis (PIN) NUNCA armazenados em claro no IndexedDB
4. **Operator ↔ Admin:** ZERO comunicação direta — ambos falam só com Supabase

*Próximo documento: `01-product/01-PRODUCT-REQUIREMENTS.md`*
