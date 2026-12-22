# 06-ACCEPTANCE-CRITERIA.md — Critérios de Aceite

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Formato Gherkin (BDD)

### AC-AUTH-001: Login com sucesso

```gherkin
Dado que o operário está na tela de login
Quando ele digita matrícula "0801" e PIN "1234"
E a rede está disponível
Então ele vê a Home em menos de 3 segundos
E o registro de acesso é criado com o device fingerprint
```

### AC-AUTH-002: Bloqueio por tentativas

```gherkin
Dado que o operário errou o PIN 4 vezes
Quando ele erra a 5ª vez
Então ele vê "Bloqueado por 15 minutos"
E nenhuma tentativa é processada nos próximos 15 min
```

### AC-OP-001: Produção online

```gherkin
Dado que o operário está logado e online
Quando ele escaneia o QR do dispositivo "DISP-042"
E confirma a célula "CÉLULA-03"
E finaliza com foto e quantidade 10
Então o registro aparece no Admin em menos de 5 segundos
E o dispositivo muda para status "concluído"
```

### AC-OP-002: Produção offline

```gherkin
Dado que o operário está sem rede
Quando ele registra uma produção
Então ele vê o badge "1 pendente"
Quando a rede volta
E o sync é processado
Então o badge some
E o registro aparece no Admin
E o sync_id garante que não há duplicata
```

### AC-OP-003: Parada longa

```gherkin
Dado que uma parada está ativa há 31 minutos
Quando o Admin olha o dashboard
Então ele vê alerta vermelho na célula correspondente
E o tempo de parada está contando
```

### AC-SUPERVISOR-001: Gestão de operário

```gherkin
Dado que o owner está logado no Admin
Quando ele cria um operário com matrícula "0802" e PIN "5678"
Então o operário consegue logar no Operator
E aparece na lista de operários ativos
```

### AC-OEE-001: Cálculo correto

```gherkin
Dado um turno de 8h com 30 min de parada
E tempo ciclo ideal de 15 min por peça
E 28 peças produzidas
Quando o sistema calcula o OEE
Então Disponibilidade = (480-30)/480 = 93.75%
E Performance = (15×28)/450 = 93.33%
E Qualidade = 100% (sem retrabalho)
E OEE = 87.5%
```

## Critérios gerais de aceite (Definition of Done)

Todo PR só mergeia com:
- [ ] Código revisado (self-review + Coordinator)
- [ ] Testes unitários passando (Vitest, cobertura > 70% nas funções críticas)
- [ ] Teste E2E do fluxo principal passando (Playwright)
- [ ] Build de produção sem erros (`pnpm build`)
- [ ] Verificado no ambiente real (não só "deveria funcionar")
- [ ] Sem `console.log` de debug
- [ ] Sem segredos no código (scan manual + grep)
- [ ] i18n: todas as strings novas em es/pt/ca
- [ ] RLS: policy testada (usuário A não vê dados de fábrica B)

## Critérios de aceite por plataforma

### Operator (mobile)
- Touch targets ≥ 48px
- Funciona com uma mão (polegar)
- Legível sob luz de fábrica (contraste alto)
- Não trava com 50+ registros na fila offline

### Admin (desktop)
- Tabelas com virtual scroll (>1000 linhas sem lag)
- Gráficos renderizam < 2s
- Atualização Realtime sem refresh manual

*Próximo documento: `02-experience/01-DESIGN-SYSTEM.md`*
