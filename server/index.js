// TASUKETE ROBOTS — Backend Server v2
// Porta 3001 (3000 ocupada pelo Open WebUI)

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: '',
  database: 'tasukete'
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('PostgreSQL ERRO:', err.message);
  } else {
    console.log('PostgreSQL OK:', res.rows[0].now);
  }
});

// ==================== ROTAS ====================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/login', async (req, res) => {
  const { matricula, deviceFingerprint, ip } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE matricula = $1 AND ativo = true',
      [matricula]
    );
    if (result.rows.length === 0) {
      await pool.query(
        'INSERT INTO logs (tipo, descricao, dados) VALUES ($1, $2, $3)',
        ['login_falho', 'Tentativa: ' + matricula, JSON.stringify({ matricula, deviceFingerprint, ip })]
      );
      return res.status(404).json({ error: 'Matrícula não encontrada' });
    }
    const user = result.rows[0];
    await pool.query(
      'INSERT INTO logs (tipo, descricao, dados) VALUES ($1, $2, $3)',
      ['login', user.nome + ' entrou', JSON.stringify({ userId: user.id, matricula, deviceFingerprint, ip })]
    );
    res.json({ user });
  } catch (err) {
    console.error('Erro login:', err);
    res.status(500).json({ error: 'Erro interno' });
  }
});

app.post('/api/producao', async (req, res) => {
  const { tipo, pecaId, roboId, mesaId, userId, comentario, ponto } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO producao (id, peca_id, robo_id, mesa_id, tipo, comentario, ponto, turno, dia, ts, operador_id)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9)
       RETURNING *`,
      [pecaId, roboId, mesaId, tipo, comentario, ponto, 'matutino', new Date().toISOString().slice(0,10), userId]
    );
    io.emit('producao_registrada', result.rows[0]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Erro producao:', err);
    res.status(500).json({ error: 'Erro interno' });
  }
});

app.get('/api/producao/hoje', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.nome as operador_nome, pe.nome as peca_nome
       FROM producao p
       LEFT JOIN usuarios u ON p.operador_id = u.id
       LEFT JOIN pecas pe ON p.peca_id = pe.id
       WHERE p.dia = $1 ORDER BY p.ts DESC`,
      [new Date().toISOString().slice(0,10)]
    );
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

app.get('/api/logs', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM logs ORDER BY ts DESC LIMIT 100');
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

// ==================== SOCKET.IO ====================

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  socket.on('entrar_turno', (data) => {
    socket.join('turno_' + data.turnoId);
    socket.to('turno_' + data.turnoId).emit('usuario_entrou', {
      userId: data.userId,
      userNome: data.userNome,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('producao', (data) => {
    socket.to('turno_' + data.turnoId).emit('producao_parceiro', {
      userId: data.userId,
      userNome: data.userNome,
      tipo: data.tipo,
      pecaNome: data.pecaNome,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('intervalo', (data) => {
    socket.to('turno_' + data.turnoId).emit('parceiro_intervalo', {
      userId: data.userId,
      userNome: data.userNome,
      emIntervalo: data.emIntervalo,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});

// ==================== START ====================

const PORT = 3001;
server.listen(PORT, () => {
  console.log('Tasukete Robots Server rodando na porta ' + PORT);
  console.log('Socket.io ativo');
  console.log('PostgreSQL conectado');
});
