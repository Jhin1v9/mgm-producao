// WebAuthn — Face ID / Touch ID / impressão digital
// https://webauthn.guide/

const isWebAuthnSupported = () => {
  return window.PublicKeyCredential !== undefined &&
         typeof window.PublicKeyCredential === 'function'
}

const isPlatformAuthenticatorAvailable = async () => {
  if (!isWebAuthnSupported()) return false
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch {
    return false
  }
}

// Converter string base64url pra ArrayBuffer
const base64urlToBuffer = (base64url) => {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64)
  const buffer = new ArrayBuffer(binary.length)
  const bytes = new Uint8Array(buffer)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return buffer
}

// Converter ArrayBuffer pra string base64url
const bufferToBase64url = (buffer) => {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// Gerar challenge aleatório
const generateChallenge = () => {
  const challenge = new Uint8Array(32)
  crypto.getRandomValues(challenge)
  return challenge.buffer
}

// REGISTRAR nova credencial biométrica
export const registrarBiometria = async (userId, userName, userDisplayName) => {
  if (!isWebAuthnSupported()) {
    throw new Error('WebAuthn não suportado neste navegador')
  }

  const challenge = generateChallenge()
  const userIdBuffer = new TextEncoder().encode(userId).buffer

  const publicKeyCredentialCreationOptions = {
    challenge,
    rp: {
      name: 'TASUKETE',
      id: window.location.hostname
    },
    user: {
      id: userIdBuffer,
      name: userName,
      displayName: userDisplayName
    },
    pubKeyCredParams: [
      { alg: -7, type: 'public-key' },   // ES256
      { alg: -257, type: 'public-key' }  // RS256
    ],
    authenticatorSelection: {
      authenticatorAttachment: 'platform', // Face ID / Touch ID / digital
      userVerification: 'required',
      requireResidentKey: false
    },
    timeout: 60000,
    attestation: 'none'
  }

  // Timeout 20s no registro
  const credential = await Promise.race([
    navigator.credentials.create({ publicKey: publicKeyCredentialCreationOptions }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Registro de biometria cancelado')), 20000))
  ])

  if (!credential) {
    throw new Error('Credencial não criada')
  }

  // Salvar credencial no localStorage (em produção: salvar no servidor)
  const credentialData = {
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    type: credential.type,
    response: {
      attestationObject: bufferToBase64url(credential.response.attestationObject),
      clientDataJSON: bufferToBase64url(credential.response.clientDataJSON)
    }
  }

  localStorage.setItem('tasukete_webauthn_cred', JSON.stringify(credentialData))
  localStorage.setItem('tasukete_webauthn_user', userId)

  return credentialData
}

// AUTENTICAR com biometria
export const autenticarBiometria = async () => {
  if (!isWebAuthnSupported()) {
    throw new Error('WebAuthn não suportado neste navegador')
  }

  const storedCred = localStorage.getItem('tasukete_webauthn_cred')
  const storedUser = localStorage.getItem('tasukete_webauthn_user')

  if (!storedCred || !storedUser) {
    throw new Error('Nenhuma credencial biométrica registrada')
  }

  const cred = JSON.parse(storedCred)
  const challenge = generateChallenge()

  const publicKeyCredentialRequestOptions = {
    challenge,
    allowCredentials: [{
      id: base64urlToBuffer(cred.rawId),
      type: 'public-key',
      transports: ['internal']
    }],
    userVerification: 'required',
    timeout: 60000
  }

  // Timeout 15s: se o usuário não interagir com o prompt, NÃO pendura
  const assertion = await Promise.race([
    navigator.credentials.get({ publicKey: publicKeyCredentialRequestOptions }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Biometria cancelada ou demorou')), 15000))
  ])

  if (!assertion) {
    throw new Error('Autenticação falhou')
  }

  return {
    userId: storedUser,
    credentialId: assertion.id,
    authenticatorData: bufferToBase64url(assertion.response.authenticatorData),
    clientDataJSON: bufferToBase64url(assertion.response.clientDataJSON),
    signature: bufferToBase64url(assertion.response.signature)
  }
}

// REMOVER credencial
export const removerBiometria = () => {
  localStorage.removeItem('tasukete_webauthn_cred')
  localStorage.removeItem('tasukete_webauthn_user')
}

// Verificar se tem credencial registrada
export const temBiometriaRegistrada = () => {
  return localStorage.getItem('tasukete_webauthn_cred') !== null &&
         localStorage.getItem('tasukete_webauthn_user') !== null
}

// Verificar suporte
export const verificarSuporte = async () => {
  const supported = isWebAuthnSupported()
  const platformAvailable = await isPlatformAuthenticatorAvailable()
  return {
    supported,
    platformAvailable,
    canUse: supported && platformAvailable
  }
}
