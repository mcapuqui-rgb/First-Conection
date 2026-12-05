import { json } from '../../server/http.js'

// Conteúdo público do site (categorias, produtos, novidades e vídeos).
export async function onRequestGet({ env }) {
  try {
    const [c, p, n, d] = await Promise.all([
      env.DB.prepare('SELECT id, nome, icone, ordem FROM categorias ORDER BY ordem, nome').all(),
      env.DB.prepare('SELECT id, categoria, nome, modelo, preco, descricao, imagem FROM produtos ORDER BY ordem, id DESC').all(),
      env.DB.prepare('SELECT id, data, titulo, texto, imagem FROM novidades ORDER BY data DESC, id DESC').all(),
      env.DB.prepare('SELECT chave, valor FROM definicoes').all(),
    ])
    const videos = Object.fromEntries(['servicos', 'sobre', 'formacao'].map(k => [k, { youtube: '', video: '', poster: '' }]))
    for (const r of d.results) {
      const [slot, tipo] = r.chave.split(':')
      if (!(slot in videos)) continue
      if (tipo === undefined) videos[slot].youtube = r.valor
      else if (tipo === 'video' || tipo === 'poster') videos[slot][tipo] = r.valor
    }
    return json({ categorias: c.results, produtos: p.results, novidades: n.results, videos }, 200, { 'Cache-Control': 'public, max-age=30' })
  } catch {
    return json({ erro: 'Conteúdo indisponível' }, 500)
  }
}
