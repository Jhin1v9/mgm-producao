# 01-DESIGN-SYSTEM.md — Design System

> **Status:** ✅ APROVADO
> **Última atualização:** 2026-12-22
> **Dono do documento:** Product Analyst + Operator Dev

---

## 1. Princípios de Design

### Qualidade visual é prioridade máxima

O app precisa ser **visualmente impressionante**. Não basta funcionar — precisa parecer um produto de milhões.

Referências de inspiração (copiar práticas, não código):
- **Linear** — densidade de informação com clareza, microinterações suaves
- **Vercel Dashboard** — minimalismo funcional, dados em tempo real elegantes
- **Notion** — simplicidade que esconde complexidade
- **Stripe Dashboard** — cores suaves, hierarquia clara, estados visuais perfeitos
- **Tailwind UI** — componentes consistentes, espaçamento perfeito

### Regras inegociáveis

1. **Zero emojis** — usar Lucide icons (SVG, MIT license, custo zero)
2. **Tema claro como padrão** — cores claras, superfícies brancas, texto escuro
3. **Mobile-first nos apps de chão de fábrica** — elementos grandes, touch-friendly
4. **Desktop-first no Supervisor** — densidade de dados, múltiplas colunas
5. **Animações em tudo** — contadores, transições, estados, feedback visual
6. **Realtime visual** — dados que chegam devem ser **vistos chegando**

---

## 2. Tema Claro (padrão)

```css
:root {
  /* ═══════════════════════════════════════════════════════════
     SUPERFÍCIES — tema claro, camadas bem definidas
     ═══════════════════════════════════════════════════════════ */
  --bg-primary: #FAFAFA;          /* fundo da aplicação */
  --bg-surface: #FFFFFF;          /* cards, modais, panels */
  --bg-elevated: #F9FAFB;       /* hover states, elementos elevados */
  --bg-overlay: rgba(0,0,0,0.04); /* scrim leve */

  /* ═══════════════════════════════════════════════════════════
     BORDAS — sutis, definindo hierarquia
     ═══════════════════════════════════════════════════════════ */
  --border-subtle: #E5E7EB;       /* separadores padrão */
  --border-default: #D1D5DB;      /* inputs, bordas de cards */
  --border-strong: #9CA3AF;       /* foco, estados ativos */

  /* ═══════════════════════════════════════════════════════════
     TEXTO — escala de cinza frio, máxima legibilidade
     ═══════════════════════════════════════════════════════════ */
  --text-primary: #111827;        /* títulos, dados importantes */
  --text-secondary: #4B5563;      /* corpo de texto */
  --text-tertiary: #9CA3AF;      /* labels, timestamps, metadata */
  --text-inverse: #FFFFFF;        /* texto sobre cores vibrantes */

  /* ═══════════════════════════════════════════════════════════
     CORES DE AÇÃO — azul industrial MGM
     ═══════════════════════════════════════════════════════════ */
  --color-primary: #2563EB;
  --color-primary-hover: #1D4ED8;
  --color-primary-active: #1E40AF;
  --color-primary-subtle: #EFF6FF;  /* fundo de badges, chips */

  /* ═══════════════════════════════════════════════════════════
     CORES DE STATUS — semânticas, vibrantes mas profissionais
     ═══════════════════════════════════════════════════════════ */
  --color-success: #059669;
  --color-success-subtle: #ECFDF5;
  --color-warning: #D97706;
  --color-warning-subtle: #FFFBEB;
  --color-danger: #DC2626;
  --color-danger-subtle: #FEF2F2;
  --color-info: #2563EB;
  --color-info-subtle: #EFF6FF;

  /* ═══════════════════════════════════════════════════════════
     CORES DE DADOS — gráficos, charts
     ═══════════════════════════════════════════════════════════ */
  --data-1: #2563EB;   /* azul primário */
  --data-2: #059669;   /* verde */
  --data-3: #D97706;   /* âmbar */
  --data-4: #DC2626;   /* vermelho */
  --data-5: #7C3AED;   /* violeta */
  --data-6: #0891B2;   /* ciano */

  /* ═══════════════════════════════════════════════════════════
     SOMBRAS — sutis, profundidade sem peso
     ═══════════════════════════════════════════════════════════ */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.04);

  /* ═══════════════════════════════════════════════════════════
     TIPOGRAFIA — system stack (custo zero), escala perfeita
     ═══════════════════════════════════════════════════════════ */
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI",
               Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, "SF Mono", "Cascadia Code",
               Consolas, "Liberation Mono", monospace;

  /* Escala tipográfica (ratio 1.25 — major third) */
  --text-xs: 0.75rem;     /* 12px — labels, badges */
  --text-sm: 0.875rem;   /* 14px — corpo denso (Supervisor) */
  --text-base: 1rem;      /* 16px — corpo padrão */
  --text-lg: 1.125rem;   /* 18px — subtítulos */
  --text-xl: 1.25rem;    /* 20px — títulos de card */
  --text-2xl: 1.5rem;    /* 24px — números grandes */
  --text-3xl: 1.875rem; /* 30px — métricas principais */
  --text-4xl: 2.25rem;  /* 36px — hero numbers */

  /* Pesos */
  --weight-normal: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* ═══════════════════════════════════════════════════════════
     ESPAÇAMENTO — sistema 4px base
     ═══════════════════════════════════════════════════════════ */
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;     /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;       /* 16px */
  --space-5: 1.25rem;  /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;       /* 32px */
  --space-10: 2.5rem;  /* 40px */
  --space-12: 3rem;    /* 48px */
  --space-16: 4rem;    /* 64px */

  /* ═══════════════════════════════════════════════════════════
     RAIO DE BORDA — moderno, consistente
     ═══════════════════════════════════════════════════════════ */
  --radius-sm: 0.25rem;   /* 4px — badges, tags */
  --radius-md: 0.5rem;     /* 8px — buttons, inputs */
  --radius-lg: 0.75rem;   /* 12px — cards, modais */
  --radius-xl: 1rem;       /* 16px — large cards, panels */

  /* ═══════════════════════════════════════════════════════════
     TRANSIÇÕES — suaves, físicas, rápidas
     ═══════════════════════════════════════════════════════════ */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 250ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 350ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-spring: 500ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## 3. Ícones — Lucide (SVG inline)

**Custo zero, licença MIT, qualidade profissional.**

### Uso

```bash
# Instalar
pnpm add lucide-vue-next
```

```vue
<script setup>
import { Play, Square, AlertTriangle, CheckCircle, Camera } from 'lucide-vue-next'
</script>

<template>
  <button class="btn btn-primary">
    <Play :size="20" :stroke-width="2" />
    Iniciar Produção
  </button>
</template>
```

### Tamanhos padrão

| Contexto | Tamanho | Stroke |
|---|---|---|
| Botões grandes (Operator) | 24px | 2.5 |
| Botões padrão | 20px | 2 |
| Ícones de card/estado | 20px | 2 |
| Ícones pequenos (badges) | 16px | 2 |
| Ícones de nav | 20px | 2 |

### Mapeamento semântico

| Ação/Estado | Ícone Lucide |
|---|---|
| Iniciar/Play | `Play` |
| Parar/Stop | `Square` |
| Pausar | `Pause` |
| Alerta | `AlertTriangle` |
| Erro crítico | `XCircle` |
| Sucesso | `CheckCircle2` |
| Produção OK | `CheckCircle2` |
| Defeito | `AlertCircle` |
| Câmera/Foto | `Camera` |
| QR Code | `QrCode` |
| Mesa/Estação | `LayoutGrid` |
| Robô | `Bot` (ou `Cpu`) |
| Peça | `Package` |
| Utillaje | `Wrench` |
| Usuário | `User` |
| Equipe | `Users` |
| Relatório | `BarChart3` |
| Configuração | `Settings` |
| Sair/Logout | `LogOut` |
| Buscar | `Search` |
| Notificação | `Bell` |
| Tempo/Relógio | `Clock` |
| Meta/Alvo | `Target` |
| Fogo/Solda | `Flame` |
| Fábrica | `Factory` |
| Offline | `WifiOff` |
| Online | `Wifi` |
| Sync | `RefreshCw` |
| Prioridade alta | `ArrowUp` / `ChevronsUp` |
| Prioridade baixa | `ArrowDown` / `ChevronsDown` |
| Editar | `Pencil` |
| Deletar | `Trash2` |
| Adicionar | `Plus` |
| Fechar | `X` |
| Voltar | `ArrowLeft` |
| Menu | `Menu` |
| Mais opções | `MoreVertical` |
| Visão | `Eye` |
| Download | `Download` |
| Upload | `Upload` |
| Link/Conexão | `Link2` |
| Programa FANUC | `FileCode` |
| Solda | `Zap` (arco) |

---

## 4. Animações e Microinterações

**Regra: toda ação tem feedback visual. Todo dado novo é visto chegando.**

### 4.1 Transições de página

```css
.page-enter-active, .page-leave-active {
  transition: all var(--transition-base);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
```

### 4.2 Contadores animados (números que sobem)

```typescript
// Composable: useAnimatedNumber
import { ref, watch, onMounted } from 'vue'
import { gsap } from 'gsap'

export function useAnimatedNumber(initial: number) {
  const display = ref(initial)
  const target = ref(initial)
  let obj = { value: initial }

  const animate = (newValue: number) => {
    gsap.to(obj, {
      value: newValue,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        display.value = Math.round(obj.value)
      }
    })
  }

  watch(target, (newVal) => animate(newVal))

  return { display, target }
}
```

```vue
<script setup>
const { display, target } = useAnimatedNumber(0)
// Quando dado chega via Realtime:
target.value = newProductionCount
</script>

<template>
  <span class="metric-number">{{ display.toLocaleString() }}</span>
</template>
```

### 4.3 Feedback de botão (touch)

```css
.btn {
  position: relative;
  overflow: hidden;
  transition: all var(--transition-fast);
}

.btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: currentColor;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.btn:hover::after {
  opacity: 0.06;
}

.btn:active::after {
  opacity: 0.12;
}

.btn:active {
  transform: scale(0.97);
}

/* Ripple effect */
.btn .ripple {
  position: absolute;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.15;
  transform: scale(0);
  animation: ripple 600ms ease-out;
}

@keyframes ripple {
  to { transform: scale(4); opacity: 0; }
}
```

### 4.4 Novo item chegando (Realtime)

```css
@keyframes slideInRealtime {
  from {
    opacity: 0;
    transform: translateX(-12px);
    background-color: var(--color-primary-subtle);
  }
  to {
    opacity: 1;
    transform: translateX(0);
    background-color: transparent;
  }
}

.realtime-item {
  animation: slideInRealtime 500ms ease-out;
}
```

```vue
<template>
  <div 
    v-for="item in feed" 
    :key="item.id"
    :class="{ 'realtime-item': item.isNew }"
  >
    {{ item.message }}
  </div>
</template>
```

### 4.5 Badge de notificação pulsante

```css
@keyframes pulse-badge {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.15); }
}

.badge-notification {
  animation: pulse-badge 2s ease-in-out infinite;
}

/* Dot indicator */
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-success);
}

.status-dot.active {
  animation: pulse-dot 2s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.2); }
}
```

### 4.6 Loading states elegantes

```css
/* Skeleton */
.skeleton {
  background: linear-gradient(
    90deg,
    var(--bg-elevated) 25%,
    var(--border-subtle) 50%,
    var(--bg-elevated) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: var(--radius-md);
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Spinner */
.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border-subtle);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

### 4.7 Transição de estado da mesa

```css
.mesa-card {
  transition: all var(--transition-spring);
}

.mesa-card.produzindo {
  border-left: 4px solid var(--color-success);
  background: linear-gradient(135deg, var(--color-success-subtle) 0%, var(--bg-surface) 60%);
}

.mesa-card.parada {
  border-left: 4px solid var(--color-danger);
  background: linear-gradient(135deg, var(--color-danger-subtle) 0%, var(--bg-surface) 60%);
}

.mesa-card.manutencao {
  border-left: 4px solid var(--color-warning);
  background: linear-gradient(135deg, var(--color-warning-subtle) 0%, var(--bg-surface) 60%);
}
```

### 4.8 Gauge / OEE animado

```typescript
// SVG circular progress com animação
const circumference = 2 * Math.PI * radius
const offset = computed(() => {
  return circumference - (oeeValue / 100) * circumference
})

// Transição suave no stroke-dashoffset
```

```vue
<template>
  <svg class="oee-gauge" viewBox="0 0 120 120">
    <circle
      class="gauge-bg"
      :cx="60" :cy="60" :r="radius"
      fill="none"
      stroke="var(--border-subtle)"
      :stroke-width="8"
    />
    <circle
      class="gauge-value"
      :cx="60" :cy="60" :r="radius"
      fill="none"
      :stroke="gaugeColor"
      :stroke-width="8"
      :stroke-dasharray="circumference"
      :stroke-dashoffset="offset"
      stroke-linecap="round"
      transform="rotate(-90 60 60)"
      style="transition: stroke-dashoffset 1s ease-out, stroke 0.5s"
    />
    <text x="60" y="60" text-anchor="middle" class="gauge-text">
      {{ oeeValue }}%
    </text>
  </svg>
</template>
```

---

## 5. Componentes — Padrões Visuais

### 5.1 Botão primário (Operator — grande, touch-friendly)

```css
.btn-operator {
  min-height: 56px;
  min-width: 56px;
  padding: var(--space-4) var(--space-6);
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-fast);
}

.btn-operator:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-1px);
}

.btn-operator:active {
  transform: translateY(0) scale(0.98);
  box-shadow: var(--shadow-sm);
}
```

### 5.2 Card de métrica (Supervisor — dashboard)

```css
.metric-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-base);
}

.metric-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.metric-card .metric-label {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  font-weight: var(--weight-medium);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-card .metric-value {
  font-size: var(--text-3xl);
  font-weight: var(--weight-bold);
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.metric-card .metric-delta {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
}

.metric-delta.positive {
  color: var(--color-success);
}

.metric-delta.negative {
  color: var(--color-danger);
}
```

### 5.3 Feed de atividade em tempo real

```css
.feed-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
  transition: background var(--transition-fast);
}

.feed-item:hover {
  background: var(--bg-elevated);
}

.feed-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.feed-icon.success { background: var(--color-success-subtle); color: var(--color-success); }
.feed-icon.warning { background: var(--color-warning-subtle); color: var(--color-warning); }
.feed-icon.danger  { background: var(--color-danger-subtle);  color: var(--color-danger); }
.feed-icon.info    { background: var(--color-info-subtle);    color: var(--color-info); }

.feed-content {
  flex: 1;
  min-width: 0;
}

.feed-message {
  font-size: var(--text-sm);
  color: var(--text-primary);
  font-weight: var(--weight-medium);
}

.feed-meta {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin-top: 2px;
}

.feed-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
```

### 5.4 Status badge

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.badge-success { background: var(--color-success-subtle); color: var(--color-success); }
.badge-warning { background: var(--color-warning-subtle); color: var(--color-warning); }
.badge-danger  { background: var(--color-danger-subtle);  color: var(--color-danger); }
.badge-info    { background: var(--color-info-subtle);    color: var(--color-info); }
```

---

## 6. Supervisor — Dashboard Vivo (Real-time First)

O app do Chefe de Fábrica / Owner é **o coração do sistema**. Requisitos visuais:

### 6.1 Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ HEADER — logo, fábrica ativa, status conexão, notificações, user │
├──────────┬──────────────────────────────────────────────────────┤
│          │  KPIS ROW (4 cards grandes)                          │
│ SIDEBAR  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│          │  │ PRODUÇÃO │ │   OEE    │ │ PARADAS  │ │ DEFEITOS ││
│ Dashboard│  │  1,247   │ │  87.3%   │ │   3      │ │  2.1%    ││
│ Mesas    │  │  +12 hoje│ │  ▲ +2.1  │ │  ▼ -1    │ │  ▼ -0.3  ││
│ Robôs    │  └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│ Peças    │                                                       │
│ Equipe   │  ┌──────────────────────┐  ┌────────────────────────┐ │
│ Defeitos │  │                      │  │                        │ │
│ Relatórios│ │  GRÁFICO PRODUÇÃO    │  │  FEED DE ATIVIDADE     │ │
│ Config   │  │  (tempo real)        │  │  (tempo real)          │ │
│          │  │                      │  │                        │ │
│          │  └──────────────────────┘  └────────────────────────┘ │
│          │                                                       │
│          │  ┌─────────────────────────────────────────────────┐  │
│          │  │           TABELA / GRID MESAS                   │  │
│          │  │  Mesa 01  Mesa 02  Mesa 03  Mesa 04           │  │
│          │  │  [PRODUZ] [PARADA] [PRODUZ] [MANUTEN]           │  │
│          │  └─────────────────────────────────────────────────┘  │
└──────────┴──────────────────────────────────────────────────────┘
```

### 6.2 Regras de realtime visual

| Evento | Efeito visual |
|---|---|
| Nova peça produzida | Contador sobe com animação + flash verde no card + feed item slide in |
| Defeito registrado | Card defeitos pisca vermelho + badge "NOVO" + som opcional |
| Mesa parada | Card mesa muda cor em transição suave (verde → vermelho) |
| Robô offline | Ícone robô fica cinza + badge "OFFLINE" pulsante |
| Meta atingida | Confetti sutil (CSS apenas, sem lib) ou flash dourado no card meta |
| Operário novo login | Feed item com ícone usuário + animação de entrada |
| Sync offline | Banner superior desliza "Modo offline — sincronizando..." |
| Reconexão | Banner muda para verde "Conectado" e desaparece após 3s |

### 6.3 Animação de contador em tempo real

```typescript
// Quando dado novo chega via Supabase Realtime:
supabase
  .channel('production')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'production_records' },
    (payload) => {
      // 1. Anima o contador
      target.value += 1

      // 2. Adiciona ao feed com flag isNew
      feed.unshift({ ...payload.new, isNew: true })

      // 3. Remove flag após animação
      setTimeout(() => { feed[0].isNew = false }, 1000)
    }
  )
  .subscribe()
```

---

## 7. Operator — Mobile First

```
┌─────────────────────────────┐
│  HEADER                     │
│  [logo]  Fábrica MGM  [bell]│
│  ────────────────────────── │
│  Mesa 03 · ALSINA · Léo     │
│  ● PRODUZINDO               │
├─────────────────────────────┤
│                             │
│  ┌───────────────────────┐  │
│  │                       │  │
│  │   [ Botão GIGANTE ]   │  │
│  │      +1 PEÇA          │  │
│  │                       │  │
│  └───────────────────────┘  │
│                             │
│  ┌─────────┐ ┌─────────┐   │
│  │ DEFEITO │ │  PAUSA  │   │
│  │  (red)  │ │ (amber) │   │
│  └─────────┘ └─────────┘   │
│                             │
│  ┌───────────────────────┐  │
│  │  HISTÓRICO HOJE      │  │
│  │  14:32  +1 ALSINA    │  │
│  │  14:28  +1 ALSINA    │  │
│  │  14:25  DEFEITO      │  │
│  └───────────────────────┘  │
│                             │
├─────────────────────────────┤
│  NAV                        │
│  [Prod] [Hist] [Config]    │
└─────────────────────────────┘
```

### Regras visuais Operator

- Botão principal: **mínimo 64px altura**, cor vibrante, sombra visível
- Área de toque: mínimo 48x48px (acessibilidade)
- Contraste: mínimo 4.5:1 (WCAG AA)
- Feedback imediato: botão muda ao tocar (scale + opacity)
- Offline: banner cinza no topo, não bloqueia uso

---

## 8. Soldador — Mobile First

Similar ao Operator mas com foco em:

| Feature | Detalhe visual |
|---|---|
| Criar peça | Card grande com preview de foto, campos claros |
| Fila de defeitos | Lista com foto thumbnail, badge urgência, swipe actions |
| Análise de defeito | Zoom na foto, anotação com markers, botão "Reparar" grande |
| Utillajes | Grid de cards com foto, status badge |

---

## 9. Acessibilidade (mínimo WCAG AA)

```css
/* Foco visível sempre */
*:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Contraste garantido nos textos */
.text-on-primary {
  color: white;
  /* --color-primary #2563EB tem contraste 4.6:1 com branco ✅ */
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 10. Recursos obrigatórios

```bash
# Animações
pnpm add gsap

# Ícones
pnpm add lucide-vue-next

# NÃO usar:
# - Framer Motion (React only)
# - Lottie (arquivo pesado)
# - Emojis em qualquer lugar da UI
```

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
