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

/* ---------- Categorias ---------- */
function lerCategoria(b) {
  const nome = String(b?.nome ?? '').trim()
  const icone = txt(b?.icone, 8) || '📦'
  if (!nome) return { erro: 'O nome da categoria é obrigatório.' }
  if (nome.length > 80) return { erro: 'O nome da categoria deve ter no máximo 80 caracteres.' }
  const id = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  if (!id) return { erro: 'O nome da categoria deve conter letras ou números.' }
  return { d: { id, nome, icone } }
}

async function categorias(request, env, id) {
  if (request.method === 'GET') {
    const r = await env.DB.prepare(
      'SELECT c.id, c.nome, c.icone, c.ordem, COUNT(p.id) AS quantidade_produtos FROM categorias c LEFT JOIN produtos p ON p.categoria = c.id GROUP BY c.id ORDER BY c.ordem, c.nome'
    ).all()
    return json(r.results)
  }
  if (request.method === 'POST') {
    const { d, erro } = lerCategoria(await request.json())
    if (erro) return json({ erro }, 400)
    const existente = await env.DB.prepare('SELECT id FROM categorias WHERE id = ? OR nome = ?').bind(d.id, d.nome).first()
    if (existente) return json({ erro: 'Já existe uma categoria com esse nome ou identificador.' }, 409)
    const ordem = await env.DB.prepare('SELECT COALESCE(MAX(ordem), 0) + 1 AS ordem FROM categorias').first()
    await env.DB.prepare('INSERT INTO categorias (id, nome, icone, ordem) VALUES (?, ?, ?, ?)')
      .bind(d.id, d.nome, d.icone, ordem.ordem).run()
    return json({ ...d, ordem: ordem.ordem, quantidade_produtos: 0 }, 201)
  }
  if (request.method === 'PUT' && id) {
    const { d, erro } = lerCategoria(await request.json())
    if (erro) return json({ erro }, 400)
    const atual = await env.DB.prepare('SELECT id FROM categorias WHERE id = ?').bind(id).first()
    if (!atual) return json({ erro: 'Categoria não encontrada.' }, 404)
    const duplicada = await env.DB.prepare('SELECT id FROM categorias WHERE nome = ? AND id != ?').bind(d.nome, id).first()
    if (duplicada) return json({ erro: 'Já existe uma categoria com esse nome.' }, 409)
    await env.DB.prepare('UPDATE categorias SET nome = ?, icone = ? WHERE id = ?').bind(d.nome, d.icone, id).run()
    return json({ id, nome: d.nome, icone: d.icone })
  }
  if (request.method === 'DELETE' && id) {
    const atual = await env.DB.prepare('SELECT id FROM categorias WHERE id = ?').bind(id).first()
    if (!atual) return json({ erro: 'Categoria não encontrada.' }, 404)
    const produtos = await env.DB.prepare('SELECT COUNT(*) AS total FROM produtos WHERE categoria = ?').bind(id).first()
    if (Number(produtos.total) > 0) {
      return json({ erro: 'Não é possível apagar uma categoria que ainda tem produtos. Mova ou apague os produtos primeiro.' }, 409)
    }
    const removida = await env.DB.prepare(
      'DELETE FROM categorias WHERE id = ? AND NOT EXISTS (SELECT 1 FROM produtos WHERE categoria = ?)'
    ).bind(id, id).run()
    if (!removida.meta.changes) return json({ erro: 'A categoria já tem produtos e não pode ser apagada.' }, 409)
    return json({ ok: true })
  }
  return json({ erro: 'Método não permitido' }, 405)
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
    const categoria = await env.DB.prepare('SELECT id FROM categorias WHERE id = ?').bind(d.categoria).first()
    if (!categoria) return json({ erro: 'Escolha uma categoria existente.' }, 400)
    if (m === 'POST') {
      const r = await env.DB.prepare(
        'INSERT INTO produtos (categoria, nome, modelo, preco, descricao, imagem, ordem) SELECT ?,?,?,?,?,?,0 WHERE EXISTS (SELECT 1 FROM categorias WHERE id = ?)'
      ).bind(d.categoria, d.nome, d.modelo, d.preco, d.descricao, d.imagem, d.categoria).run()
      if (!r.meta.changes) return json({ erro: 'A categoria selecionada já não existe.' }, 400)
      return json({ id: r.meta.last_row_id, ...d }, 201)
    }
    const antigo = await env.DB.prepare('SELECT imagem FROM produtos WHERE id = ?').bind(id).first()
    if (!antigo) return json({ erro: 'Produto não encontrado.' }, 404)
    const r = await env.DB.prepare(
      'UPDATE produtos SET categoria=?, nome=?, modelo=?, preco=?, descricao=?, imagem=? WHERE id=? AND EXISTS (SELECT 1 FROM categorias WHERE id = ?)'
    ).bind(d.categoria, d.nome, d.modelo, d.preco, d.descricao, d.imagem, id, d.categoria).run()
    if (!r.meta.changes) return json({ erro: 'A categoria selecionada já não existe.' }, 400)
    if (antigo.imagem !== d.imagem) await apagarImagem(env, antigo.imagem)
    return json({ id: Number(id), ...d })
  }
  return json({ erro: 'Método não permitido' }, 405)
}

/* ---------- Novidades ---------- */
function lerNovidade(b) {
  const d = {
    titulo: txt(b.titulo, 140), texto: txt(b.texto, 1500),
    data: txt(b.data, 10), imagem: txt(b.imagem, 200),
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data)) d.data = new Date().toISOString().slice(0, 10)
  if (!d.titulo) return { erro: 'O título é obrigatório.' }
  if (d.imagem && !IMAGEM_OK.test(d.imagem)) return { erro: 'Imagem inválida.' }
  return { d }
}

async function novidades(request, env, id) {
  const m = request.method
  if (m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM novidades ORDER BY data DESC, id DESC').all()
    return json(r.results)
  }
  if (m === 'DELETE' && id) {
    const antiga = await env.DB.prepare('SELECT imagem FROM novidades WHERE id = ?').bind(id).first()
    await env.DB.prepare('DELETE FROM novidades WHERE id = ?').bind(id).run()
    await apagarImagem(env, antiga?.imagem)
    return json({ ok: true })
  }
  if (m === 'POST' || m === 'PUT') {
    const { d, erro } = lerNovidade(await request.json())
    if (erro) return json({ erro }, 400)
    if (m === 'POST') {
      const r = await env.DB.prepare('INSERT INTO novidades (data, titulo, texto, imagem) VALUES (?,?,?,?)')
        .bind(d.data, d.titulo, d.texto, d.imagem).run()
      return json({ id: r.meta.last_row_id, ...d }, 201)
    }
    const antiga = await env.DB.prepare('SELECT imagem FROM novidades WHERE id = ?').bind(id).first()
    await env.DB.prepare('UPDATE novidades SET data=?, titulo=?, texto=?, imagem=? WHERE id=?')
      .bind(d.data, d.titulo, d.texto, d.imagem, id).run()
    if (antiga?.imagem !== d.imagem) await apagarImagem(env, antiga?.imagem)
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
    if (recurso === 'categorias') return await categorias(request, env, id)
    if (recurso === 'novidades') return await novidades(request, env, id)
    if (recurso === 'videos') return await videos(request, env)
    if (recurso === 'upload') return await upload(request, env)
    if (recurso === 'upload-video') return await uploadVideo(request, env)
    return json({ erro: 'Não encontrado' }, 404)
  } catch {
    return json({ erro: 'Erro no servidor. Tente novamente.' }, 500)
  }
}
