// API de Teste E2E — endpoints pra testar todas as ações
// Usar apenas em desenvolvimento/teste

import { supabase } from '../lib/supabase'

// ===== USUÁRIOS =====

export async function criarUsuarioTeste(dados) {
  const { data, error } = await supabase.from('usuarios').insert({
    id: crypto.randomUUID(),
    nome: dados.nome || 'Usuário Teste',
    telefone: dados.telefone || '+34000000000',
    matricula: dados.matricula || String(Math.floor(1000 + Math.random() * 9000)),
    role: dados.role || 'operario',
    status: dados.status || 'ativo',
    criado_em: Date.now()
  }).select()

  if (error) throw error
  return data[0]
}

export async function deletarUsuarioTeste(matricula) {
  const { error } = await supabase.from('usuarios').delete().eq('matricula', matricula)
  if (error) throw error
  return true
}

export async function listarUsuarios() {
  const { data, error } = await supabase.from('usuarios').select('id, nome, matricula, role, status')
  if (error) throw error
  return data
}

// ===== PRODUÇÃO =====

export async function registrarProducaoTeste(dados) {
  const registro = {
    id: crypto.randomUUID(),
    tipo: dados.tipo || 'boa',
    peca_nome: dados.peca || 'Peça Teste',
    user_id: dados.userId,
    user_nome: dados.userNome || 'Usuário Teste',
    robo: dados.robo || 'MGM-1',
    mesa: dados.mesa || 'M1',
    motivo: dados.motivo || '',
    foto: dados.foto || null,
    dia: new Date().toISOString().slice(0, 10),
    ts: Date.now()
  }

  const { data, error } = await supabase.from('producao').insert(registro).select()
  if (error) throw error
  return data[0]
}

export async function listarProducaoHoje() {
  const hoje = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase.from('producao').select('*').eq('dia', hoje)
  if (error) throw error
  return data
}

// ===== PROBLEMAS =====

export async function criarProblemaTeste(dados) {
  const problema = {
    id: crypto.randomUUID(),
    descricao: dados.descricao || 'Problema Teste',
    categoria: dados.categoria || 'defeito',
    foto: dados.foto || null,
    count: 1,
    ultimo_uso: Date.now(),
    criado_em: Date.now()
  }

  const { data, error } = await supabase.from('problemas').insert(problema).select()
  if (error) throw error
  return data[0]
}

export async function listarProblemas() {
  const { data, error } = await supabase.from('problemas').select('*').order('count', { ascending: false })
  if (error) throw error
  return data
}

// ===== DISPOSITIVOS =====

export async function criarDispositivoTeste(dados) {
  const disp = {
    id: crypto.randomUUID(),
    device_id: 'dev_' + Date.now(),
    user_id: dados.userId,
    fingerprint: dados.fingerprint || 'fp_test_' + Date.now(),
    ip: dados.ip || '192.168.1.100',
    hardware: dados.hardware || 'Dispositivo Teste',
    nome: dados.nome || 'Dispositivo Teste',
    status: dados.status || 'autorizado',
    criado_em: Date.now()
  }

  const { data, error } = await supabase.from('dispositivos').insert(disp).select()
  if (error) throw error
  return data[0]
}

export async function listarDispositivos() {
  const { data, error } = await supabase.from('dispositivos').select('*')
  if (error) throw error
  return data
}

// ===== PEDIDOS =====

export async function criarPedidoTeste(dados) {
  const pedido = {
    id: crypto.randomUUID(),
    peca: dados.peca || 'Peça Teste',
    quantidade: dados.quantidade || 10,
    prioridade: dados.prioridade || 'media',
    recorrencia: dados.recorrencia || 'nunca',
    observacoes: dados.observacoes || '',
    criado_por: dados.userId,
    criado_em: Date.now(),
    status: 'pendente'
  }

  const { data, error } = await supabase.from('pedidos').insert(pedido).select()
  if (error) throw error
  return data[0]
}

export async function listarPedidos() {
  const { data, error } = await supabase.from('pedidos').select('*').order('criado_em', { ascending: false })
  if (error) throw error
  return data
}

// ===== LIMPEZA =====

export async function limparDadosTeste() {
  const hoje = new Date().toISOString().slice(0, 10)

  // Deletar registros de teste (com 'Teste' no nome)
  await supabase.from('producao').delete().ilike('peca_nome', '%Teste%')
  await supabase.from('problemas').delete().ilike('descricao', '%Teste%')
  await supabase.from('usuarios').delete().ilike('nome', '%Teste%')

  return true
}

// ===== TESTE E2E COMPLETO =====

export async function testeE2ECompleto() {
  const resultados = []

  try {
    // 1. Criar usuário
    const user = await criarUsuarioTeste({ nome: 'Teste E2E', matricula: '9999' })
    resultados.push({ teste: 'Criar usuário', status: 'OK', id: user.id })

    // 2. Registrar produção
    const prod = await registrarProducaoTeste({ userId: user.id, tipo: 'boa', peca: 'Peça E2E' })
    resultados.push({ teste: 'Registrar produção', status: 'OK', id: prod.id })

    // 3. Criar problema
    const prob = await criarProblemaTeste({ descricao: 'Problema E2E' })
    resultados.push({ teste: 'Criar problema', status: 'OK', id: prob.id })

    // 4. Criar dispositivo
    const disp = await criarDispositivoTeste({ userId: user.id })
    resultados.push({ teste: 'Criar dispositivo', status: 'OK', id: disp.id })

    // 5. Criar pedido
    const ped = await criarPedidoTeste({ userId: user.id })
    resultados.push({ teste: 'Criar pedido', status: 'OK', id: ped.id })

    // 6. Listar tudo
    const usuarios = await listarUsuarios()
    const producao = await listarProducaoHoje()
    const problemas = await listarProblemas()
    resultados.push({ teste: 'Listar dados', status: 'OK', usuarios: usuarios.length, producao: producao.length, problemas: problemas.length })

    // 7. Limpar
    await limparDadosTeste()
    resultados.push({ teste: 'Limpar dados', status: 'OK' })

  } catch (e) {
    resultados.push({ teste: 'ERRO', status: 'FALHOU', erro: e.message })
  }

  return resultados
}
