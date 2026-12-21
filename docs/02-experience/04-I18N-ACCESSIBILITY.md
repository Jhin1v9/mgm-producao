# 04-I18N-ACCESSIBILITY.md — Internacionalização e Acessibilidade

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## i18n

### Locales suportados

| Código | Idioma | Padrão? |
|---|---|---|
| `es` | Espanhol (Espanha) | ✅ SIM |
| `pt` | Português (Brasil) | Opcional |
| `ca` | Catalão | Opcional |

### Estrutura de arquivos

```
packages/i18n/
├── locales/
│   ├── es.json      # ~400 strings
│   ├── pt.json
│   └── ca.json
├── index.ts         # vue-i18n setup
└── types.ts         # Tipagem das chaves
```

### Exemplo de strings (es.json)

```json
{
  "login": {
    "title": "Iniciar sesión",
    "matricula": "Matrícula",
    "pin": "PIN",
    "submit": "Entrar",
    "error": "Matrícula o PIN incorrectos"
  },
  "production": {
    "start": "Iniciar producción",
    "finish": "Finalizar",
    "photo": "Foto del dispositivo",
    "quantity": "Cantidad",
    "success": "¡Registrado!"
  },
  "offline": {
    "badge": "Sin conexión — {{count}} registros pendientes",
    "syncing": "Sincronizando...",
    "synced": "Sincronizado"
  }
}
```

### Regras i18n

1. **NUNCA** hardcode string no componente — sempre `$t('chave')`
2. Datas/horários: `Intl.DateTimeFormat` com locale do usuário
3. Números: `Intl.NumberFormat` (vírgula decimal em ES/PT)
4. Pluralização: vue-i18n `tc()` ou `Intl.PluralRules`
5. Novas strings: adicionar em es.json primeiro, depois pt/ca (pode deixar ca em branco temporariamente)

### Seletor de idioma

- Operator: tela de login (persiste no device)
- Admin: configurações do perfil
- Detecção inicial: `navigator.language` → fallback `es`

---

## Acessibilidade (WCAG 2.1 AA)

### Checklist por critério

| Critério | Nível | Como cumprir |
|---|---|---|
| 1.1.1 Conteúdo não-textual | A | Todo ícone tem `aria-label` ou texto alternativo |
| 1.4.3 Contraste mínimo | AA | 4.5:1 texto normal, 3:1 texto grande |
| 2.1.1 Teclado | A | Tudo operável por teclado (Admin) |
| 2.4.7 Foco visível | AA | Outline 2px solid var(--color-primary) |
| 3.1.1 Idioma da página | A | `<html lang="es">` dinâmico |
| 4.1.3 Status messages | AA | `aria-live="polite"` para toasts/badges |

### Implementação Vue

```vue
<template>
  <!-- Botão com ícone: aria-label obrigatório -->
  <button aria-label="$t('a11y.close')">
    <svg aria-hidden="true"><!-- ícone --></svg>
  </button>

  <!-- Badge offline: anunciado por screen reader -->
  <div v-if="!online" role="status" aria-live="polite">
    {{ $t('offline.badge', { count: pending }) }}
  </div>

  <!-- Form com labels associados -->
  <label for="matricula">{{ $t('login.matricula') }}</label>
  <input id="matricula" type="text" inputmode="numeric" autocomplete="off">
</template>
```

### prefers-reduced-motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Testes de acessibilidade

- Lighthouse CI (a11y score ≥ 95)
- Manual com NVDA/VoiceOver (1x por release)
- Tab order correto (sem armadilhas de foco)

*Próximo documento: `03-architecture/01-TECHNICAL-ARCHITECTURE.md`*
