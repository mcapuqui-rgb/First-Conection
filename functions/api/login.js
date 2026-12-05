import { json } from '../../server/http.js'
import { credenciaisValidas, criarCookie } from '../../server/auth.js'

const TENTATIVAS_MAX = 3
const ESPERA_INICIAL_MS = 30_000
const ESPERA_MAX_MS = 24 * 60 * 60 * 1000

const lerEstadoLogin = db => db.prepare(
  'SELECT tentativas, espera_ms, bloqueado_ate FROM admin_login_state WHERE id = 1'
).first()

function respostaBloqueio(bloqueadoAte, agora = Date.now()) {
  const segundos = Math.max(1, Math.ceil((bloqueadoAte - agora) / 1000))
  return json(
    { erro: `Acesso bloqueado. Tente novamente em ${segundos} segundos.` },
    429,
    { 'Retry-After': String(segundos) },
  )
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ erro: 'Credenciais do administrador ainda não configuradas no servidor.' }, 500)
  }
  let corpo
  try { corpo = await request.json() } catch { return json({ erro: 'Pedido inválido' }, 400) }

  const estado = await lerEstadoLogin(env.DB)
  if (!estado) return json({ erro: 'O controlo de tentativas não está configurado no servidor.' }, 500)
  const agora = Date.now()
  if (estado.bloqueado_ate > agora) return respostaBloqueio(estado.bloqueado_ate, agora)

  const ok = await credenciaisValidas(env, String(corpo.usuario || ''), String(corpo.palavra_passe || ''))
  if (ok) {
    const reset = await env.DB.prepare(
      'UPDATE admin_login_state SET tentativas = 0, espera_ms = ?, bloqueado_ate = 0 WHERE id = 1 AND bloqueado_ate <= ? RETURNING id'
    ).bind(ESPERA_INICIAL_MS, Date.now()).first()
    if (!reset) {
      const estadoAtual = await lerEstadoLogin(env.DB)
      return respostaBloqueio(estadoAtual.bloqueado_ate)
    }
    return json({ ok: true }, 200, { 'Set-Cookie': await criarCookie(env) })
  }

  const falha = await env.DB.prepare(`
    UPDATE admin_login_state
    SET tentativas = CASE WHEN tentativas >= ? THEN 0 ELSE tentativas + 1 END,
        bloqueado_ate = CASE WHEN tentativas >= ? THEN ? + espera_ms ELSE 0 END,
        espera_ms = CASE WHEN tentativas >= ? THEN MIN(espera_ms * 2, ?) ELSE espera_ms END
    WHERE id = 1 AND bloqueado_ate <= ?
    RETURNING tentativas, espera_ms, bloqueado_ate
  `).bind(TENTATIVAS_MAX - 1, TENTATIVAS_MAX - 1, agora, TENTATIVAS_MAX - 1, ESPERA_MAX_MS, agora).first()

  if (!falha) {
    const estadoAtual = await lerEstadoLogin(env.DB)
    return respostaBloqueio(estadoAtual.bloqueado_ate)
  }
  if (falha.bloqueado_ate > agora) return respostaBloqueio(falha.bloqueado_ate, agora)

  await new Promise(r => setTimeout(r, 700))
  const restantes = TENTATIVAS_MAX - falha.tentativas
  return json({ erro: `Utilizador ou palavra-passe incorretos. Restam ${restantes} tentativas.` }, 401)
}
