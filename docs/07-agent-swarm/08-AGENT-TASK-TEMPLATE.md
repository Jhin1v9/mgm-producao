# 08-AGENT-TASK-TEMPLATE.md — Template de Tarefa para Agentes

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## Como usar

O Coordinator preenche este template para cada tarefa distribuída ao swarm. O agente executa e reporta de volta.

---

## Template

```markdown
# TASK-[ID]: [Título curto]

**Fase:** [0-5]
**Agente responsável:** [papel]
**Dependências:** [TASK-XXX, TASK-YYY ou "nenhuma"]
**Estimativa:** [Xh]
**Prioridade:** [P0 bloqueante | P1 alta | P2 normal]

---

## Contexto

[Por que esta tarefa existe? Qual problema resolve? Referência aos docs.]

## Objetivo

[O que entregar especificamente?]

## Escopo

### Dentro do escopo
- [ ] Item 1
- [ ] Item 2

### Fora do escopo (não fazer)
- [ ] Item que parece óbvio mas não foi pedido
- [ ] Refactor não solicitado

## Arquivos permitidos

```
apps/operator/src/views/ScannerView.vue
apps/operator/src/stores/scanner.ts
```

## Arquivos PROIBIDOS

```
apps/admin/**
supabase/**
```

## Referências obrigatórias (ler antes de começar)

- `01-product/01-PRODUCT-REQUIREMENTS.md` — FR-OP-004
- `02-experience/02-OPERATOR-PWA.md` — Tela T4
- `05-API-CONTRACTS.md` — POST /register-production

## Critério de pronto

- [ ] Checklist específico desta tarefa
- [ ] DoD universal (ver 06-DEFINITION-OF-DONE.md)

## Notas técnicas

[Detalhes de implementação, pegadinhas conhecidas, exemplos de código]

---

## Relatório de execução (preencher ao final)

**Status:** [done | blocked | needs-review]
**Tempo real:** [Xh]
**Commit(s):** [hash ou branch]

### O que foi feito
[Descrição]

### Como testei
[Comandos rodados + resultados]

### Bloqueios encontrados
[Se houver, com contexto]

### Sugestões para próxima tarefa
[Se houver]
```

---

## Exemplo preenchido

```markdown
# TASK-014: Implementar scanner QR no Operator

**Fase:** 1
**Agente responsável:** Operator Dev
**Dependências:** TASK-009 (tela de login), TASK-011 (store de produção)
**Estimativa:** 3h
**Prioridade:** P0 (bloqueia registro de produção)

---

## Contexto

O operário precisa escanear o QR do dispositivo para iniciar produção (FR-OP-001). Sem isso, não há como vincular a produção ao dispositivo correto.

## Objetivo

Tela de scanner funcional com:
- Câmera traseira
- Overlay de guia
- Feedback visual (vibração + som no scan)
- Fallback para digitação manual

## Escopo

### Dentro do escopo
- [ ] Componente QRScanner.vue
- [ ] Integração com html5-qrcode
- [ ] Validação do QR (formato DISP-XXXX)
- [ ] Navegação para tela de confirmação

### Fora do escopo
- [ ] Geração de QR (isso é Admin)
- [ ] Histórico de scans

## Arquivos permitidos

```
apps/operator/src/components/QRScanner.vue
apps/operator/src/views/ScannerView.vue
apps/operator/src/composables/useScanner.ts
```

## Arquivos PROIBIDOS

```
apps/admin/**
supabase/**
packages/database/**
```

## Referências obrigatórias

- `02-experience/02-OPERATOR-PWA.md` — Tela T4 (Scanner)
- `05-API-CONTRACTS.md` — formato do deviceQr
- `04-CODING-STANDARDS.md` — padrões Vue/TS

## Critério de pronto

- [ ] Scanner abre câmera em < 2s
- [ ] QR válido navega para confirmação
- [ ] QR inválido mostra toast de erro
- [ ] Botão "digitar manual" abre input
- [ ] Teste unitário do composable useScanner
- [ ] Funciona offline (só valida formato, não existe no servidor)

## Notas técnicas

- html5-qrcode precisa de HTTPS (Vercel OK)
- Em Android, pedir permissão de câmera no primeiro uso
- Guardar torch state no composable

---

## Relatório de execução

**Status:** done
**Tempo real:** 2.5h
**Commit:** feat/operator-qr-scanner

### O que foi feito
- QRScanner.vue com html5-qrcode
- Composable useScanner com estado
- Fallback manual com validação regex
- 8 testes unitários

### Como testei
- `pnpm test` — 8/8 passando
- `pnpm build` — OK
- Teste manual no celular Android 13

### Bloqueios encontrados
- Nenhum

### Sugestões
- Considerar biblioteca zxing-js se html5-qrcode tiver problema em iOS
```
