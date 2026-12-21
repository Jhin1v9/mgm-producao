# 01-DESIGN-SYSTEM.md — Design System

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Princípios

1. **Operator = chão de fábrica:** botões grandes, contraste alto, uma mão, luvas possíveis
2. **Admin = densidade:** dados primeiro, chrome mínimo, atalhos de teclado
3. **Custo zero:** system fonts, zero ícones pagos (SVG inline ou Lucide MIT)

---

## Tokens (CSS Variables)

```css
:root {
  /* Cores — identidade MGM */
  --color-primary: #2563EB;        /* azul industrial */
  --color-primary-dark: #1E40AF;
  --color-success: #16A34A;        /* produção OK */
  --color-warning: #D97706;        /* parada curta */
  --color-danger: #DC2626;         /* parada longa / erro */
  --color-offline: #6B7280;        /* badge offline */

  /* Neutros */
  --color-bg: #FFFFFF;
  --color-surface: #F3F4F6;
  --color-border: #E5E7EB;
  --color-text: #111827;
  --color-text-secondary: #6B7280;

  /* Tipografia — system stack (custo zero) */
  --font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: ui-monospace, "Cascadia Code", Consolas, monospace;

  /* Escala (1.25 ratio) */
  --text-xs: 0.75rem;    /* 12px — labels */
  --text-sm: 0.875rem;   /* 14px — corpo admin */
  --text-base: 1rem;     /* 16px — corpo operator */
  --text-lg: 1.25rem;    /* 20px — subtítulos */
  --text-xl: 1.563rem;   /* 25px — títulos operator */
  --text-2xl: 1.953rem;  /* 31px — números grandes */

  /* Espaçamento (4px base) */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;

  /* Raios */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Sombras */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
}
```

## Tokens específicos Operator (mobile)

```css
.operator-theme {
  /* Touch — mínimo 48px */
  --touch-min: 48px;
  --touch-comfortable: 56px;

  /* Botão primário — ocupa largura total no mobile */
  --btn-primary-height: 56px;
  --btn-primary-font: 1.25rem;
  --btn-primary-weight: 600;

  /* Scanner */
  --scanner-overlay: rgba(0,0,0,0.7);
  --scanner-frame: #FFFFFF;
}
```

## Tokens específicos Admin (desktop)

```css
.admin-theme {
  /* Densidade */
  --table-row-height: 36px;
  --table-font: 0.875rem;

  /* Sidebar */
  --sidebar-width: 240px;
  --sidebar-collapsed: 64px;

  /* Cards dashboard */
  --card-padding: 1rem;
  --card-gap: 1rem;
}
```

## Componentes core

### Botão

| Variante | Uso | Operator | Admin |
|---|---|---|---|
| Primary | Ação principal | Full-width, 56px height | Auto-width, 36px |
| Secondary | Ação alternativa | 48px height | 36px |
| Danger | Destructiva | 48px + confirmação | 36px + confirmação |
| Ghost | Menos ênfase | 48px | 32px |

### Estados de feedback

| Estado | Cor | Ícone | Som |
|---|---|---|---|
| Sucesso | --color-success | Check | Opcional |
| Erro | --color-danger | X | Não |
| Offline | --color-offline | Cloud-off | Não |
| Sync pendente | --color-warning | Clock | Não |

## Acessibilidade

- Contraste mínimo 4.5:1 (WCAG AA)
- Foco visível: outline 2px solid var(--color-primary)
- prefers-reduced-motion: desativa animações
- prefers-color-scheme: dark mode no Admin (fase 2)

*Próximo documento: `02-OPERATOR-PWA.md`*
