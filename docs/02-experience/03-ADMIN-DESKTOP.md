# 03-SUPERVISOR-DESKTOP.md — Design da App Desktop

> **Status:** DRAFT
> **Última atualização:** 2026-12-21
> **Decreto:** NÃO é responsivo — desktop-first, densidade alta

---

## Princípios desktop

1. **Densidade:** mais dados por pixel que o mobile (tabelas, grids)
2. **Atalhos:** teclado primeiro (power user), mouse secundário
3. **Realtime:** dados vivos, sem refresh manual
4. **Multi-janela:** drill-down em modais/panels, não navegação linear

---

## Layout global

```
┌────────────────────────────────────────────────────────────┐
│ [LOGO] Tasukete    [Factory: MGM-1 ▼]    [🔔] [👤 Abner ▼] │  ← topbar 56px
├──────────┬─────────────────────────────────────────────────┤
│          │                                                 │
│ Dashboard│              CONTEÚDO                           │
│ Produção │                                                 │
│ Paradas  │   (tabelas, gráficos, cards)                     │
│ Operários│                                                 │
│ Dispost. │                                                 │
│ Turnos   │                                                 │
│ Relatórios│                                                │
│ Config   │                                                 │
│          │                                                 │
└──────────┴─────────────────────────────────────────────────┘
  240px                     flex
```

## Telas principais

### D1: Dashboard

```
┌────────────────────────────────────────────────────────────┐
│  HOJE · 21/12 · Turno Manhã                               │
├────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │ Produção │ │ OEE      │ │ Paradas  │ │ Operários│    │
│  │ 142 peças│ │  87.5%   │ │  2 ativas│ │  8/10    │    │
│  │ ▲ +12%   │ │ ▼ -3%    │ │ ⚠ 45min  │ │ ● online │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │
├────────────────────────────────────────────────────────────┤
│  GRÁFICO OEE (linha, últimas 8h)                          │
│  100% ┤    ╭─╮                                            │
│   75% ┤ ╭──╯ ╰──╮      ╭──                                │
│   50% ┤─╯       ╰──────╯                                  │
│       └──────────────────────────────                   │
│       06h    08h    10h    12h    14h                     │
├────────────────────────────────────────────────────────────┤
│  PARADAS ATIVAS (realtime)                                │
│  ┌──────────┬────────┬────────┬────────┬──────┐         │
│  │ Célula   │ Motivo │ Início │ Tempo  │ Ação │         │
│  │ CÉLULA-03│ Falha  │ 11:42  │ 47min  │ [Ver]│         │
│  │ CÉLULA-01│ Limpeza│ 11:15  │ 1h14   │ [Ver]│         │
│  └──────────┴────────┴────────┴────────┴──────┘         │
└────────────────────────────────────────────────────────────┘
```

### D2: Gestão de operários

- Tabela densa (virtual scroll > 1000 linhas)
- Filtros: turno, status, matrícula
- Ações inline: editar, desativar, reset PIN
- Botão "Novo operário" (modal)

### D3: Relatórios

- Filtros: período, célula, operário, tipo
- Preview tabela + gráfico
- Export: CSV, PDF (fase 2)

### D4: Galeria de fotos

- Grid com thumbnails
- Lightbox ao clicar
- Filtro por data/dispositivo/operário

---

## Componentes desktop

### DataTable
```vue
<template>
  <table class="data-table">
    <thead>
      <tr>
        <th v-for="col in columns" :key="col.key" @click="sort(col.key)">
          {{ col.label }} {{ sortIcon(col.key) }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in virtualRows" :key="row.id">
        <td v-for="col in columns" :key="col.key">
          {{ row[col.key] }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
```

### RealtimeIndicator
- Dot verde pulsando quando Realtime conectado
- Cinza quando desconectado (reconnect automático)

### Keyboard shortcuts

| Atalho | Ação |
|---|---|
| `g d` | Ir para Dashboard |
| `g p` | Ir para Produção |
| `g o` | Ir para Operários |
| `r` | Refresh manual |
| `?` | Modal de atalhos |

---

## Estados

| Estado | UI |
|---|---|
| Loading | Skeleton screens (não spinner) |
| Vazio | Ilustração + CTA ("Criar primeiro operário") |
| Erro | Toast + retry button |
| Realtime off | Banner amarelo "Conexão perdida — reconectando..." |

*Próximo documento: `04-I18N-ACCESSIBILITY.md`*
