import { createClient } from '@supabase/supabase-js'

// ===== TIMEOUT GLOBAL — rede ruim NUNCA mais pendura o app =====
export const withTimeout = (promise, ms = 8000, label = 'query') => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout: ' + label + ' (' + ms / 1000 + 's)')), ms)
    )
  ])
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://seu-projeto.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sua-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)

export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://seu-projeto.supabase.co' && 
         supabaseKey !== 'sua-anon-key'
}

export const subscribeToTable = (table, callback, filter = null) => {
  if (!isSupabaseConfigured()) return null

  return supabase
    .channel(table + '_changes')
    .on('postgres_changes', { event: '*', schema: 'public', table, filter }, callback)
    .subscribe()
}

export const signInWithMatricula = async (matricula) => {
  // tenta as duas variantes: com e sem zero a esquerda (0801 e 801)
  const variants = [...new Set([String(matricula), String(matricula).replace(/^0+/, '')])]
  for (const v of variants) {
    const { data, error } = await withTimeout(supabase
      .from('usuarios')
      .select('*')
      .eq('matricula', v)
      .eq('ativo', true)
      .single(), 8000, 'buscar usuario')
    if (!error && data) return data
  }
  throw new Error('Matrícula não encontrada')
}

export const fetchTable = async (table, filters = {}) => {
  let query = supabase.from(table).select('*')
  Object.entries(filters).forEach(([key, value]) => {
    query = query.eq(key, value)
  })
  const { data, error } = await withTimeout(query, 8000, 'fetch ' + table)
  if (error) throw error
  return data
}

export const insertRow = async (table, row) => {
  const { data, error } = await withTimeout(supabase.from(table).insert([row]).select().single(), 8000, 'insert ' + table)
  if (error) throw error
  return data
}

export const updateRow = async (table, id, updates) => {
  const { data, error } = await withTimeout(supabase.from(table).update(updates).eq('id', id).select().single(), 8000, 'update ' + table)
  if (error) throw error
  return data
}

export const deleteRow = async (table, id) => {
  const { error } = await withTimeout(supabase.from(table).delete().eq('id', id), 8000, 'delete ' + table)
  if (error) throw error
}
