# 09-WELD-ARC-IDENTIFICATION.md — Identificação de Arcos de Solda

> **Status:** DRAFT — parcial (aguardando conteúdo completo do chat)
> **Última atualização:** 2026-12-22
> **Fonte:** Chat do owner com ChatGPT (link bloqueado, só mensagens 18 e 20 visíveis)

---

## Decisões confirmadas (mensagem 18)

### Identificação de arcos por nome semântico, não por número de linha

| Aspecto | Decisão |
|---|---|
| **Identificador** | Nome semântico (ex: "pezinho", "junção tal") — NUNCA número de linha |
| **Por quê** | Linhas podem mudar quando se adiciona loop, pause, limpeza, call program |
| **O que não muda** | Começo de arco (weld start) — depois de pronto, nunca muda |
| **O que pode mudar** | Número da linha (adição de loop/pause/limpeza/call program) |
| **Proteção** | App sincroniza com programa do robô — se mudar, app reclama |
| **Versionamento** | App detecta versão desatualizada → exige sincronização |

### Exemplo prático

```
Peça: ALSINA
├─ Arco "pezinho esquerdo" → linha 52 (hoje)
├─ Arco "pezinho direito" → linha 58 (hoje)
└─ Arco "junção central" → linha 64 (hoje)

[Adiciona 3 linhas de loop/pause]
→ Linhas mudam, mas nomes NUNCA mudam
→ App continua sabendo: "pezinho esquerdo" = weld start original
```

### Fotos de referência

| Aspecto | Decisão |
|---|---|
| **Cada anotação de arco** | Tira foto → referência visual |
| **Pra quem** | Owner (identificação interna) |
| **Futuro** | Pode ter outros usos (não definidos ainda) |

---

## Decisões confirmadas (mensagem 20)

### App do operário = clique rápido, zero fricção

| Aspecto | Decisão |
|---|---|
| **Fotos no app do operário** | ❌ NÃO — operário não tem tempo de analisar foto |
| **Seleção de arco** | Por nome semântico: "pezinho esquerdo", "pezinho direito" |
| **Brilho alto/baixo** | ❌ Não importa — não precisa identificar |
| **Visão de perto/longe** | ❌ Não importa — não precisa identificar |
| **Foto quando reportar problema** | ✅ SIM — vai pro supervisor, soldador, chefe de soldadura |

### Fluxo do operário

```
1. Seleciona peça: ALSINA
2. Seleciona arco: "pezinho esquerdo" ← clique rápido, sem foto
3. [Se problema] Tira foto → envia pro supervisor/soldador/chefe
4. [Se OK] Continua produção
```

---

## Pendente (aguardando conteúdo completo)

- [ ] Mensagens 1-12 do chat
- [ ] Mensagens 13-17 do chat
- [ ] Mensagem 19 do chat
- [ ] Mensagens 21+ do chat

---

## Ação necessária

O link do ChatGPT está bloqueado. Para completar este documento, o owner pode:
1. Copiar e colar o conteúdo do chat aqui
2. Tirar screenshots das mensagens
3. Resumir o que foi discutido
