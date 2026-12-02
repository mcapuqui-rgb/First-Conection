import { json } from '../../server/http.js'
import { autenticado } from '../../server/auth.js'

export async function onRequestGet({ request, env }) {
  return (await autenticado(request, env)) ? json({ ok: true }) : json({ erro: 'Sem sessão' }, 401)
}
