# 02-OPERATOR-PWA.md — Design da App Mobile

> **Status:** DRAFT
> **Última atualização:** 2026-12-21
> **Decreto:** NÃO é responsivo — app nativo mobile-first

---

## Princípios de design mobile

1. **Uma mão:** todas as ações principais na metade inferior da tela
2. **Luvas:** touch targets ≥ 56px, espaçamento generoso
3. **Luz de fábrica:** contraste alto, modo claro por padrão
4. **Offline first:** a UI nunca trava por causa de rede
5. **Rápido:** registro de produção em < 30 segundos

---

## Telas (Operator)

### T1: Splash / Loading
- Logo MGM + spinner
- Verifica sessão → redirect automático

### T2: Login
```
┌─────────────────────────┐
│                         │
│      [LOGO MGM]         │
│                         │
│  ┌───────────────────┐  │
│  │ Matrícula         │  │  ← teclado numérico
│  │ [ 0 8 0 1      ]  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ PIN               │  │  ← mascarado ••••
│  │ [ • • • •      ]  │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │      ENTRAR       │  │  ← 56px, full width
│  └───────────────────┘  │
│                         │
│  [🌐 ES | PT | CA]      │  ← seletor idioma
└─────────────────────────┘
```

### T3: Home (hub do turno)
```
┌─────────────────────────┐
│ 👤 0801 · Manhã · CÉL-03│
│ ● Online                │
├─────────────────────────┤
│                         │
│   ┌─────────────────┐   │
│   │  ▶ INICIAR      │   │  ← botão gigante
│   │   PRODUÇÃO     │   │
│   └─────────────────┘   │
│                         │
│   ┌─────────────────┐   │
│   │  ⏱ PARADAS     │   │  ← secundário
│   └─────────────────┘   │
│                         │
│   ┌─────────────────┐   │
│   │  📋 HISTÓRICO    │   │
│   └─────────────────┘   │
│                         │
├─────────────────────────┤
│ [⚙️ Config]  [🚪 Sair]  │
└─────────────────────────┘
```

### T4: Scanner QR
- Câmera full-screen com overlay escuro
- Frame branco no centro (guia de QR)
- Botão "Digitar código manual" (fallback)
- Torch toggle (lanterna)

### T5: Produção ativa
```
┌─────────────────────────┐
│ ⏱ Produzindo...         │
│ DISP-042 · CÉLULA-03    │
│                         │
│    [TIMER GRANDE]       │
│      00:47:12           │
│                         │
│  ┌───────────────────┐  │
│  │  ⚠️ REGISTRAR     │  │
│  │     PARADA        │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │     FINALIZAR     │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

### T6: Finalizar produção
- Foto (câmera nativa, preview)
- Quantidade (stepper +/-)
- Botão "Confirmar" grande

### T7: Histórico
- Lista do dia com cards
- Badge verde ✅ (sincronizado) / amarelo ⏳ (pendente)
- Pull to refresh

### T8: Parada ativa
- Timer vermelho grande
- Motivo selecionado
- Botão "Finalizar parada"

---

## Navegação

Stack simples (sem abas):
```
Login → Home → Scanner → Produção → Finalizar → Home
              ↘ Paradas ↗
Home → Histórico → Home
```

Sem menu hambúrguer — fluxo linear, operário não se perde.

## Componentes específicos mobile

### BigButton
```vue
<template>
  <button class="big-btn" :class="variant">
    <slot />
  </button>
</template>
<style scoped>
.big-btn {
  width: 100%;
  min-height: 56px;
  font-size: 1.25rem;
  font-weight: 600;
  border-radius: var(--radius-lg);
}
</style>
```

### OfflineBadge
```vue
<template>
  <div v-if="!online" class="offline-badge">
    ⚠️ Offline — {{ pendingCount }} registros pendentes
  </div>
</template>
```

## Estados de erro

| Erro | UI | Ação |
|---|---|---|
| QR inválido | Toast vermelho + vibrate | Tentar de novo |
| PIN errado | Shake animation + contador | 5 tentativas → bloqueio |
| Sem câmera | Modal "Digitar código manual" | Input numérico |
| Sync falhou | Badge vermelho "Erro ao sincronizar" | Retry automático |

*Próximo documento: `03-SUPERVISOR-DESKTOP.md`*
