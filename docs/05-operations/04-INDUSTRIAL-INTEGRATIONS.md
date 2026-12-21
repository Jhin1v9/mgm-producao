# 04-INDUSTRIAL-INTEGRATIONS.md — Integrações Industriais (Fase 2)

> **Status:** PLANNED — não implementar na v1
> **Última atualização:** 2026-12-21

---

## Visão

Integração direta com o robô FANUC para leitura automática de ciclos de produção, eliminando a necessidade do operário registrar manualmente.

## Arquitetura proposta

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Robô FANUC  │────▶│  Gateway     │────▶│  Supabase    │
│  (PLC)       │     │  (Raspberry  │     │  (Edge Fn)   │
│              │     │   Pi/PC)     │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
      │                    │                     │
      │ Sinais:            │ Coleta:           │ Registra:
      │ - Ciclo completo   │ - MQTT/OPC-UA     │ - production
      │ - Contador solda   │ - Buffer local    │   automatic
      │ - Alarme           │ - Retry           │ - downtime
      │                    │                   │   auto
```

## Opções de conexão FANUC

| Método | Protocolo | Custo | Complexidade |
|---|---|---|---|
| **FOCAS (Ethernet)** | Proprietário FANUC | €€ (licença) | Média |
| **MQTT via PLC gateway** | MQTT | € (hardware) | Baixa |
| **Digital I/O + Raspberry Pi** | GPIO | € (hardware) | Média |
| **Manual (atual v1)** | — | 0 | — |

## Gateway local (Raspberry Pi)

```python
# Concept: gateway_fanuc.py (roda no Pi, na rede da fábrica)
import paho.mqtt.client as mqtt
import requests
import json
from datetime import datetime

SUPABASE_URL = "https://{project}.supabase.co"
SUPABASE_KEY = "{anon_key}"  # ou service key em env

def on_cycle_complete(client, userdata, msg):
    """Chamado quando o PLC publica 'ciclo_completo'"""
    data = json.loads(msg.payload)

    payload = {
        "device_qr": data["program_id"],  # mapeado para QR do device
        "cell_code": data["cell_id"],
        "start_time": data["cycle_start"],
        "end_time": data["cycle_end"],
        "quantity": data["parts_count"],
        "source": "fanuc_auto",  # diferencia de registro manual
        "sync_id": f"fanuc-{data['cycle_id']}"  # idempotência
    }

    # Envia pra Edge Function
    r = requests.post(
        f"{SUPABASE_URL}/functions/v1/register-production",
        json=payload,
        headers={"Authorization": f"Bearer {SUPABASE_KEY}"}
    )

    if r.status_code != 200:
        # Salva localmente pra retry
        save_to_buffer(payload)

# MQTT subscription
client = mqtt.Client()
client.on_message = on_cycle_complete
client.connect("localhost", 1883)  # broker local no Pi
client.subscribe("fanuc/+/cycle_complete")
client.loop_forever()
```

## Mapeamento de dados FANUC → Tasukete

| Sinal FANUC | Campo Tasukete | Notas |
|---|---|---|
| Program number | device.qr_code | Cada programa = tipo de peça |
| Cycle counter | production_records.quantity | Incremental |
| Cycle time | start_time / end_time | Calculado |
| Alarm code | downtimes.reason | Mapear códigos FANUC → motivos |
| Machine ready | cells.status | Disponibilidade |

## Desafios

| Desafio | Solução proposta |
|---|---|
| FANUC não tem rede | Adicionar módulo Ethernet (FOCAS) |
| Rede da fábrica isolada | Gateway com store-and-forward (buffer local) |
| Mapear programas → dispositivos | Tabela de configuração no Admin |
| Falso positivo (teste do programa) | Threshold: só conta se ciclo > 30s |
| Múltiplos programas por peça | Agrupar por "ordem de produção" |

## Fase 2: priorização

| Feature | Esforço | Valor | Ordem |
|---|---|---|---|
| Contador de ciclos automático | M | Alto | 1 |
| Parada automática (alarme FANUC) | M | Alto | 2 |
| Tempo de ciclo real vs ideal | P | Médio | 3 |
| OEE 100% automático | G | Alto | 4 |

## Alternativa sem hardware (v1.5)

Se o FANUC não tiver módulo de rede, usar **botão físico USB** conectado ao PC do Admin:
- Operário aperta botão ao iniciar/finalizar
- Script no PC chama a mesma Edge Function
- Custo: ~€10 (botão USB)

*Próximo documento: `06-quality/01-TESTING-STRATEGY.md`*
