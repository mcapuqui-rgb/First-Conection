import { json } from '../../../server/http.js'
import { autenticado } from '../../../server/auth.js'
import { youtubeId } from '../../../src/utils/youtube.js'

const txt = (v, max) => String(v ?? '').trim().slice(0, max)
const IMAGEM_OK = /^(\/media\/[a-f0-9]{32}|\/products\/[^?#]{1,120})$/

function lerPreco(v) {
  if (v === '' || v == null) return null
  const n = Number(String(v).replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 && n <= 1e9 ? Math.round(n) : NaN
}

async function apagarImagem(env, url) {
  const m = /^\/media\/([a-f0-9]{32})$/.exec(url || '')
  if (m) await env.MEDIA.delete(`img:${m[1]}`)
}

/* ---------- Produtos ---------- */
function lerProduto(b) {
  const d = {
    categoria: txt(b.categoria, 40), nome: txt(b.nome, 120), modelo: txt(b.modelo, 120),
    descricao: txt(b.descricao, 2000), imagem: txt(b.imagem, 200), preco: lerPreco(b.preco),
  }
  if (!d.categoria || !d.nome) return { erro: 'Categoria e nome são obrigatórios.' }
  if (Number.isNaN(d.preco)) return { erro: 'Preço inválido.' }
  if (d.imagem && !IMAGEM_OK.test(d.imagem)) return { erro: 'Imagem inválida.' }
  return { d }
}

async function produtos(request, env, id) {
  const m = request.method
  if (m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM produtos ORDER BY ordem, id DESC').all()
    return json(r.results)
  }
  if (m === 'DELETE' && id) {
    const antigo = await env.DB.prepare('SELECT imagem FROM produtos WHERE id = ?').bind(id).first()
    await env.DB.prepare('DELETE FROM produtos WHERE id = ?').bind(id).run()
    await apagarImagem(env, antigo?.imagem)
    return json({ ok: true })
  }
  if (m === 'POST' || m === 'PUT') {
    const { d, erro } = lerProduto(await request.json())
    if (erro) return json({ erro }, 400)
    if (m === 'POST') {
      const r = await env.DB.prepare(
        'INSERT INTO produtos (categoria, nome, modelo, preco, descricao, imagem, ordem) VALUES (?,?,?,?,?,?,0)'
      ).bind(d.categoria, d.nome, d.modelo, d.preco, d.descricao, d.imagem).run()
      return json({ id: r.meta.last_row_id, ...d }, 201)
    }
    const antigo = await env.DB.prepare('SELECT imagem FROM produtos WHERE id = ?').bind(id).first()
    if (!antigo) return json({ erro: 'Produto não encontrado.' }, 404)
    await env.DB.prepare(
      'UPDATE produtos SET categoria=?, nome=?, modelo=?, preco=?, descricao=?, imagem=? WHERE id=?'
    ).bind(d.categoria, d.nome, d.modelo, d.preco, d.descricao, d.imagem, id).run()
    if (antigo.imagem !== d.imagem) await apagarImagem(env, antigo.imagem)
    return json({ id: Number(id), ...d })
  }
  return json({ erro: 'Método não permitido' }, 405)
}

/* ---------- Novidades ---------- */
function lerNovidade(b) {
  const d = { titulo: txt(b.titulo, 140), texto: txt(b.texto, 1500), data: txt(b.data, 10) }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data)) d.data = new Date().toISOString().slice(0, 10)
  if (!d.titulo) return { erro: 'O título é obrigatório.' }
  return { d }
}

async function novidades(request, env, id) {
  const m = request.method
  if (m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM novidades ORDER BY data DESC, id DESC').all()
    return json(r.results)
  }
  if (m === 'DELETE' && id) {
    await env.DB.prepare('DELETE FROM novidades WHERE id = ?').bind(id).run()
    return json({ ok: true })
  }
  if (m === 'POST' || m === 'PUT') {
    const { d, erro } = lerNovidade(await request.json())
    if (erro) return json({ erro }, 400)
    if (m === 'POST') {
      const r = await env.DB.prepare('INSERT INTO novidades (data, titulo, texto) VALUES (?,?,?)').bind(d.data, d.titulo, d.texto).run()
      return json({ id: r.meta.last_row_id, ...d }, 201)
    }
    await env.DB.prepare('UPDATE novidades SET data=?, titulo=?, texto=? WHERE id=?').bind(d.data, d.titulo, d.texto, id).run()
    return json({ id: Number(id), ...d })
  }
  return json({ erro: 'Método não permitido' }, 405)
}

/* ---------- Vídeos do YouTube (apenas 3) ---------- */
const CHAVES_VIDEO = ['servicos', 'sobre', 'formacao']

async function videos(request, env) {
  if (request.method === 'GET') {
    const r = await env.DB.prepare('SELECT chave, valor FROM definicoes').all()
    const out = { servicos: '', sobre: '', formacao: '' }
    for (const x of r.results) if (x.chave in out) out[x.chave] = x.valor
    return json(out)
  }
  if (request.method === 'PUT') {
    const b = await request.json()
    const linhas = []
    for (const k of CHAVES_VIDEO) {
      const url = txt(b[k], 300)
      if (url && !youtubeId(url)) return json({ erro: `O endereço do vídeo "${k}" não é um link válido do YouTube.` }, 400)
      linhas.push(env.DB.prepare(
        'INSERT INTO definicoes (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor'
      ).bind(k, url))
    }
    await env.DB.batch(linhas)
    return json({ ok: true })
  }
  return json({ erro: 'Método não permitido' }, 405)
}

/* ---------- Upload de imagens (já reduzidas pelo painel) ---------- */
const TIPOS = new Set(['image/jpeg', 'image/png', 'image/webp'])

async function upload(request, env) {
  if (request.method !== 'POST') return json({ erro: 'Método não permitido' }, 405)
  const tipo = (request.headers.get('Content-Type') || '').split(';')[0]
  if (!TIPOS.has(tipo)) return json({ erro: 'Use imagens JPG, PNG ou WebP.' }, 415)
  const buf = await request.arrayBuffer()
  if (!buf.byteLength) return json({ erro: 'Ficheiro vazio.' }, 400)
  if (buf.byteLength > 2 * 1024 * 1024) return json({ erro: 'Imagem demasiado grande (máx. 2 MB).' }, 413)
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
  await env.MEDIA.put(`img:${id}`, buf, { metadata: { type: tipo } })
  return json({ url: `/media/${id}` }, 201)
}

/* ---------- Roteador ---------- */
export async function onRequest({ request, env, params }) {
  if (!(await autenticado(request, env))) return json({ erro: 'Sessão expirada. Entre novamente.' }, 401)

  // Proteção extra contra pedidos vindos de outros sites.
  if (request.method !== 'GET') {
    const origem = request.headers.get('Origin')
    if (origem && new URL(origem).host !== new URL(request.url).host) return json({ erro: 'Origem não permitida' }, 403)
  }

  const [recurso, id] = [].concat(params.path || [])
  try {
    if (recurso === 'produtos') return await produtos(request, env, id)
    if (recurso === 'novidades') return await novidades(request, env, id)
    if (recurso === 'videos') return await videos(request, env)
    if (recurso === 'upload') return await upload(request, env)
    return json({ erro: 'Não encontrado' }, 404)
  } catch {
    return json({ erro: 'Erro no servidor. Tente novamente.' }, 500)
  }
}
