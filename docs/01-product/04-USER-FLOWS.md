# 04-USER-FLOWS.md — Fluxos do Usuário

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## FLUXO 1: Login do operário (primeira vez)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Abre app   │────▶│ Matrícula   │────▶│    PIN      │
│  Operator   │     │  (4 díg)    │     │  (4 díg)    │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                    ┌──────────────────────────┘
                    ▼
            ┌─────────────┐
            │  Validação  │──erro──▶ "Matrícula ou PIN inválido"
            │  Edge Auth  │          (contador de tentativas)
            └──────┬──────┘
                   │ ok
                   ▼
            ┌─────────────┐
            │ "Ativar     │──sim──▶ WebAuthn registro
            │ biometria?" │──não──▶ Home
            └─────────────┘
```

## FLUXO 2: Login do operário (dia a dia)

```
Abre app ──▶ [sessão válida?] ──sim──▶ Home (já logado)
                  │
                 não
                  ▼
         [biometria ativa?] ──sim──▶ FaceID/digital ──▶ Home
                  │
                 não
                  ▼
            PIN rápido ──▶ Home
```

## FLUXO 3: Registrar produção

```
Home ──▶ [Iniciar produção]
            │
            ▼
    ┌───────────────┐
    │ Scanner QR    │◀── cancela
    │ (câmera)      │
    └───────┬───────┘
            │ QR válido
            ▼
    ┌───────────────┐
    │ Confirmar célula│◀── dropdown com células do turno
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ Produzindo... │  (timer rodando, pode registrar parada)
    │  [Finalizar]  │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ Foto (obrigat)│
    │ Quantidade    │
    └───────┬───────┘
            │
            ▼
    [online?] ──sim──▶ grava Supabase ──▶ ✅ "Registrado!"
        │
       não
        ▼
    fila sync_queue ──▶ ⏳ "Pendente" (badge)
```

## FLUXO 4: Registrar parada

```
[Durante produção] ──▶ [Registrar parada]
                          │
                          ▼
                    ┌─────────────┐
                    │ Motivo:     │
                    │ • Falha     │
                    │ • Falta mat.│
                    │ • Limpeza   │
                    │ • Outro     │
                    └──────┬──────┘
                           │
                           ▼
                    Parada ativa (timer vermelho)
                           │
                    [Finalizar parada]
                           │
                           ▼
                    Tempo calculado, grava
```

## FLUXO 5: Owner acompanha em tempo real

```
Admin ──▶ Dashboard
            │
            ├──▶ Cards: Produção agora | OEE hoje | Paradas ativas
            │
            ├──▶ Gráfico OEE (linha do dia)
            │
            ├──▶ [Clicar célula] ──▶ Drill-down: operários da célula
            │
            └──▶ [Parada ativa > 30min] ──▶ Alerta vermelho no card
```

## FLUXO 6: Sincronização offline

```
[Rede volta] ──▶ Service Worker detecta
                    │
                    ▼
            Background Sync dispara
                    │
                    ▼
            Lê sync_queue (IndexedDB)
                    │
                    ▼
            POST /sync-batch (Edge Function)
            { operations: [{sync_id, type, payload}] }
                    │
                    ▼
            Edge valida idempotência (sync_id já existe? pula)
                    │
                    ▼
            Grava no Postgres ──▶ Realtime dispara
                    │
                    ▼
            Limpa fila local ──▶ Badge some
```

## FLUXO 7: Modo parceiro (BR-TURNO-003)

```
Parceiro loga ──▶ [É parceiro?] ──sim──▶ Modo parceiro ativo
                      │
                     não
                      ▼
                Fluxo normal

Modo parceiro:
  - Sem seleção de turno
  - Produção vinculada a "turno_parceiro" virtual
  - Visível no Admin com badge "PARCEIRO"
  - Não conta no cálculo de OEE por turno (conta na factory)
```

*Próximo documento: `05-BUSINESS-RULES.md`*
