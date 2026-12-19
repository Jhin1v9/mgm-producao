-- TASUKETE ROBOTS — Schema PostgreSQL Completo
-- Criado em 2026-12-19

-- Extensão para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- USUÁRIOS & PERMISSÕES
-- ==========================================
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    pin VARCHAR(4) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('operario', 'supervisor', 'admin')),
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- ROBÔS
-- ==========================================
CREATE TABLE IF NOT EXISTS robos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(50) NOT NULL UNIQUE,
    modelo VARCHAR(50),
    area VARCHAR(50),
    ip_address VARCHAR(15),
    ativo BOOLEAN DEFAULT true
);

-- ==========================================
-- MESAS
-- ==========================================
CREATE TABLE IF NOT EXISTS mesas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao VARCHAR(100)
);

-- ==========================================
-- RELAÇÃO ROBÔ-MESA (um robô serve várias mesas)
-- ==========================================
CREATE TABLE IF NOT EXISTS robo_mesa (
    robo_id UUID REFERENCES robos(id),
    mesa_id UUID REFERENCES mesas(id),
    ativo BOOLEAN DEFAULT true,
    PRIMARY KEY (robo_id, mesa_id)
);

-- ==========================================
-- PEÇAS (ARSENAL)
-- ==========================================
CREATE TABLE IF NOT EXISTS pecas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL,
    codigo VARCHAR(50),
    foto_url VARCHAR(255),
    meta INT DEFAULT 0,
    pontos JSONB DEFAULT '[]',
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES usuarios(id)
);

-- ==========================================
-- PROGRAMAS FANUC (.TP)
-- ==========================================
CREATE TABLE IF NOT EXISTS programas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    peca_id UUID REFERENCES pecas(id),
    robo_id UUID REFERENCES robos(id),
    nome_arquivo VARCHAR(100) NOT NULL,
    versao INTEGER DEFAULT 1,
    conteudo_original TEXT,
    data_importacao TIMESTAMPTZ DEFAULT NOW(),
    importado_por UUID REFERENCES usuarios(id)
);

-- ==========================================
-- PONTOS DO PROGRAMA (extraídos do parser)
-- ==========================================
CREATE TABLE IF NOT EXISTS pontos_programa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    programa_id UUID REFERENCES programas(id),
    linha_inicio INTEGER NOT NULL,
    linha_fim INTEGER,
    tipo VARCHAR(20) NOT NULL,
    nome VARCHAR(100),
    schedule INTEGER,
    parametros JSONB,
    ordem INTEGER
);

-- ==========================================
-- PRODUÇÃO (registro de cada peça)
-- ==========================================
CREATE TABLE IF NOT EXISTS producao (
    id UUID PRIMARY KEY,
    peca_id UUID REFERENCES pecas(id),
    robo_id UUID REFERENCES robos(id),
    mesa_id UUID REFERENCES mesas(id),
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('boa', 'defeito', 'retrabalho', 'parada')),
    foto_url VARCHAR(255),
    ponto VARCHAR(120),
    motivo VARCHAR(50),
    comentario TEXT,
    turno VARCHAR(20),
    dia DATE NOT NULL,
    ts TIMESTAMPTZ NOT NULL,
    recebido_em TIMESTAMPTZ DEFAULT NOW(),
    operador_id UUID REFERENCES usuarios(id),
    sync_status VARCHAR(20) DEFAULT 'sincronizado'
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_producao_dia ON producao(dia);
CREATE INDEX IF NOT EXISTS idx_producao_tipo ON producao(tipo);
CREATE INDEX IF NOT EXISTS idx_producao_peca ON producao(peca_id);
CREATE INDEX IF NOT EXISTS idx_producao_robo ON producao(robo_id);
CREATE INDEX IF NOT EXISTS idx_producao_mesa ON producao(mesa_id);
CREATE INDEX IF NOT EXISTS idx_producao_operador ON producao(operador_id);

-- ==========================================
-- METAS DIÁRIAS
-- ==========================================
CREATE TABLE IF NOT EXISTS metas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data DATE NOT NULL,
    peca_id UUID REFERENCES pecas(id),
    robo_id UUID REFERENCES robos(id),
    mesa_id UUID REFERENCES mesas(id),
    quantidade INTEGER NOT NULL,
    turno VARCHAR(20),
    UNIQUE(data, peca_id, robo_id, mesa_id, turno)
);

-- ==========================================
-- PARADAS (downtime)
-- ==========================================
CREATE TABLE IF NOT EXISTS paradas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    robo_id UUID REFERENCES robos(id),
    mesa_id UUID REFERENCES mesas(id),
    motivo VARCHAR(50) NOT NULL,
    inicio TIMESTAMPTZ NOT NULL,
    fim TIMESTAMPTZ,
    duracao_minutos INTEGER,
    comentario TEXT,
    turno VARCHAR(20),
    operador_id UUID REFERENCES usuarios(id),
    sync_status VARCHAR(20) DEFAULT 'sincronizado'
);

-- ==========================================
-- MOTIVOS DE PARADA (customizáveis)
-- ==========================================
CREATE TABLE IF NOT EXISTS motivos_parada (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    icone VARCHAR(50),
    cor VARCHAR(7) DEFAULT '#dc2626',
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Motivos padrão
INSERT INTO motivos_parada (nome, icone, cor) VALUES
    ('Ajuste de pontos', 'wrench', '#f59e0b'),
    ('Manutenção robô', 'settings', '#dc2626'),
    ('Falta de material', 'package', '#3b82f6'),
    ('Limpeza', 'brush', '#10b981'),
    ('Teste/ensaio', 'flask', '#8b5cf6'),
    ('Fio da solda enrolou', 'alert', '#ef4444'),
    ('Tocha desgastada', 'tool', '#f97316'),
    ('Outro', 'help', '#6b7280')
ON CONFLICT (nome) DO NOTHING;

-- ==========================================
-- AJUSTES NO PROGRAMA (histórico do programador)
-- ==========================================
CREATE TABLE IF NOT EXISTS ajustes_programa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    programa_id UUID REFERENCES programas(id),
    ponto_id UUID REFERENCES pontos_programa(id),
    tipo_ajuste VARCHAR(100),
    valor_anterior VARCHAR(100),
    valor_novo VARCHAR(100),
    motivo TEXT,
    efetivo BOOLEAN,
    ajustado_por UUID REFERENCES usuarios(id),
    data_ajuste TIMESTAMPTZ DEFAULT NOW(),
    data_avaliacao TIMESTAMPTZ
);

-- ==========================================
-- SESSÕES (quem está logado em qual mesa)
-- ==========================================
CREATE TABLE IF NOT EXISTS sessoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES usuarios(id),
    mesa_id UUID REFERENCES mesas(id),
    robo_id UUID REFERENCES robos(id),
    peca_id UUID REFERENCES pecas(id),
    inicio TIMESTAMPTZ DEFAULT NOW(),
    fim TIMESTAMPTZ,
    ativo BOOLEAN DEFAULT true
);

-- ==========================================
-- NOTIFICAÇÕES (histórico de alertas)
-- ==========================================
CREATE TABLE IF NOT EXISTS notificacoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo VARCHAR(50) NOT NULL,
    titulo VARCHAR(100) NOT NULL,
    corpo TEXT,
    dados JSONB,
    enviado_em TIMESTAMPTZ DEFAULT NOW(),
    lido BOOLEAN DEFAULT false
);

-- ==========================================
-- VIEWS ÚTEIS
-- ==========================================

-- View: Status atual das mesas
CREATE OR REPLACE VIEW view_status_mesas AS
SELECT 
    m.id AS mesa_id,
    m.nome AS mesa_nome,
    r.id AS robo_id,
    r.nome AS robo_nome,
    r.modelo AS robo_modelo,
    s.usuario_id,
    u.nome AS operador_nome,
    s.peca_id,
    p.nome AS peca_nome,
    s.inicio AS sessao_inicio,
    CASE 
        WHEN s.id IS NULL THEN 'offline'
        WHEN EXISTS (
            SELECT 1 FROM paradas pa 
            WHERE pa.mesa_id = m.id AND pa.fim IS NULL
        ) THEN 'parada'
        ELSE 'produzindo'
    END AS status
FROM mesas m
LEFT JOIN robo_mesa rm ON m.id = rm.mesa_id AND rm.ativo = true
LEFT JOIN robos r ON rm.robo_id = r.id
LEFT JOIN sessoes s ON m.id = s.mesa_id AND s.ativo = true
LEFT JOIN usuarios u ON s.usuario_id = u.id
LEFT JOIN pecas p ON s.peca_id = p.id;

-- View: Produção do dia
CREATE OR REPLACE VIEW view_producao_dia AS
SELECT 
    dia,
    mesa_id,
    m.nome AS mesa_nome,
    peca_id,
    p.nome AS peca_nome,
    COUNT(*) FILTER (WHERE tipo = 'boa') AS boas,
    COUNT(*) FILTER (WHERE tipo = 'defeito') AS defeitos,
    COUNT(*) FILTER (WHERE tipo = 'retrabalho') AS retrabalhos,
    COUNT(*) AS total
FROM producao pr
LEFT JOIN mesas m ON pr.mesa_id = m.id
LEFT JOIN pecas p ON pr.peca_id = p.id
GROUP BY dia, mesa_id, m.nome, peca_id, p.nome;

-- View: Paradas ativas
CREATE OR REPLACE VIEW view_paradas_ativas AS
SELECT 
    pa.id,
    pa.mesa_id,
    m.nome AS mesa_nome,
    pa.robo_id,
    r.nome AS robo_nome,
    pa.motivo,
    pa.inicio,
    EXTRACT(EPOCH FROM (NOW() - pa.inicio))/60 AS duracao_minutos,
    u.nome AS operador_nome
FROM paradas pa
LEFT JOIN mesas m ON pa.mesa_id = m.id
LEFT JOIN robos r ON pa.robo_id = r.id
LEFT JOIN usuarios u ON pa.operador_id = u.id
WHERE pa.fim IS NULL;

-- ==========================================
-- FUNÇÕES ÚTEIS
-- ==========================================

-- Função: Total de peças boas no dia
CREATE OR REPLACE FUNCTION total_boas_dia(data_dia DATE, mesa_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*) 
        FROM producao 
        WHERE dia = data_dia 
        AND mesa_id = mesa_uuid 
        AND tipo = 'boa'
    );
END;
$$ LANGUAGE plpgsql;

-- Função: Tempo de parada no dia (minutos)
CREATE OR REPLACE FUNCTION tempo_parada_dia(data_dia DATE, mesa_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COALESCE(SUM(duracao_minutos), 0)
        FROM paradas
        WHERE DATE(inicio) = data_dia
        AND mesa_id = mesa_uuid
    );
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- DADOS INICIAIS (SEEDS)
-- ==========================================

-- Robôs
INSERT INTO robos (nome, modelo, area) VALUES
    ('ROBÔ A', 'FANUC R-2000iA', 'Solda Uruá'),
    ('ROBÔ B', 'FANUC COMPACT 370', 'Solda Uruá')
ON CONFLICT (nome) DO NOTHING;

-- Mesas
INSERT INTO mesas (nome, descricao) VALUES
    ('MESA 1', 'Mesa de solda com fixadores vermelhos'),
    ('MESA 2', 'Mesa de solda com estrutura metálica'),
    ('MESA 3', 'Mesa de solda com equipamento COMPACT 370'),
    ('MESA 4', 'Mesa de solda com grades de segurança')
ON CONFLICT (nome) DO NOTHING;

-- Relação robô-mesa
INSERT INTO robo_mesa (robo_id, mesa_id)
SELECT r.id, m.id FROM robos r, mesas m
WHERE (r.nome = 'ROBÔ A' AND m.nome IN ('MESA 1', 'MESA 2'))
   OR (r.nome = 'ROBÔ B' AND m.nome IN ('MESA 3', 'MESA 4'))
ON CONFLICT DO NOTHING;

-- Usuário admin padrão
INSERT INTO usuarios (nome, pin, role) VALUES
    ('Admin', '0000', 'admin')
ON CONFLICT (pin) DO NOTHING;

COMMENT ON TABLE usuarios IS 'Usuários do sistema com PIN de 4 dígitos';
COMMENT ON TABLE robos IS 'Robôs FANUC da fábrica';
COMMENT ON TABLE mesas IS 'Mesas de trabalho';
COMMENT ON TABLE pecas IS 'Peças cadastradas no arsenal';
COMMENT ON TABLE producao IS 'Registro de produção (boas, defeitos, retrabalhos, paradas)';
COMMENT ON TABLE paradas IS 'Paradas de produção com motivo e duração';
COMMENT ON TABLE motivos_parada IS 'Motivos de parada customizáveis';
COMMENT ON TABLE sessoes IS 'Sessões ativas (quem está em qual mesa)';
COMMENT ON TABLE notificacoes IS 'Histórico de notificações enviadas';
