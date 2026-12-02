import { json } from '../../server/http.js'

// Conteúdo público do site (produtos, novidades e vídeos).
export async function onRequestGet({ env }) {
  try {
    const [p, n, d] = await Promise.all([
      env.DB.prepare('SELECT id, categoria, nome, modelo, preco, descricao, imagem FROM produtos ORDER BY ordem, id DESC').all(),
      env.DB.prepare('SELECT id, data, titulo, texto FROM novidades ORDER BY data DESC, id DESC').all(),
      env.DB.prepare('SELECT chave, valor FROM definicoes').all(),
    ])
    const videos = { servicos: '', sobre: '', formacao: '' }
    for (const r of d.results) if (r.chave in videos) videos[r.chave] = r.valor
    return json({ produtos: p.results, novidades: n.results, videos }, 200, { 'Cache-Control': 'public, max-age=30' })
  } catch {
    return json({ erro: 'Conteúdo indisponível' }, 500)
  }
}
