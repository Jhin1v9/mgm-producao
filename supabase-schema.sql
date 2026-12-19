-- TASUKETE ROBOTS — Schema Supabase
-- Execute no SQL Editor do Supabase

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  matricula TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'operario' CHECK (role IN ('owner', 'admin', 'supervisor', 'operario')),
  nivel INTEGER DEFAULT 40,
  foto TEXT,
  ativo BOOLEAN DEFAULT true,
  device_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de produção
CREATE TABLE IF NOT EXISTS producao (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('boa', 'defeito', 'retrabalho', 'parada')),
  peca_id UUID REFERENCES pecas(id),
  peca_nome TEXT,
  robo TEXT,
  mesa TEXT,
  turno TEXT,
  user_id UUID REFERENCES usuarios(id),
  user_nome TEXT,
  foto TEXT,
  motivo TEXT,
  comentario TEXT,
  ponto TEXT,
  dia DATE DEFAULT CURRENT_DATE,
  ts TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de peças
CREATE TABLE IF NOT EXISTS pecas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  codigo TEXT,
  foto TEXT,
  meta INTEGER DEFAULT 0,
  pontos JSONB DEFAULT '[]',
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de logs
CREATE TABLE IF NOT EXISTS logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL,
  descricao TEXT,
  dados JSONB,
  user_id UUID REFERENCES usuarios(id),
  user_nome TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de turnos
CREATE TABLE IF NOT EXISTS turnos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  data DATE DEFAULT CURRENT_DATE,
  tipo TEXT NOT NULL CHECK (tipo IN ('matutino', 'vespertino', 'noturno')),
  inicio TIMESTAMPTZ,
  fim TIMESTAMPTZ,
  status TEXT DEFAULT 'aberto' CHECK (status IN ('aberto', 'fechado')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de turno_usuarios
CREATE TABLE IF NOT EXISTS turno_usuarios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  turno_id UUID REFERENCES turnos(id),
  user_id UUID REFERENCES usuarios(id),
  login_at TIMESTAMPTZ DEFAULT NOW(),
  logout_at TIMESTAMPTZ,
  status TEXT DEFAULT 'ativo',
  intervalos JSONB DEFAULT '[]',
  fim_turno_solicitado BOOLEAN DEFAULT false
);

-- Tabela de dispositivos
CREATE TABLE IF NOT EXISTS dispositivos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES usuarios(id),
  tipo TEXT,
  nome_amigavel TEXT,
  ip TEXT,
  user_agent TEXT,
  platform TEXT,
  screen_width INTEGER,
  screen_height INTEGER,
  bateria JSONB,
  conexao JSONB,
  autorizado BOOLEAN DEFAULT false,
  autorizado_por TEXT,
  autorizado_em TIMESTAMPTZ,
  ativo BOOLEAN DEFAULT true,
  ultimo_acesso TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de solicitações de dispositivo
CREATE TABLE IF NOT EXISTS solicitacoes_dispositivo (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES usuarios(id),
  user_nome TEXT,
  device_id TEXT,
  info JSONB,
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'rejeitado')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de chat mensagens
CREATE TABLE IF NOT EXISTS chat_mensagens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversa_id TEXT,
  remetente_id UUID REFERENCES usuarios(id),
  remetente_nome TEXT,
  texto TEXT,
  tipo TEXT DEFAULT 'texto',
  lido BOOLEAN DEFAULT false,
  lido_por UUID,
  ts TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de chat conversas
CREATE TABLE IF NOT EXISTS chat_conversas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT DEFAULT 'grupo' CHECK (tipo IN ('grupo', 'direto')),
  nome TEXT,
  participantes JSONB,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  prioridade TEXT DEFAULT 'media' CHECK (prioridade IN ('alta', 'media', 'baixa')),
  tipo TEXT DEFAULT 'tarefa',
  criado_por UUID REFERENCES usuarios(id),
  criado_por_nome TEXT,
  para_user_id UUID,
  para_turno TEXT,
  data DATE DEFAULT CURRENT_DATE,
  prazo TIMESTAMPTZ,
  status TEXT DEFAULT 'ativo' CHECK (status IN ('ativo', 'concluido', 'cancelado')),
  confirmacoes JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_usuarios_matricula ON usuarios(matricula);
CREATE INDEX IF NOT EXISTS idx_producao_dia ON producao(dia);
CREATE INDEX IF NOT EXISTS idx_producao_user ON producao(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_created ON logs(created_at);
CREATE INDEX IF NOT EXISTS idx_dispositivos_user ON dispositivos(user_id);

-- Row Level Security (RLS)
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE producao ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;

-- Políticas RLS (permissões)
CREATE POLICY "Usuários podem ver todos" ON usuarios FOR SELECT USING (true);
CREATE POLICY "Owner pode inserir" ON usuarios FOR INSERT WITH CHECK (true);
CREATE POLICY "Owner pode atualizar" ON usuarios FOR UPDATE USING (true);

CREATE POLICY "Produção visível para todos" ON producao FOR SELECT USING (true);
CREATE POLICY "Usuários podem inserir produção" ON producao FOR INSERT WITH CHECK (true);

CREATE POLICY "Logs visíveis para admins" ON logs FOR SELECT USING (true);
CREATE POLICY "Sistema pode inserir logs" ON logs FOR INSERT WITH CHECK (true);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE producao;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_mensagens;
ALTER PUBLICATION supabase_realtime ADD TABLE pedidos;
ALTER PUBLICATION supabase_realtime ADD TABLE solicitacoes_dispositivo;

-- Função pra atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_pedidos_updated_at BEFORE UPDATE ON pedidos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Dados iniciais
INSERT INTO usuarios (nome, matricula, role, nivel, ativo)
VALUES 
  ('Abner Gabriel', '0801', 'owner', 100, true),
  ('Elias Israel Mendes', '2840', 'admin', 80, true)
ON CONFLICT (matricula) DO NOTHING;
