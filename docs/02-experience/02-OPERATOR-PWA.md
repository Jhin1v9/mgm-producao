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

## Regra obrigatória: validação de localização para iniciar turno

> **Decisão owner (2026-12-24):** O trabalhador só pode iniciar o turno quando estiver fisicamente nas instalações da Ferros Planes.

### Como funciona

| Etapa | Comportamento |
|---|---|
| 1. Trabalhador toca "Iniciar turno" | App solicita permissão de localização |
| 2. App captura GPS | Latitude, longitude, precisão (metros) |
| 3. Envio ao servidor | Validação **no servidor**, não só no cliente |
| 4. Servidor compara com geofence | Fábrica tem área geográfica configurada |
| 5. Dentro da área | Turno inicia normalmente |
| 6. Fora da área | Início bloqueado, mensagem clara |
| 7. GPS indisponível ou impreciso | **Não assume que está na fábrica** — bloqueia |

### Configuração da geofence

- **Endereço:** Carrerada 1, Polígon Industrial Roca, 08107 Martorelles (Ferros Planes / Planes Group)
- **Centro:** 41.5352628, 2.2355347
- **Raio:** 150 metros (área vermelha do mapa)
- **Precisão mínima:** 50 metros (se pior, rejeita)
- **Tabela:** `factory_geofences` (center_lat, center_lng, radius_meters)

### Limitações honestas

| Limitação | Mitigação |
|---|---|
| GPS pode ter margem de erro | Geofence generoso (150m) + precisão mínima |
| GPS pode ser falsificado | Validação no servidor + registro da precisão |
| Trabalhador pode enviar localização falsa | Registrar `start_geofence_result` para auditoria |

### Filosofia: não ser chato (mas seguro)

> **Regra do owner:** Se o trabalhador está na área, **conta**. Não precisa ser super preciso.

#### Início do turno — REGRA OBRIGATÓRIA

| Situação | Resultado |
|---|---|
| Dentro da geofence | ✅ Turno inicia |
| Fora da geofence | ❌ **Bloqueado** — não inicia |
| GPS indisponível | 🔄 Pede nova leitura |
| GPS continua indisponível | ❌ **Bloqueado** — não inicia |
| GPS impreciso mas cai na área | ✅ Conta |

#### Registro de produção — AUDITORIA

| Situação | Resultado |
|---|---|
| Dentro da geofence | ✅ Salvo normalmente |
| Fora da geofence | ⚠️ Salvo com flag `outside` pra revisão |
| GPS indisponível | ⚠️ Salvo com flag `insufficient_accuracy` |

**Distinção importante:**
- **Início do turno:** garante presença — bloqueia se fora
- **Registro de produção:** audita — salva com flag, não bloqueia

**O sistema não é pra irritar o trabalhador.** É pra garantir que ele está na fábrica quando inicia o turno, não pra rastrear cada metro durante o expediente.

### O que NÃO é

- ❌ Rastreamento contínuo durante o expediente
- ❌ Exigir app aberto o tempo todo
- ❌ Coletar localização após o início do turno

> A validação ocorre **no momento de iniciar o turno** e **a cada registro de produção**.

---

## Verificação rápida a cada registro de produção

> **Decisão owner (2026-12-24):** A cada peça registrada, o sistema faz uma verificação rápida: empresa vs localização atual do trabalhador.

### Como funciona

| Etapa | Comportamento |
|---|---|
| 1. Trabalhador registra produção | App captura GPS atual |
| 2. Envio com o registro | Latitude, longitude, precisão |
| 3. Servidor compara com geofence | Mesma regra do início do turno |
| 4. Dentro da área | Registro salvo normalmente |
| 5. Fora da área | ⚠️ Registro salvo com flag `geofence_result = 'outside'` |
| 6. GPS indisponível | Registro salvo com flag `geofence_result = 'insufficient_accuracy'` |

### O que acontece com registros fora da área

| Situação | Ação |
|---|---|
| Registro fora da fábrica | Salvo, mas marcado pra revisão |
| Padrão repetido | Supervisor é notificado |
| Trabalhador legítimo (GPS impreciso) | Pode justificar no app |

### Campos adicionados em `piece_productions`

```sql
latitude DECIMAL(10, 7),
longitude DECIMAL(10, 7),
accuracy_meters DECIMAL(8, 2),
geofence_result VARCHAR(20)  -- 'inside', 'outside', 'insufficient_accuracy'
```

### Diferença entre início de turno e registro de produção

| | Início do turno | Registro de produção |
|---|---|---|
| **Fora da área** | ❌ Bloqueia | ⚠️ Salva com flag |
| **GPS indisponível** | ❌ Bloqueia | ⚠️ Salva com flag |
| **Objetivo** | Garantir presença | Auditoria + detecção de anomalias |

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
