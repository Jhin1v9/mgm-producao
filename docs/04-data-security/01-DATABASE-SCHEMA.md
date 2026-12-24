# 01-DATABASE-SCHEMA.md — Schema Completo do Banco

> **Status:** DRAFT — seções 5 (devices) e 8 (production_records) marcadas como HISTÓRICO
> **Última atualização:** 2026-12-24
> **Banco:** PostgreSQL 15 (Supabase)
> **Modelo oficial de produção:** ver `docs/02-experience/12-FLUXO-ETAPAS.md` (fabricable_pieces, piece_productions)

---

## Diagrama ER (modelo atual — 12-FLUXO-ETAPAS.md)

```
factories ──┬── profiles
            ├── operators (HISTÓRICO — ver profiles)
            ├── cells
            ├── fabricable_pieces
            ├── piece_productions
            ├── product_stages
            ├── stage_components
            ├── shifts
            ├── operator_shifts
            ├── downtimes
            ├── downtime_reasons
            ├── maintenance_requests
            └── access_logs

auth.users ──→ profiles (1:1)
piece_productions ──→ fabricable_pieces, profiles, cells, shifts, factories
```

> **Nota:** As tabelas `devices` e `production_records` (seções 5 e 8 abaixo) são **HISTÓRICO** — representavam o modelo antigo de "dispositivos" genéricos. O modelo oficial de produção está em `12-FLUXO-ETAPAS.md` com `fabricable_pieces` + `piece_productions`. As seções são mantidas apenas como referência de migração.

## 1. factories

```sql
CREATE TABLE factories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,           -- 'MGM-1', 'MGM-2'
  timezone TEXT NOT NULL DEFAULT 'Europe/Madrid',
  settings JSONB DEFAULT '{}',       -- configurações específicas da factory
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE factories IS 'Unidade fabril — chave de isolamento multi-factory';

## 1a. fabricable_pieces — RLS e permissões

> **Modelo oficial:** ver `12-FLUXO-ETAPAS.md` para schema completo.

```sql
-- RLS: isolamento por factory
ALTER TABLE fabricable_pieces ENABLE ROW LEVEL SECURITY;

-- SELECT: qualquer trabalhador da fábrica pode ver peças
CREATE POLICY "pieces_select_factory" ON fabricable_pieces
  FOR SELECT USING (factory_id = auth.user_factory());

-- INSERT: cadastro colaborativo (decisão owner 2026-12-24)
-- OPERARIO, SOLDADOR, CHEFE_FABRICA, OWNER podem criar
CREATE POLICY "pieces_insert_collaborative" ON fabricable_pieces
  FOR INSERT TO authenticated
  WITH CHECK (
    factory_id = auth.user_factory()
    AND auth.user_role() IN ('OPERARIO', 'SOLDADOR', 'CHEFE_FABRICA', 'OWNER')
    AND created_by = auth.uid()  -- autoria obrigatória
  );

-- UPDATE e DELETE: serão definidos no módulo próprio de permissões
-- Não fazem parte da decisão E2 (criação colaborativa)
```

**Regras de autorização (decisão E2 — criação colaborativa):**
- ✅ Criação imediata, sem aprovação
- ✅ `created_by` e `created_at` obrigatórios
- ✅ Isolamento por `factory_id`
- ✅ Validação no backend (RLS), não só na UI
- ❌ Não concede permissões de admin automaticamente
- ❌ SUPERVISOR e MANTIMENTO não podem criar (sem decisão expressa)

**Nota sobre UPDATE/DELETE:** A decisão E2 autoriza apenas a CRIAÇÃO colaborativa. Permissões de EDIÇÃO e EXCLUSÃO são decisões separadas, documentadas em seus respectivos módulos.

## maintenance_requests (Modo Rolê Mantimento)

```sql
CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Quem pediu
  requester_id UUID NOT NULL REFERENCES profiles(id),
  requester_matricula VARCHAR(10) NOT NULL,

  -- Onde
  table_id UUID REFERENCES cells(id),
  table_name VARCHAR(50),
  piece_id UUID REFERENCES devices(id),
  piece_name VARCHAR(100),

  -- O que
  problem_type VARCHAR(50) NOT NULL CHECK (problem_type IN ('machine_stopped','material_low','quality_doubt','other')),
  problem_details TEXT,
  photo_url TEXT,

  -- Estado
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','resolved','ignored')),

  -- Quem resolveu
  maintainer_id UUID REFERENCES profiles(id),

  -- Timestamps
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,

  -- Resolução
  resolution_notes TEXT,

  -- Métricas calculadas (generated columns)
  response_time_seconds INTEGER GENERATED ALWAYS AS (
    CASE WHEN accepted_at IS NOT NULL 
    THEN EXTRACT(EPOCH FROM (accepted_at - requested_at))::INTEGER 
    ELSE NULL END
  ) STORED,

  resolution_time_seconds INTEGER GENERATED ALWAYS AS (
    CASE WHEN resolved_at IS NOT NULL AND accepted_at IS NOT NULL
    THEN EXTRACT(EPOCH FROM (resolved_at - accepted_at))::INTEGER 
    ELSE NULL END
  ) STORED,

  total_time_seconds INTEGER GENERATED ALWAYS AS (
    CASE WHEN resolved_at IS NOT NULL 
    THEN EXTRACT(EPOCH FROM (resolved_at - requested_at))::INTEGER 
    ELSE NULL END
  ) STORED,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE maintenance_requests IS 'Solicitações do Modo Rolê Mantimento — pedido, aceite, resolução com timestamps';

-- RLS
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "op_own_requests" ON maintenance_requests
  FOR SELECT USING (auth.uid() = requester_id);

CREATE POLICY "maintainer_all" ON maintenance_requests
  FOR ALL USING (
    get_user_role() = 'MANTIMENTO'
    AND factory_id = get_user_factory()
  );

CREATE POLICY "admin_all" ON maintenance_requests
  FOR SELECT USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA','SUPERVISOR')
    AND factory_id = get_user_factory()
  );

-- Índices
CREATE INDEX idx_maintenance_status ON maintenance_requests(status, factory_id);
CREATE INDEX idx_maintenance_requested ON maintenance_requests(requested_at DESC);
CREATE INDEX idx_maintenance_table ON maintenance_requests(table_id, requested_at DESC);
```
```

## 2. profiles (estende auth.users)

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('OWNER','CHEFE_FABRICA','SUPERVISOR','SOLDADOR','OPERARIO','PARCEIRO','MANTIMENTO')),
  full_name TEXT NOT NULL,
  phone TEXT,
  factory_id UUID NOT NULL REFERENCES factories(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Um usuário pode pertencer a múltiplas factories (futuro)
CREATE TABLE user_factories (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  factory_id UUID REFERENCES factories(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT false,
  PRIMARY KEY (user_id, factory_id)
);
```

## 3. operators

```sql
-- ⚠️ HISTÓRICO: modelo antigo. O modelo atual usa profiles + profile_pins.
-- Ver migração 20231223140000_roles.sql e 02-AUTHENTICATION-SECURITY.md
-- pin_hash foi movido para profile_pins (tabela separada, sem acesso via RLS)
CREATE TABLE operators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  matricula TEXT NOT NULL UNIQUE,     -- '0801' (4 dígitos)
  -- pin_hash REMOVIDO — usar profile_pins (ver 02-AUTHENTICATION-SECURITY.md)
  -- pin_attempts REMOVIDO — usar profile_pins.failed_attempts
  -- pin_locked_until REMOVIDO — usar profile_pins.locked_until
  factory_id UUID NOT NULL REFERENCES factories(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  hired_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT matricula_format CHECK (matricula ~ '^[0-9]{4}$')
);

-- Parceiros têm matrícula 9xxx
CREATE OR REPLACE FUNCTION is_partner(matricula TEXT) 
RETURNS BOOLEAN AS $$
  SELECT matricula LIKE '9%';
$$ LANGUAGE sql IMMUTABLE;
```

## 4. cells

```sql
CREATE TABLE cells (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  name TEXT NOT NULL,                 -- 'CÉLULA-01'
  code TEXT NOT NULL UNIQUE,          -- 'CEL-01'
  ideal_cycle_time INT NOT NULL DEFAULT 900,  -- segundos (15 min)
  capacity_per_shift INT,             -- peças máximas por turno
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, code)
);
```

## 5. devices — ⚠️ HISTÓRICO (modelo antigo, ver 12-FLUXO-ETAPAS.md)

> **Status:** HISTÓRICO — substituído por `fabricable_pieces` no modelo oficial.
> Manter apenas como referência para migrações de dados legados.

```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  qr_code TEXT NOT NULL UNIQUE,       -- 'DISP-2026-0042'
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pendente' 
    CHECK (status IN ('pendente','em_producao','concluido','cancelado')),
  priority INT DEFAULT 0,             -- ordem de produção
  due_date DATE,                      -- prazo de entrega
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_devices_status ON devices(factory_id, status);
CREATE INDEX idx_devices_due ON devices(due_date) WHERE status = 'pendente';
```

## 6. shifts

```sql
CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  name TEXT NOT NULL,                 -- 'Manhã', 'Tarde', 'Noite'
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  -- Turnos que cruzam meia-noite: end_time < start_time
  crosses_midnight BOOLEAN GENERATED ALWAYS AS (end_time < start_time) STORED,
  is_partner_shift BOOLEAN NOT NULL DEFAULT false,  -- virtual p/ modo parceiro
  is_active BOOLEAN NOT NULL DEFAULT true,

  UNIQUE(factory_id, name)
);

-- Turno virtual para modo parceiro (criado por factory)
INSERT INTO shifts (factory_id, name, start_time, end_time, is_partner_shift)
SELECT id, 'PARCEIRO', '00:00', '23:59', true FROM factories;
```

## 7. operator_shifts

```sql
CREATE TABLE operator_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID NOT NULL REFERENCES profiles(id),
  shift_id UUID NOT NULL REFERENCES shifts(id),
  work_date DATE NOT NULL,

  -- Geolocalização no início do turno (regra obrigatória 2026-12-24)
  start_latitude DECIMAL(10, 7),
  start_longitude DECIMAL(10, 7),
  start_accuracy_meters DECIMAL(8, 2),   -- precisão do GPS
  start_geofence_result VARCHAR(20),     -- 'inside', 'outside', 'insufficient_accuracy'

  is_override BOOLEAN DEFAULT false,  -- troca manual pelo admin
  override_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Um operário, um turno por dia (BR-TURNO-001)
  UNIQUE(operator_id, work_date)
);

-- Geofence da fábrica (configurável por factory)
-- Área real: polígono vermelho do mapa (C. de Carrerada, Mollet del Vallès)
-- Centro aproximado do perímetro Ferros Planes / Planes Group
CREATE TABLE factory_geofences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL UNIQUE REFERENCES factories(id),
  center_latitude DECIMAL(10, 7) NOT NULL,   -- 41.5352628 (Ferros Planes)
  center_longitude DECIMAL(10, 7) NOT NULL,  -- 2.2355347 (Martorelles)
  radius_meters INTEGER NOT NULL DEFAULT 150, -- área vermelha ~150m de raio
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed: Ferros Planes (Mollet del Vallès)
INSERT INTO factory_geofences (factory_id, center_latitude, center_longitude, radius_meters)
VALUES (
  (SELECT id FROM factories WHERE code = 'MGM-1'),
  41.5352628, 2.2355347, 150
);

-- Índice geoespacial (se PostGIS disponível) ou simples
CREATE INDEX idx_factory_geofences_factory ON factory_geofences(factory_id);

CREATE INDEX idx_operator_shifts_date ON operator_shifts(work_date);
```

## 8. production_records — ⚠️ HISTÓRICO (modelo antigo, ver 12-FLUXO-ETAPAS.md)

> **Status:** HISTÓRICO — substituído por `piece_productions` no modelo oficial.
> Manter apenas como referência para migrações de dados legados.

```sql
CREATE TABLE production_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID NOT NULL UNIQUE,       -- idempotência offline (OBRIGATÓRIO)
  device_id UUID NOT NULL REFERENCES devices(id),
  operator_id UUID NOT NULL REFERENCES operators(id),
  cell_id UUID NOT NULL REFERENCES cells(id),
  shift_id UUID REFERENCES shifts(id),  -- NULL = modo parceiro
  factory_id UUID NOT NULL REFERENCES factories(id),

  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  quantity INT CHECK (quantity > 0),
  photo_path TEXT,                    -- storage path, não URL pública

  -- Flags
  is_partner BOOLEAN NOT NULL DEFAULT false,
  needs_review BOOLEAN NOT NULL DEFAULT false,
  review_reason TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,

  -- Auditoria
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Constraints de negócio
  CONSTRAINT valid_times CHECK (end_time IS NULL OR end_time > start_time),
  CONSTRAINT min_duration CHECK (
    end_time IS NULL OR 
    EXTRACT(EPOCH FROM (end_time - start_time)) >= 60  -- BR-PROD-003: 1 min mínimo
  )
);

-- Índices críticos
CREATE INDEX idx_prod_factory_time ON production_records(factory_id, start_time DESC);
CREATE INDEX idx_prod_operator ON production_records(operator_id, start_time DESC);
CREATE INDEX idx_prod_device ON production_records(device_id);
CREATE INDEX idx_prod_pending_review ON production_records(needs_review) WHERE needs_review = true;
CREATE INDEX idx_prod_unfinished ON production_records(end_time) WHERE end_time IS NULL;
```

## 9. downtimes

```sql
CREATE TABLE downtimes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID NOT NULL UNIQUE,
  cell_id UUID NOT NULL REFERENCES cells(id),
  operator_id UUID REFERENCES operators(id),  -- NULL = parada automática
  factory_id UUID NOT NULL REFERENCES factories(id),
  reason_id UUID NOT NULL REFERENCES downtime_reasons(id),
  custom_reason TEXT,                 -- quando motivo = "Outro"

  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration_sec INT GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (COALESCE(end_time, now()) - start_time))
  ) STORED,

  is_active BOOLEAN GENERATED ALWAYS AS (end_time IS NULL) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_downtimes_active ON downtimes(factory_id) WHERE end_time IS NULL;
CREATE INDEX idx_downtimes_cell_time ON downtimes(cell_id, start_time DESC);
```

## 10. downtime_reasons

```sql
CREATE TABLE downtime_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  label TEXT NOT NULL,
  code TEXT NOT NULL,                 -- 'FALHA', 'FALTA_MAT', 'LIMPEZA', 'OUTRO'
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT DEFAULT 0,

  UNIQUE(factory_id, code)
);

-- Seed padrão
INSERT INTO downtime_reasons (factory_id, label, code, sort_order)
SELECT id, 'Falla de máquina', 'FALHA', 1 FROM factories
UNION ALL SELECT id, 'Falta de material', 'FALTA_MAT', 2 FROM factories
UNION ALL SELECT id, 'Limpieza', 'LIMPEZA', 3 FROM factories
UNION ALL SELECT id, 'Otro', 'OUTRO', 99 FROM factories;
```

## 11. access_logs

```sql
CREATE TABLE access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID REFERENCES operators(id),
  profile_id UUID REFERENCES profiles(id),
  factory_id UUID REFERENCES factories(id),
  device_fingerprint TEXT,
  ip_address INET,
  user_agent TEXT,
  action TEXT NOT NULL,               -- 'login', 'login_failed', 'logout', 'pin_reset'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_access_logs_operator ON access_logs(operator_id, created_at DESC);
```

## Função: calcular_oee

```sql
CREATE OR REPLACE FUNCTION calculate_oee(
  p_factory_id UUID,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
) RETURNS JSONB AS $$
DECLARE
  v_planned_time INT;      -- segundos planejados
  v_downtime INT;          -- segundos de parada
  v_operating_time INT;    -- tempo operando
  v_ideal_cycle INT;       -- ciclo ideal (média das células)
  v_total_qty INT;         -- quantidade total
  v_good_qty INT;          -- quantidade boa
  v_availability NUMERIC;
  v_performance NUMERIC;
  v_quality NUMERIC;
  v_oee NUMERIC;
BEGIN
  -- Tempo planejado: duração do período
  v_planned_time := EXTRACT(EPOCH FROM (p_end - p_start));

  -- Paradas no período (exceto < 5 min de tolerância)
  SELECT COALESCE(SUM(duration_sec), 0) INTO v_downtime
  FROM downtimes
  WHERE factory_id = p_factory_id
    AND start_time >= p_start AND start_time < p_end
    AND duration_sec >= 300;  -- tolerância 5 min

  v_operating_time := v_planned_time - v_downtime;

  -- Ciclo ideal: média ponderada das células usadas no período
  SELECT AVG(c.ideal_cycle_time) INTO v_ideal_cycle
  FROM production_records pr
  JOIN cells c ON c.id = pr.cell_id
  WHERE pr.factory_id = p_factory_id
    AND pr.start_time >= p_start AND pr.start_time < p_end;

  v_ideal_cycle := COALESCE(v_ideal_cycle, 900);

  -- Quantidades
  SELECT 
    COALESCE(SUM(quantity), 0),
    COALESCE(SUM(quantity) FILTER (WHERE NOT needs_review), 0)
  INTO v_total_qty, v_good_qty
  FROM production_records
  WHERE factory_id = p_factory_id
    AND start_time >= p_start AND start_time < p_end
    AND end_time IS NOT NULL;

  -- Cálculos (proteção contra divisão por zero)
  v_availability := CASE WHEN v_planned_time > 0 
    THEN v_operating_time::NUMERIC / v_planned_time ELSE 0 END;

  v_performance := CASE WHEN v_operating_time > 0 
    THEN (v_ideal_cycle * v_total_qty)::NUMERIC / v_operating_time ELSE 0 END;

  v_quality := CASE WHEN v_total_qty > 0 
    THEN v_good_qty::NUMERIC / v_total_qty ELSE 0 END;

  v_oee := v_availability * v_performance * v_quality;

  RETURN jsonb_build_object(
    'oee', ROUND(v_oee, 4),
    'availability', ROUND(v_availability, 4),
    'performance', ROUND(v_performance, 4),
    'quality', ROUND(v_quality, 4),
    'planned_time_sec', v_planned_time,
    'downtime_sec', v_downtime,
    'operating_time_sec', v_operating_time,
    'total_quantity', v_total_qty,
    'good_quantity', v_good_qty
  );
END;
$$ LANGUAGE plpgsql STABLE;
```

## updated_at automático

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar em todas as tabelas com updated_at
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['factories','profiles','operators','cells','devices','production_records']
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', t, t);
  END LOOP;
END $$;
```

*Próximo documento: `02-AUTHENTICATION-SECURITY.md`*


## piece_cycle_observations (ciclos observados)

```sql
CREATE TABLE piece_cycle_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Contexto
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  piece_id UUID REFERENCES pieces(id),
  operator_id UUID REFERENCES profiles(id),
  session_id UUID,
  program_version_id UUID,

  -- Tempos
  production_start_at TIMESTAMPTZ,        -- quando a peça começou
  production_end_at TIMESTAMPTZ,           -- quando a peça terminou
  production_duration_seconds INTEGER,     -- duração da fabricação

  interval_start_at TIMESTAMPTZ,           -- fim da peça anterior
  interval_end_at TIMESTAMPTZ,             -- início desta peça
  interval_duration_seconds INTEGER,       -- tempo entre peças (preparação)

  -- Classificação
  is_valid_for_baseline BOOLEAN NOT NULL DEFAULT true,  -- pode atualizar referência?
  invalid_reason VARCHAR(50),              -- 'breakdown', 'intentional_stop', 'material_low', 'maintenance', 'incomplete'

  -- Fonte
  source VARCHAR(20) NOT NULL DEFAULT 'manual',  -- 'manual', 'automatic', 'system'

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE piece_cycle_observations IS 'Cada ciclo observado — separa tempo de produção de tempo de espera entre peças';

ALTER TABLE piece_cycle_observations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_observations" ON piece_cycle_observations
  FOR SELECT USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA','SUPERVISOR')
    AND factory_id = get_user_factory()
  );

CREATE INDEX idx_observations_piece ON piece_cycle_observations(piece_id, robot_id, created_at DESC);
```

## anomaly_baselines (referências aprendidas)

```sql
CREATE TABLE anomaly_baselines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Chave de contexto
  robot_id UUID REFERENCES robots(id),
  piece_id UUID REFERENCES pieces(id),
  program_version_id UUID,
  process_config_hash VARCHAR(64),         -- hash da configuração do processo

  -- Referência calculada
  baseline_type VARCHAR(20) NOT NULL DEFAULT 'provisional',  -- 'provisional', 'stabilized', 'adaptative'
  median_seconds INTEGER NOT NULL,          -- mediana dos últimos N ciclos
  min_seconds INTEGER NOT NULL,             -- menor tempo válido
  max_seconds INTEGER NOT NULL,             -- maior tempo válido
  std_dev_seconds DECIMAL(8,2),             -- desvio padrão
  sample_size INTEGER NOT NULL,             -- quantos ciclos compõem a referência
  confidence_level DECIMAL(3,2),            -- 0.00 a 1.00 — nível de confiança

  -- Tolerância
  tolerance_seconds INTEGER NOT NULL DEFAULT 900,  -- 15 min default

  -- Controle de versão
  version INTEGER NOT NULL DEFAULT 1,
  previous_baseline_id UUID REFERENCES anomaly_baselines(id),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until TIMESTAMPTZ,

  -- Metadados
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, robot_id, piece_id, program_version_id, version)
);

COMMENT ON TABLE anomaly_baselines IS 'Referências de tempo aprendidas — com versionamento e nível de confiança';

ALTER TABLE anomaly_baselines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_baselines" ON anomaly_baselines
  FOR ALL USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA')
    AND factory_id = get_user_factory()
  );

CREATE INDEX idx_baselines_context ON anomaly_baselines(robot_id, piece_id, baseline_type);
```

## piece_anomaly_config (configuração de anomalia por peça)

```sql
CREATE TABLE piece_anomaly_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL REFERENCES pieces(id),

  min_ciclos_aprendizado INTEGER NOT NULL DEFAULT 10,
  tolerancia_minutos INTEGER NOT NULL DEFAULT 15,
  percentil_inferior DECIMAL(3,1) NOT NULL DEFAULT 10.0,
  percentil_superior DECIMAL(3,1) NOT NULL DEFAULT 90.0,

  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id)
);

COMMENT ON TABLE piece_anomaly_config IS 'Configuração de detecção de anomalia por peça';

ALTER TABLE piece_anomaly_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_config" ON piece_anomaly_config
  FOR ALL USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA')
    AND factory_id = get_user_factory()
  );
```

## anomaly_alerts (alertas de parada inusual)

```sql
CREATE TABLE anomaly_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  table_id UUID REFERENCES cells(id),
  table_name VARCHAR(50),
  piece_id UUID REFERENCES pieces(id),
  piece_name VARCHAR(100),
  operator_id UUID REFERENCES profiles(id),
  operator_matricula VARCHAR(10),

  -- Detecção
  last_piece_at TIMESTAMPTZ NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  elapsed_minutes INTEGER NOT NULL,
  normal_range_min DECIMAL(5,2) NOT NULL,
  normal_range_max DECIMAL(5,2) NOT NULL,
  threshold_minutes INTEGER NOT NULL,

  -- Resposta do operário
  status VARCHAR(30) NOT NULL DEFAULT 'pending_response' 
    CHECK (status IN (
      'pending_response',      -- aguardando operário responder
      'pending_analysis',      -- operário respondeu NÃO, aguardando validação humana
      'validated_normal',      -- Chefe/OWNER validou como normal
      'excluded_from_reference', -- excluída da referência (avaria ou validação)
      'false_positive'         -- falso positivo confirmado
    )),
  responded_at TIMESTAMPTZ,
  response_time_minutes INTEGER,
  reason VARCHAR(50),
  details TEXT,

  -- Validação humana (só pra pending_analysis)
  validated_by UUID REFERENCES profiles(id),
  validated_at TIMESTAMPTZ,
  validation_notes TEXT,

  -- Retomada
  resumed_at TIMESTAMPTZ,
  total_downtime_minutes INTEGER,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE anomaly_alerts IS 'Alertas de parada inusual detectados automaticamente';

ALTER TABLE anomaly_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "op_own_alerts" ON anomaly_alerts
  FOR SELECT USING (auth.uid() = operator_id);

CREATE POLICY "admin_all" ON anomaly_alerts
  FOR ALL USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA','SUPERVISOR')
    AND factory_id = get_user_factory()
  );

CREATE INDEX idx_anomaly_status ON anomaly_alerts(status, factory_id);
CREATE INDEX idx_anomaly_detected ON anomaly_alerts(detected_at DESC);
```


---

## Produtos, Etapas e Componentes (Módulo de Falta de Material)

> Ver `02-experience/11-FALTA-MATERIAL.md` pra fluxo completo.

```sql
-- ═══════════════════════════════════════════════════════════
-- PRODUTOS (peças completas)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,
  description TEXT,
  photo_url TEXT NOT NULL,
  production_goal INTEGER,
  deadline DATE,

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- ETAPAS DE FABRICAÇÃO
-- SEM robô (moldes mudam de máquina) — SEM mesa (contexto de operação)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE product_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  stage_order INTEGER NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT NOT NULL,

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(product_id, stage_order),
  UNIQUE(product_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- COMPONENTES (materiais individuais)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,
  photo_url TEXT NOT NULL,
  position_hint VARCHAR(100),
  internal_code VARCHAR(50),

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- VÍNCULO N:N — ETAPA ↔ COMPONENTE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE stage_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  stage_id UUID NOT NULL REFERENCES product_stages(id) ON DELETE CASCADE,
  component_id UUID NOT NULL REFERENCES components(id),

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(stage_id, component_id)
);

-- ═══════════════════════════════════════════════════════════
-- EVENTOS DE FALTA DE MATERIAL — ALERTAS PROGRESSIVOS
-- Nível 1: running_low | Nível 2: urgent_restock | Nível 3: critical_stop
-- Cada nível = evento independente + notificação própria
-- ═══════════════════════════════════════════════════════════
CREATE TYPE material_shortage_level AS ENUM (
  'running_low',
  'urgent_restock',
  'critical_stop'
);

CREATE TABLE material_shortage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  operator_id UUID NOT NULL REFERENCES profiles(id),

  product_id UUID NOT NULL REFERENCES products(id),
  stage_id UUID NOT NULL REFERENCES product_stages(id),
  component_id UUID NOT NULL REFERENCES components(id),

  level material_shortage_level NOT NULL,

  event_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  photo_url TEXT,
  notes TEXT,

  acknowledged_by UUID REFERENCES profiles(id),
  acknowledged_at TIMESTAMPTZ,

  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES profiles(id),
  resolution_notes TEXT,

  resolution_minutes INTEGER GENERATED ALWAYS AS (
    CASE WHEN resolved_at IS NOT NULL
      THEN EXTRACT(EPOCH FROM (resolved_at - event_at)) / 60
      ELSE NULL END
  ) STORED,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE components ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_shortage_events ENABLE ROW LEVEL SECURITY;

-- Leitura: todos os roles da fábrica
CREATE POLICY "products_select" ON products
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "stages_select" ON product_stages
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "components_select" ON components
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "stage_components_select" ON stage_components
  FOR SELECT USING (factory_id = get_user_factory());

-- Criação: qualquer um (decisão owner — operadores criam peças)
CREATE POLICY "products_insert" ON products
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "stages_insert" ON product_stages
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "components_insert" ON components
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "stage_components_insert" ON stage_components
  FOR INSERT WITH CHECK (factory_id = get_user_factory());

-- Edição: qualquer um
CREATE POLICY "products_update" ON products
  FOR UPDATE USING (factory_id = get_user_factory());
CREATE POLICY "stages_update" ON product_stages
  FOR UPDATE USING (factory_id = get_user_factory());
CREATE POLICY "components_update" ON components
  FOR UPDATE USING (factory_id = get_user_factory());

-- Eventos de falta: operador insere, todos leem
CREATE POLICY "shortage_events_insert" ON material_shortage_events
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );
CREATE POLICY "shortage_events_select" ON material_shortage_events
  FOR SELECT USING (factory_id = get_user_factory());

-- Índices
CREATE INDEX idx_stages_product ON product_stages(product_id, stage_order);
CREATE INDEX idx_stage_components_stage ON stage_components(stage_id);
CREATE INDEX idx_stage_components_component ON stage_components(component_id);
CREATE INDEX idx_shortage_events_component ON material_shortage_events(component_id, event_at DESC);
CREATE INDEX idx_shortage_events_level ON material_shortage_events(level, event_at DESC);
CREATE INDEX idx_shortage_events_date ON material_shortage_events(event_at DESC);
```


---

## Pedido Colaborativo de Reposição

> Ver `02-experience/11-FALTA-MATERIAL.md` seção 12.

```sql
-- Pedidos colaborativos de reposição
CREATE TABLE restock_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  shortage_event_id UUID NOT NULL REFERENCES material_shortage_events(id),

  accepted_by UUID REFERENCES profiles(id),
  accepted_at TIMESTAMPTZ,

  status VARCHAR(20) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','accepted','completed','cancelled')),

  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES profiles(id),

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE restock_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "restock_select" ON restock_requests
  FOR SELECT USING (factory_id = get_user_factory());

CREATE POLICY "restock_accept" ON restock_requests
  FOR UPDATE USING (
    factory_id = get_user_factory()
    AND status = 'open'
  );

CREATE INDEX idx_restock_event ON restock_requests(shortage_event_id);
CREATE INDEX idx_restock_status ON restock_requests(status, factory_id);
```

---

## Assistência Técnica — Biblioteca de Problemas

> Ver `02-experience/13-ASSISTENCIA-TECNICA.md` (spec aprovada owner 2026-12-25).
> Modelo oficial do módulo: **Problema** (biblioteca, por fábrica+robô+mesa) /
> **Ocorrência** (cada repetição, com snapshot) / **Atendimento** (1:1 com ocorrência).
> Substitui o draft `maintenance_requests` (Modo Rolê) — relação documentada na spec.

```sql
-- 1. BIBLIOTECA — problemas conhecidos por máquina
CREATE TABLE technical_problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  description TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- SEM UNIQUE em description (decisão 7): busca de semelhantes + aviso de
-- duplicado exato com confirmação; entrada distinta permitida quando a falha
-- for realmente diferente.
COMMENT ON TABLE technical_problems IS
  'Biblioteca de problemas: entrada reutilizavel por fabrica + robo + mesa';

-- 2. OCORRENCIAS — cada vez que a falha acontece (regra do snapshot)
CREATE TABLE problem_occurrences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id UUID NOT NULL REFERENCES technical_problems(id),
  factory_id UUID NOT NULL REFERENCES factories(id),
  occurrence_number INT NOT NULL,              -- 1a, 2a, 3a... por problema
  description_snapshot TEXT NOT NULL,        -- fotografia da descricao no registro
  robot_id UUID REFERENCES robots(id),       -- snapshot da maquina
  table_id UUID REFERENCES cells(id),          -- snapshot da mesa
  reported_by UUID NOT NULL REFERENCES profiles(id),
  reported_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status VARCHAR(20) NOT NULL DEFAULT 'aberto'
    CHECK (status IN ('aberto','em_atendimento','resolvido')),
  closed_by UUID REFERENCES profiles(id),
  closed_by_role VARCHAR(20)
    CHECK (closed_by_role IN ('MANTIMENTO','SOLICITANTE')),
  closed_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (problem_id, occurrence_number)     -- atribuido atomicamente pela RPC
);
COMMENT ON COLUMN problem_occurrences.description_snapshot IS
  'Regra do snapshot: edicoes futuras na biblioteca nao reescrevem o historico';

-- 3. ATENDIMENTOS — intervencao do MANTIMENTO (1:1 com ocorrencia)
CREATE TABLE assistance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  occurrence_id UUID NOT NULL UNIQUE REFERENCES problem_occurrences(id),
  factory_id UUID NOT NULL REFERENCES factories(id),
  accepted_by UUID NOT NULL REFERENCES profiles(id),  -- responsavel identificado
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),     -- inicio da assistencia
  ended_at TIMESTAMPTZ,                                -- fim da assistencia
  closed_by UUID REFERENCES profiles(id),
  closed_by_role VARCHAR(20)
    CHECK (closed_by_role IN ('MANTIMENTO','SOLICITANTE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: leitura por escopo de fabrica (helpers da Fase B)
ALTER TABLE technical_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE problem_occurrences ENABLE ROW LEVEL SECURITY;
ALTER TABLE assistance_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "problems_select" ON technical_problems
  FOR SELECT USING (factory_id = auth.user_factory());
CREATE POLICY "occurrences_select" ON problem_occurrences
  FOR SELECT USING (factory_id = auth.user_factory());
CREATE POLICY "assist_select" ON assistance_sessions
  FOR SELECT USING (factory_id = auth.user_factory());

-- Escrita EXCLUSIVA via RPC (mesmo padrao de restock_requests)
REVOKE INSERT, UPDATE, DELETE ON technical_problems
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE INSERT, UPDATE, DELETE ON problem_occurrences
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE INSERT, UPDATE, DELETE ON assistance_sessions
  FROM PUBLIC, anon, authenticated, service_role;

-- RPC: registrar ocorrencia (cria problema novo ou reutiliza existente)
CREATE OR REPLACE FUNCTION public.report_occurrence(
  p_problem_id UUID,      -- NULL = criar problema novo na biblioteca
  p_description TEXT,     -- obrigatorio se p_problem_id IS NULL
  p_robot_id UUID,
  p_table_id UUID
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user_id UUID; v_factory_id UUID; v_role TEXT;
  v_problem_id UUID; v_number INT; v_occurrence_id UUID;
  v_problem RECORD;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Nao autenticado');
  END IF;
  v_factory_id := auth.user_factory();
  IF v_factory_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem fabrica ativa');
  END IF;
  -- Decisao 1: somente estes papéis abrem ocorrencia
  v_role := auth.user_role();
  IF v_role NOT IN ('OPERARIO','SOLDADOR','CHEFE_FABRICA','OWNER') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Papel nao autorizado');
  END IF;

  IF p_problem_id IS NOT NULL THEN
    -- Reutilizar: trava a entrada da biblioteca e valida fabrica + maquina
    SELECT * INTO v_problem FROM public.technical_problems
     WHERE id = p_problem_id AND factory_id = v_factory_id
     FOR UPDATE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('success', false, 'error', 'Problema nao encontrado');
    END IF;
    -- Decisao 2: a maquina informada deve corresponder EXATAMENTE a entrada da
    -- biblioteca. IS DISTINCT FROM sem guarda IS NOT NULL: NULL so corresponde a
    -- NULL — nao e permitido omitir identificadores na reutilizacao
    IF p_robot_id IS DISTINCT FROM v_problem.robot_id
       OR p_table_id IS DISTINCT FROM v_problem.table_id THEN
      RETURN jsonb_build_object('success', false, 'error', 'Maquina nao corresponde ao problema selecionado');
    END IF;
    v_problem_id := p_problem_id;
  ELSE
    IF p_description IS NULL OR btrim(p_description) = '' THEN
      RETURN jsonb_build_object('success', false, 'error', 'Descricao obrigatoria');
    END IF;
    INSERT INTO public.technical_problems
      (factory_id, robot_id, table_id, description, created_by)
    VALUES (v_factory_id, p_robot_id, p_table_id, btrim(p_description), v_user_id)
    RETURNING id INTO v_problem_id;
  END IF;

  -- Ocorrencia com snapshot + numero sequencial atomico por problema.
  -- Lock de concorrencia: a linha de technical_problems ja esta travada (FOR UPDATE
  -- acima); o MAX() agregado NAO aceita FOR UPDATE (erro de sintaxe no PostgreSQL).
  PERFORM 1 FROM public.technical_problems
   WHERE id = v_problem_id FOR UPDATE;

  SELECT COALESCE(MAX(occurrence_number), 0) + 1 INTO v_number
    FROM public.problem_occurrences
   WHERE problem_id = v_problem_id;

  INSERT INTO public.problem_occurrences
    (problem_id, factory_id, occurrence_number, description_snapshot,
     robot_id, table_id, reported_by)
  SELECT v_problem_id, v_factory_id, v_number,
         tp.description, tp.robot_id, tp.table_id, v_user_id
    FROM public.technical_problems tp
   WHERE tp.id = v_problem_id
  RETURNING id INTO v_occurrence_id;

  -- Notificacao ao MANTIMENTO (decisao 5) via sistema de notificacoes
  PERFORM public.notify_maintenance(v_factory_id, v_occurrence_id);

  RETURN jsonb_build_object('success', true,
    'occurrence_id', v_occurrence_id,
    'problem_id', v_problem_id,
    'occurrence_number', v_number);
END; $$;

-- RPC: MANTIMENTO aceita -> vira responsavel, inicio registrado
CREATE OR REPLACE FUNCTION public.accept_assistance(p_occurrence_id UUID)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user_id UUID; v_factory_id UUID; v_role TEXT;
  v_occurrence RECORD;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Nao autenticado');
  END IF;
  v_factory_id := auth.user_factory();
  IF v_factory_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem fabrica ativa');
  END IF;
  IF auth.user_role() IS DISTINCT FROM 'MANTIMENTO' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Apenas MANTIMENTO aceita');
  END IF;

  SELECT * INTO v_occurrence FROM public.problem_occurrences
   WHERE id = p_occurrence_id AND factory_id = v_factory_id
     FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Ocorrencia nao encontrada');
  END IF;
  IF v_occurrence.status IS DISTINCT FROM 'aberto' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Ocorrencia ja em atendimento ou resolvida');
  END IF;

  -- 1 ocorrencia = 1 atendimento (UNIQUE em occurrence_id): corrida perdida falha aqui
  INSERT INTO public.assistance_sessions
    (occurrence_id, factory_id, accepted_by)
  VALUES (v_occurrence.id, v_factory_id, v_user_id);

  UPDATE public.problem_occurrences
     SET status = 'em_atendimento'
   WHERE id = v_occurrence.id;

  -- Notificacao ao solicitante (decisao 5)
  PERFORM public.notify_user(v_occurrence.reported_by, v_occurrence.id);

  RETURN jsonb_build_object('success', true,
    'occurrence_id', v_occurrence.id, 'accepted_by', v_user_id);
END; $$;

-- RPC: encerramento por MANTIMENTO ou pelo solicitante (decisao 4)
CREATE OR REPLACE FUNCTION public.close_assistance(
  p_occurrence_id UUID,
  p_notes TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user_id UUID; v_factory_id UUID; v_role TEXT; v_close_role TEXT;
  v_occurrence RECORD;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Nao autenticado');
  END IF;
  v_factory_id := auth.user_factory();
  IF v_factory_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem fabrica ativa');
  END IF;

  SELECT * INTO v_occurrence FROM public.problem_occurrences
   WHERE id = p_occurrence_id AND factory_id = v_factory_id
     FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Ocorrencia nao encontrada');
  END IF;
  IF v_occurrence.status IS DISTINCT FROM 'em_atendimento' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem atendimento em andamento');
  END IF;

  -- Quem pode encerrar: MANTIMENTO ou o proprio solicitante
  v_role := auth.user_role();
  IF v_role = 'MANTIMENTO' THEN
    v_close_role := 'MANTIMENTO';
  ELSIF v_user_id = v_occurrence.reported_by THEN
    v_close_role := 'SOLICITANTE';
  ELSE
    RETURN jsonb_build_object('success', false, 'error', 'Sem permissao para encerrar');
  END IF;

  -- Transacao unica: fim do atendimento + fechamento da ocorrencia
  UPDATE public.assistance_sessions
     SET ended_at = now(),
         closed_by = v_user_id,
         closed_by_role = v_close_role
   WHERE occurrence_id = v_occurrence.id;

  UPDATE public.problem_occurrences
     SET status = 'resolvido',
         closed_by = v_user_id,
         closed_by_role = v_close_role,
         closed_at = now(),
         resolution_notes = p_notes
   WHERE id = v_occurrence.id;

  RETURN jsonb_build_object('success', true,
    'occurrence_id', v_occurrence.id, 'closed_by_role', v_close_role);
END; $$;

-- Busca de problemas semelhantes (decisao 7) — SECURITY INVOKER, respeita RLS
CREATE OR REPLACE FUNCTION public.search_similar_problems(
  p_robot_id UUID,
  p_table_id UUID,
  p_query TEXT
) RETURNS TABLE (
  id UUID,
  description TEXT,
  occurrence_count BIGINT
)
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  SELECT tp.id, tp.description, COUNT(po.id) AS occurrence_count
    FROM public.technical_problems tp
    LEFT JOIN public.problem_occurrences po ON po.problem_id = tp.id
   WHERE tp.factory_id = auth.user_factory()
     AND tp.robot_id IS NOT DISTINCT FROM p_robot_id
     AND tp.table_id IS NOT DISTINCT FROM p_table_id
     AND tp.description ILIKE '%' || btrim(p_query) || '%'
   GROUP BY tp.id, tp.description
   ORDER BY occurrence_count DESC, tp.updated_at DESC
   LIMIT 10;
$$;

-- Dono e permissoes (padrao Fase B)
ALTER FUNCTION public.report_occurrence(UUID, TEXT, UUID, UUID) OWNER TO app_runtime;
ALTER FUNCTION public.accept_assistance(UUID) OWNER TO app_runtime;
ALTER FUNCTION public.close_assistance(UUID, TEXT) OWNER TO app_runtime;
ALTER FUNCTION public.search_similar_problems(UUID, UUID, TEXT) OWNER TO app_runtime;

REVOKE EXECUTE ON FUNCTION public.report_occurrence(UUID, TEXT, UUID, UUID)
  FROM PUBLIC, anon, service_role;
REVOKE EXECUTE ON FUNCTION public.accept_assistance(UUID)
  FROM PUBLIC, anon, service_role;
REVOKE EXECUTE ON FUNCTION public.close_assistance(UUID, TEXT)
  FROM PUBLIC, anon, service_role;

GRANT EXECUTE ON FUNCTION public.report_occurrence(UUID, TEXT, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_assistance(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.close_assistance(UUID, TEXT) TO authenticated;
-- search_similar_problems: visivel pra authenticated (SECURITY INVOKER)
GRANT EXECUTE ON FUNCTION public.search_similar_problems(UUID, UUID, TEXT) TO authenticated;

CREATE INDEX idx_problems_machine ON technical_problems(factory_id, robot_id, table_id);
CREATE INDEX idx_problems_search ON technical_problems(factory_id) INCLUDE (description);
CREATE INDEX idx_occurrences_problem ON problem_occurrences(problem_id, reported_at DESC);
CREATE INDEX idx_occurrences_status ON problem_occurrences(status, factory_id);
CREATE INDEX idx_assist_occurrence ON assistance_sessions(occurrence_id);

-- Realtime (Postgres Changes): eventos publicados pelo backend; clientes recebem
-- alteracoes sem refresh. A RLS por fabrica aplica tambem nas entregas Realtime
-- (usuarios da fabrica B nao recebem eventos da fabrica A).
ALTER PUBLICATION supabase_realtime ADD TABLE technical_problems;
ALTER PUBLICATION supabase_realtime ADD TABLE problem_occurrences;
ALTER PUBLICATION supabase_realtime ADD TABLE assistance_sessions;
```

> **Notificações (decisão 5):** `notify_maintenance` / `notify_user` representam o
> mecanismo de notificações do sistema (mesmo canal do Grupo 10 do TEST-PLAN). O MVP
> usa o mecanismo existente; não cria infra nova.
>
> **Visibilidade em tempo real (correção da decisão 5, 2026-12-25):** OWNER e
> CHEFE_FABRICA acompanham **todos os eventos da fábrica** em tempo real. **Mecanismo
> concreto (MVP): Postgres Changes** — as tabelas entram na publicação
> `supabase_realtime` (comando acima) e o painel recebe as alterações sem refresh.
> A RLS por fábrica aplica também nas entregas Realtime. **Regra transversal:** as
> tabelas dos demais módulos (produção, reposição, anomalias) seguem o mesmo padrão
> ao entrarem no MVP.
>
> **Histórico preservado:** nenhuma operação UPDATE/DELETE é oferecida sobre
> `problem_occurrences` e `assistance_sessions` — repetição sempre cria nova ocorrência.
