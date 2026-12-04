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

/* ---------- Vídeos (3 espaços, com YouTube e ficheiro próprio opcional) ---------- */
const CHAVES_VIDEO = ['servicos', 'sobre', 'formacao']

function lerVideos(rows) {
  const out = Object.fromEntries(CHAVES_VIDEO.map(k => [k, { youtube: '', video: '', poster: '' }]))
  for (const row of rows) {
    const [slot, tipo] = row.chave.split(':')
    if (slot in out && tipo === undefined) out[slot].youtube = row.valor
    else if (slot in out && (tipo === 'video' || tipo === 'poster')) out[slot][tipo] = row.valor
  }
  return out
}

function urlVideoValida(url) {
  return /^\/media\/v-[a-f0-9]{32}$/.test(url)
}

function urlPosterValida(url) {
  return /^\/media\/[a-f0-9]{32}$/.test(url)
}

async function apagarVideo(env, url) {
  const m = /^\/media\/v-([a-f0-9]{32})$/.exec(url || '')
  if (m) await env.MEDIA.delete(`vid:${m[1]}`)
}

async function videos(request, env) {
  if (request.method === 'GET') {
    const r = await env.DB.prepare('SELECT chave, valor FROM definicoes').all()
    return json(lerVideos(r.results))
  }
  if (request.method === 'PUT') {
    const b = await request.json()
    const linhas = []
    const novos = {}
    for (const k of CHAVES_VIDEO) {
      const entrada = b?.[k] && typeof b[k] === 'object' ? b[k] : {}
      const youtube = txt(entrada.youtube, 300)
      const video = txt(entrada.video, 80)
      const poster = txt(entrada.poster, 80)
      if (youtube && !youtubeId(youtube)) return json({ erro: `O endereço do YouTube em "${k}" não é válido.` }, 400)
      if (video && !urlVideoValida(video)) return json({ erro: `O vídeo de "${k}" é inválido.` }, 400)
      if (poster && !urlPosterValida(poster)) return json({ erro: `A imagem de pré-visualização de "${k}" é inválida.` }, 400)
      if (Boolean(video) !== Boolean(poster)) return json({ erro: `Envie o vídeo e a imagem de pré-visualização de "${k}".` }, 400)
      novos[k] = { youtube, video, poster }
      linhas.push(env.DB.prepare(
        'INSERT INTO definicoes (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor'
      ).bind(k, youtube))
      linhas.push(env.DB.prepare(
        'INSERT INTO definicoes (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor'
      ).bind(`${k}:video`, video))
      linhas.push(env.DB.prepare(
        'INSERT INTO definicoes (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor'
      ).bind(`${k}:poster`, poster))
    }
    const anteriores = lerVideos((await env.DB.prepare('SELECT chave, valor FROM definicoes').all()).results)
    await env.DB.batch(linhas)
    for (const k of CHAVES_VIDEO) {
      if (anteriores[k].video && anteriores[k].video !== novos[k].video) await apagarVideo(env, anteriores[k].video)
      if (anteriores[k].poster && anteriores[k].poster !== novos[k].poster) await apagarImagem(env, anteriores[k].poster)
    }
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

/* ---------- Upload de vídeo MP4 ---------- */
async function uploadVideo(request, env) {
  if (request.method !== 'POST') return json({ erro: 'Método não permitido' }, 405)
  const tipo = (request.headers.get('Content-Type') || '').split(';')[0]
  if (tipo !== 'video/mp4') return json({ erro: 'Use um vídeo MP4.' }, 415)
  const buf = await request.arrayBuffer()
  if (!buf.byteLength) return json({ erro: 'Ficheiro vazio.' }, 400)
  if (buf.byteLength > 10 * 1024 * 1024) return json({ erro: 'Vídeo demasiado grande (máx. 10 MB).' }, 413)
  if (buf.byteLength < 12 || String.fromCharCode(...new Uint8Array(buf, 4, 4)) !== 'ftyp') {
    return json({ erro: 'O ficheiro não parece ser um vídeo MP4 válido.' }, 415)
  }
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')
  await env.MEDIA.put(`vid:${id}`, buf, { metadata: { type: tipo } })
  return json({ url: `/media/v-${id}` }, 201)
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
    if (recurso === 'upload-video') return await uploadVideo(request, env)
    return json({ erro: 'Não encontrado' }, 404)
  } catch {
    return json({ erro: 'Erro no servidor. Tente novamente.' }, 500)
  }
}
