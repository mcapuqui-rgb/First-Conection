// Autenticação simples: um administrador definido por segredos do Cloudflare.
// Sessão = cookie HttpOnly assinado com HMAC (sem base de dados, sem serviços pagos).
const enc = new TextEncoder()
const COOKIE = 'fc_session'
const DURACAO_S = 60 * 60 * 24 * 7 // 7 dias

async function hmac(segredo, texto) {
  const chave = await crypto.subtle.importKey('raw', enc.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', chave, enc.encode(texto)))
  return Array.from(sig, b => b.toString(16).padStart(2, '0')).join('')
}

// Compara duas strings sem revelar onde diferem (compara os HMAC, que têm sempre o mesmo tamanho).
async function iguais(segredo, a, b) {
  const [ha, hb] = await Promise.all([hmac(segredo, a), hmac(segredo, b)])
  let r = 0
  for (let i = 0; i < ha.length; i++) r |= ha.charCodeAt(i) ^ hb.charCodeAt(i)
  return r === 0
}

export async function credenciaisValidas(env, usuario, palavraPasse) {
  const [u, p] = await Promise.all([
    iguais(env.SESSION_SECRET, usuario, env.ADMIN_USER),
    iguais(env.SESSION_SECRET, palavraPasse, env.ADMIN_PASSWORD),
  ])
  return u && p
}

export async function criarCookie(env) {
  const exp = Math.floor(Date.now() / 1000) + DURACAO_S
  const sig = await hmac(env.SESSION_SECRET, `sessao.${exp}`)
  return `${COOKIE}=${exp}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${DURACAO_S}`
}

export const cookieLimpo = () => `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`

export async function autenticado(request, env) {
  if (!env.SESSION_SECRET) return false
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([a-f0-9]+)`))
  if (!m) return false
  const [, exp, sig] = m
  if (Number(exp) < Date.now() / 1000) return false
  return iguais(env.SESSION_SECRET, sig, await hmac(env.SESSION_SECRET, `sessao.${exp}`))
}
