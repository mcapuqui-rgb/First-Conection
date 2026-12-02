import { json } from '../../server/http.js'
import { credenciaisValidas, criarCookie } from '../../server/auth.js'

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ erro: 'Credenciais do administrador ainda não configuradas no servidor.' }, 500)
  }
  let corpo
  try { corpo = await request.json() } catch { return json({ erro: 'Pedido inválido' }, 400) }
  const ok = await credenciaisValidas(env, String(corpo.usuario || ''), String(corpo.palavra_passe || ''))
  if (!ok) {
    await new Promise(r => setTimeout(r, 700)) // trava tentativas em série
    return json({ erro: 'Utilizador ou palavra-passe incorretos.' }, 401)
  }
  return json({ ok: true }, 200, { 'Set-Cookie': await criarCookie(env) })
}
