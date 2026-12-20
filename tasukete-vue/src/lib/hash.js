// Hash de senha usando Web Crypto API (nativo, sem dependências)
// NOTA: Em produção, usar bcrypt ou argon2 no servidor. Isso é melhor que nada.

export async function hashSenha(senha, salt = null) {
  // Gerar salt se não fornecido
  if (!salt) {
    const saltArray = new Uint8Array(16)
    crypto.getRandomValues(saltArray)
    salt = Array.from(saltArray, b => b.toString(16).padStart(2, '0')).join('')
  }

  // Combinar senha + salt
  const senhaComSalt = senha + ':' + salt

  // Hash SHA-256
  const encoder = new TextEncoder()
  const data = encoder.encode(senhaComSalt)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

  return { hash: hashHex, salt }
}

export async function verificarSenha(senha, hashArmazenado, salt) {
  const { hash } = await hashSenha(senha, salt)
  return hash === hashArmazenado
}

// Gerar PIN aleatório (pra recuperação)
export function gerarPIN() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}
