// Ponto de entrada do Worker: trata /api/* e /media/*; o resto (site, /admin) vem dos ficheiros em dist/.
import { json } from '../server/http.js'
import * as conteudo from '../functions/api/content.js'
import * as entrar from '../functions/api/login.js'
import * as sair from '../functions/api/logout.js'
import * as eu from '../functions/api/me.js'
import * as admin from '../functions/api/admin/[[path]].js'
import * as media from '../functions/media/[id].js'

const rotas = {
  '/api/content': { GET: conteudo.onRequestGet },
  '/api/login': { POST: entrar.onRequestPost },
  '/api/logout': { POST: sair.onRequestPost },
  '/api/me': { GET: eu.onRequestGet },
}

export default {
  async fetch(request, env) {
    const caminho = new URL(request.url).pathname.replace(/\/+$/, '') || '/'

    const rota = rotas[caminho]
    if (rota) {
      const tratar = rota[request.method]
      return tratar ? tratar({ request, env, params: {} }) : json({ erro: 'Método não permitido' }, 405)
    }
    if (caminho.startsWith('/api/admin/')) {
      const path = caminho.slice('/api/admin/'.length).split('/')
      return admin.onRequest({ request, env, params: { path } })
    }
    const m = /^\/media\/([^/]+)$/.exec(caminho)
    if (m) return media.onRequestGet({ request, env, params: { id: m[1] } })
    if (caminho.startsWith('/api/')) return json({ erro: 'Não encontrado' }, 404)

    return env.ASSETS.fetch(request)
  },
}
