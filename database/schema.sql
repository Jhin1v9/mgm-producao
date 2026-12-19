-- Tasukete Robots — Schema PostgreSQL (Fase C)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(100) NOT NULL,
  pin VARCHAR(4) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('operario','supervisor','admin')),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE robos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(50) NOT NULL UNIQUE,
  modelo VARCHAR(50),
  area VARCHAR(50),
  ativo BOOLEAN DEFAULT true
);

CREATE TABLE mesas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE pecas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(100) NOT NULL,
  foto_url VARCHAR(255),
  meta INT DEFAULT 0,
  pontos JSONB DEFAULT '[]',
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE producao (
  id UUID PRIMARY KEY,             -- uuid_cliente vindo do tablet (anti-duplicata)
  peca_nome VARCHAR(100) NOT NULL,
  robo VARCHAR(50) NOT NULL,
  mesa VARCHAR(50) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('boa','defeito','retrabalho','parada')),
  foto_url VARCHAR(255),
  ponto VARCHAR(120),
  motivo VARCHAR(50),
  comentario TEXT,
  turno VARCHAR(20),
  dia DATE NOT NULL,
  ts TIMESTAMPTZ NOT NULL,          -- horario da producao no tablet
  recebido_em TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_prod_dia ON producao(dia);
CREATE INDEX idx_prod_tipo ON producao(tipo);

CREATE TABLE paradas (
  id UUID PRIMARY KEY,
  robo VARCHAR(50) NOT NULL,
  motivo VARCHAR(50) NOT NULL,
  comentario TEXT,
  turno VARCHAR(20),
  dia DATE NOT NULL,
  ts TIMESTAMPTZ NOT NULL
);

CREATE TABLE ajustes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  peca_nome VARCHAR(100) NOT NULL,
  ponto VARCHAR(120),
  descricao TEXT NOT NULL,
  efetivo BOOLEAN,                  -- NULL = nao avaliado
  created_at TIMESTAMPTZ DEFAULT NOW()
);
