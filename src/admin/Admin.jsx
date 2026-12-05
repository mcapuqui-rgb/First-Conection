import { useCallback, useEffect, useState } from 'react'
import './admin.css'
import { youtubeId } from '../utils/youtube.js'
import { formatPreco, formatData } from '../utils/format.js'

async function api(caminho, { json, ...opcoes } = {}) {
  const r = await fetch(`/api/${caminho}`, {
    credentials: 'same-origin',
    ...opcoes,
    headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...opcoes.headers },
    body: json !== undefined ? JSON.stringify(json) : opcoes.body,
  })
  let dados = null
  try { dados = await r.json() } catch { /* sem corpo */ }
  if (!r.ok) throw Object.assign(new Error(dados?.erro || 'Erro inesperado.'), { status: r.status })
  return dados
}

// Reduz a imagem para no máximo 1000 px e JPEG, para ficar leve e carregar depressa.
function reduzirImagem(ficheiro) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(ficheiro)
    const img = new Image()
    img.onload = () => {
      const escala = Math.min(1, 1000 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * escala)
      c.height = Math.round(img.height * escala)
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      c.toBlob(b => (b ? resolve(b) : reject(new Error('Não foi possível processar a imagem.'))), 'image/jpeg', 0.85)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Ficheiro de imagem inválido.')) }
    img.src = url
  })
}

function Aviso({ aviso }) {
  return aviso ? <div className={`adm__aviso${aviso.ok ? ' adm__aviso--ok' : ''}`} role="alert">{aviso.texto}</div> : null
}

/* ---------- Login ---------- */
function Login({ aoEntrar }) {
  const [usuario, setUsuario] = useState('')
  const [palavra, setPalavra] = useState('')
  const [aviso, setAviso] = useState(null)
  const [a, setA] = useState(false)
  const entrar = async e => {
    e.preventDefault()
    setA(true); setAviso(null)
    try {
      await api('login', { method: 'POST', json: { usuario, palavra_passe: palavra } })
      aoEntrar()
    } catch (err) { setAviso({ texto: err.message }) }
    setA(false)
  }
  return (
    <form className="adm adm__login adm__card" onSubmit={entrar}>
      <h1 style={{ marginBottom: 16 }}>Painel First Connection</h1>
      <Aviso aviso={aviso} />
      <label>Utilizador<input type="text" autoComplete="username" value={usuario} onChange={e => setUsuario(e.target.value)} required /></label>
      <label>Palavra-passe<input type="password" autoComplete="current-password" value={palavra} onChange={e => setPalavra(e.target.value)} required /></label>
      <button className="adm__btn" disabled={a}>{a ? 'A entrar…' : 'Entrar'}</button>
    </form>
  )
}

/* ---------- Produtos ---------- */
function FormProduto({ inicial, categorias, aoGuardar, aoCancelar, aoErro }) {
  const produtoVazio = { categoria: categorias[0]?.id || '', nome: '', modelo: '', preco: '', descricao: '', imagem: '' }
  const [p, setP] = useState({ ...produtoVazio, ...inicial, preco: inicial.preco ?? '' })
  const [a, setA] = useState(false)
  const campo = k => e => setP({ ...p, [k]: e.target.value })

  const escolherImagem = async e => {
    const f = e.target.files?.[0]
    if (!f) return
    setA(true)
    try {
      const blob = await reduzirImagem(f)
      const { url } = await api('admin/upload', { method: 'POST', body: blob, headers: { 'Content-Type': 'image/jpeg' } })
      setP(x => ({ ...x, imagem: url }))
    } catch (err) { aoErro(err.message) }
    setA(false)
  }

  const guardar = async e => {
    e.preventDefault()
    setA(true)
    try {
      const rota = p.id ? `admin/produtos/${p.id}` : 'admin/produtos'
      await api(rota, { method: p.id ? 'PUT' : 'POST', json: p })
      aoGuardar()
    } catch (err) { aoErro(err.message) }
    setA(false)
  }

  return (
    <form className="adm__card" onSubmit={guardar}>
      <h2>{p.id ? 'Editar produto' : 'Novo produto'}</h2>
      <label>Categoria
        <select value={p.categoria} onChange={campo('categoria')}>
          {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </label>
      <label>Nome<input type="text" value={p.nome} onChange={campo('nome')} maxLength={120} required /></label>
      <div className="adm__row">
        <label>Modelo (opcional)<input type="text" value={p.modelo} onChange={campo('modelo')} maxLength={120} /></label>
        <label>Preço (Kz)<input type="number" min="0" step="1" inputMode="numeric" value={p.preco} onChange={campo('preco')} />
          <span className="adm__hint">Deixe em branco para mostrar "Sob consulta".</span></label>
      </div>
      <label>Descrição<textarea value={p.descricao} onChange={campo('descricao')} maxLength={2000} /></label>
      <label>Imagem
        <input type="file" accept="image/*" onChange={escolherImagem} />
        <span className="adm__hint">É reduzida automaticamente antes de enviar.</span>
      </label>
      {p.imagem && <p><img src={p.imagem} alt="" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 10 }} /></p>}
      <div className="adm__actions">
        <button className="adm__btn" disabled={a}>{a ? 'A processar…' : 'Guardar'}</button>
        <button type="button" className="adm__btn adm__btn--sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

function Produtos({ aviso }) {
  const [lista, setLista] = useState(null)
  const [categorias, setCategorias] = useState(null)
  const [edicao, setEdicao] = useState(null)
  const carregar = useCallback(async () => {
    try {
      const [produtos, opcoes] = await Promise.all([api('admin/produtos'), api('admin/categorias')])
      setLista(produtos)
      setCategorias(opcoes)
    } catch (e) { aviso(e.message) }
  }, [aviso])
  useEffect(() => { carregar() }, [carregar])

  const apagar = async p => {
    if (!window.confirm(`Apagar "${p.nome}"?`)) return
    try { await api(`admin/produtos/${p.id}`, { method: 'DELETE' }); aviso('Produto apagado.', true); carregar() }
    catch (e) { aviso(e.message) }
  }

  if (edicao) {
    return <FormProduto inicial={edicao} categorias={categorias || []} aoErro={aviso} aoCancelar={() => setEdicao(null)}
      aoGuardar={() => { setEdicao(null); aviso('Produto guardado.', true); carregar() }} />
  }
  return (
    <>
      <div className="adm__actions" style={{ marginBottom: 14 }}>
        <button className="adm__btn" disabled={!categorias?.length} onClick={() => setEdicao({})}>+ Novo produto</button>
      </div>
      {!lista && <p>A carregar…</p>}
      <ul className="adm__list">
        {lista?.map(p => (
          <li className="adm__item" key={p.id}>
            {p.imagem ? <img src={p.imagem} alt="" /> : <span className="adm__thumb">📦</span>}
            <div><b>{p.nome}</b><small>{formatPreco(p.preco)}{p.modelo ? ` · ${p.modelo}` : ''} · {categorias?.find(c => c.id === p.categoria)?.nome || p.categoria}</small></div>
            <button className="adm__btn adm__btn--sec" onClick={() => setEdicao(p)}>Editar</button>
            <button className="adm__btn adm__btn--del" onClick={() => apagar(p)}>Apagar</button>
          </li>
        ))}
      </ul>
      {lista?.length === 0 && <p>Ainda não há produtos.</p>}
    </>
  )
}

/* ---------- Categorias ---------- */
function FormCategoria({ inicial, aoGuardar, aoCancelar, aoErro }) {
  const [categoria, setCategoria] = useState({ nome: '', icone: '📦', ...inicial })
  const [a, setA] = useState(false)

  const guardar = async e => {
    e.preventDefault()
    setA(true)
    try {
      const rota = categoria.id ? `admin/categorias/${categoria.id}` : 'admin/categorias'
      await api(rota, { method: categoria.id ? 'PUT' : 'POST', json: categoria })
      aoGuardar()
    } catch (err) { aoErro(err.message) }
    setA(false)
  }

  return (
    <form className="adm__card" onSubmit={guardar}>
      <h2>{categoria.id ? 'Editar categoria' : 'Nova categoria'}</h2>
      <label>Nome<input type="text" value={categoria.nome} maxLength={80} required
        onChange={e => setCategoria({ ...categoria, nome: e.target.value })} /></label>
      <label>Ícone (emoji, opcional)<input type="text" value={categoria.icone} maxLength={8}
        onChange={e => setCategoria({ ...categoria, icone: e.target.value })} /></label>
      <div className="adm__actions">
        <button className="adm__btn" disabled={a}>{a ? 'A guardar…' : 'Guardar categoria'}</button>
        <button type="button" className="adm__btn adm__btn--sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

function Categorias({ aviso }) {
  const [lista, setLista] = useState(null)
  const [edicao, setEdicao] = useState(null)
  const carregar = useCallback(() => api('admin/categorias').then(setLista).catch(e => aviso(e.message)), [aviso])
  useEffect(() => { carregar() }, [carregar])

  const apagar = async categoria => {
    if (Number(categoria.quantidade_produtos) > 0) return
    if (!window.confirm(`Apagar a categoria "${categoria.nome}"?`)) return
    try {
      await api(`admin/categorias/${categoria.id}`, { method: 'DELETE' })
      aviso('Categoria apagada.', true)
      carregar()
    } catch (e) { aviso(e.message) }
  }

  if (edicao) {
    return <FormCategoria inicial={edicao} aoErro={aviso} aoCancelar={() => setEdicao(null)}
      aoGuardar={() => { setEdicao(null); aviso('Categoria guardada.', true); carregar() }} />
  }

  return (
    <>
      <div className="adm__actions" style={{ marginBottom: 14 }}>
        <button className="adm__btn" onClick={() => setEdicao({})}>+ Nova categoria</button>
      </div>
      {!lista && <p>A carregar…</p>}
      <ul className="adm__list">
        {lista?.map(c => {
          const quantidade = Number(c.quantidade_produtos)
          return (
            <li className="adm__item" key={c.id}>
              <span className="adm__thumb" aria-hidden="true">{c.icone || '📦'}</span>
              <div><b>{c.nome}</b><small>{quantidade} {quantidade === 1 ? 'produto' : 'produtos'}</small></div>
              <button className="adm__btn adm__btn--sec" onClick={() => setEdicao(c)}>Editar</button>
              <button className="adm__btn adm__btn--del" disabled={quantidade > 0}
                title={quantidade > 0 ? 'Mova ou apague os produtos desta categoria primeiro.' : undefined}
                onClick={() => apagar(c)}>Apagar</button>
            </li>
          )
        })}
      </ul>
      {lista?.length === 0 && <p>Ainda não há categorias.</p>}
    </>
  )
}

/* ---------- Novidades ---------- */
const hoje = () => new Date().toISOString().slice(0, 10)

function Novidades({ aviso }) {
  const [lista, setLista] = useState(null)
  const [n, setN] = useState(null)
  const [a, setA] = useState(false)
  const carregar = useCallback(() => api('admin/novidades').then(setLista).catch(e => aviso(e.message)), [aviso])
  useEffect(() => { carregar() }, [carregar])

  const escolherImagem = async e => {
    const ficheiro = e.target.files?.[0]
    if (!ficheiro) return
    setA(true)
    try {
      const blob = await reduzirImagem(ficheiro)
      const { url } = await api('admin/upload', { method: 'POST', body: blob, headers: { 'Content-Type': 'image/jpeg' } })
      setN(atual => ({ ...atual, imagem: url }))
    } catch (err) { aviso(err.message) }
    setA(false)
    e.target.value = ''
  }

  const guardar = async e => {
    e.preventDefault()
    setA(true)
    try {
      await api(n.id ? `admin/novidades/${n.id}` : 'admin/novidades', { method: n.id ? 'PUT' : 'POST', json: n })
      setN(null); aviso('Notícia guardada.', true); carregar()
    } catch (err) { aviso(err.message) }
    setA(false)
  }
  const apagar = async x => {
    if (!window.confirm(`Apagar "${x.titulo}"?`)) return
    try { await api(`admin/novidades/${x.id}`, { method: 'DELETE' }); aviso('Notícia apagada.', true); carregar() }
    catch (err) { aviso(err.message) }
  }

  if (n) {
    return (
      <form className="adm__card" onSubmit={guardar}>
        <h2>{n.id ? 'Editar notícia' : 'Nova notícia'}</h2>
        <label>Título<input type="text" value={n.titulo} maxLength={140} required onChange={e => setN({ ...n, titulo: e.target.value })} /></label>
        <label>Data<input type="date" value={n.data} onChange={e => setN({ ...n, data: e.target.value })} /></label>
        <label>Texto<textarea value={n.texto} maxLength={1500} onChange={e => setN({ ...n, texto: e.target.value })} /></label>
        <label>Imagem (opcional)
          <input type="file" accept="image/*" onChange={escolherImagem} />
          <span className="adm__hint">A imagem é reduzida automaticamente antes do envio.</span>
        </label>
        {n.imagem && (
          <div className="adm__actions">
            <img src={n.imagem} alt="Pré-visualização da notícia" style={{ width: 160, maxHeight: 120, objectFit: 'cover', borderRadius: 8 }} />
            <button type="button" className="adm__btn adm__btn--del" onClick={() => setN({ ...n, imagem: '' })}>Remover imagem</button>
          </div>
        )}
        <div className="adm__actions">
          <button className="adm__btn" disabled={a}>Guardar</button>
          <button type="button" className="adm__btn adm__btn--sec" onClick={() => setN(null)}>Cancelar</button>
        </div>
      </form>
    )
  }
  return (
    <>
      <div className="adm__actions" style={{ marginBottom: 14 }}>
        <button className="adm__btn" onClick={() => setN({ titulo: '', texto: '', data: hoje() })}>+ Nova notícia</button>
      </div>
      {!lista && <p>A carregar…</p>}
      <ul className="adm__list">
        {lista?.map(x => (
          <li className="adm__item" key={x.id}>
            {x.imagem && <img src={x.imagem} alt="" />}
            <div><b>{x.titulo}</b><small>{formatData(x.data)}</small></div>
            <button className="adm__btn adm__btn--sec" onClick={() => setN(x)}>Editar</button>
            <button className="adm__btn adm__btn--del" onClick={() => apagar(x)}>Apagar</button>
          </li>
        ))}
      </ul>
    </>
  )
}

/* ---------- Vídeos ---------- */
const VIDEOS = [
  ['servicos', 'Nossos serviços'],
  ['sobre', 'Sobre a First Connection'],
  ['formacao', 'Formação e capacitação'],
]

const videoVazio = () => ({ youtube: '', video: '', poster: '' })

function Videos({ aviso }) {
  const [v, setV] = useState(null)
  const [a, setA] = useState(false)
  useEffect(() => {
    api('admin/videos').then(d => setV(Object.fromEntries(VIDEOS.map(([k]) => [k, { ...videoVazio(), ...d[k] }]))))
      .catch(e => aviso(e.message))
  }, [aviso])
  if (!v) return <p>A carregar…</p>

  const escolherFicheiro = (k, tipo) => async e => {
    const ficheiro = e.target.files?.[0]
    if (!ficheiro) return
    setA(true)
    try {
      if (tipo === 'video' && ficheiro.size > 10 * 1024 * 1024) throw new Error('Vídeo demasiado grande (máx. 10 MB).')
      const body = tipo === 'video' ? ficheiro : await reduzirImagem(ficheiro)
      const contentType = tipo === 'video' ? 'video/mp4' : 'image/jpeg'
      const rota = tipo === 'video' ? 'admin/upload-video' : 'admin/upload'
      const { url } = await api(rota, { method: 'POST', body, headers: { 'Content-Type': contentType } })
      setV(atual => ({ ...atual, [k]: { ...atual[k], [tipo]: url } }))
    } catch (err) { aviso(err.message) }
    setA(false)
    e.target.value = ''
  }

  const guardar = async e => {
    e.preventDefault()
    setA(true)
    try { await api('admin/videos', { method: 'PUT', json: v }); aviso('Vídeos guardados.', true) }
    catch (err) { aviso(err.message) }
    setA(false)
  }
  return (
    <form className="adm__card" onSubmit={guardar}>
      <h2>Vídeos de apresentação</h2>
      <p className="adm__hint" style={{ marginBottom: 16 }}>Em cada secção, pode enviar um MP4 até 10 MB com uma imagem de pré-visualização. Se também indicar um link do YouTube, este fica guardado como alternativa.</p>
      {VIDEOS.map(([k, nome]) => {
        const slot = v[k]
        const id = youtubeId(slot.youtube)
        return (
          <div key={k} className="adm__card" style={{ padding: 14 }}>
            <h3>{nome}</h3>
            <label>Vídeo MP4
              <input type="file" accept="video/mp4,.mp4" onChange={escolherFicheiro(k, 'video')} />
              <span className="adm__hint">Máximo 10 MB; recomendado MP4 H.264.</span>
            </label>
            <label>Imagem de pré-visualização
              <input type="file" accept="image/*" onChange={escolherFicheiro(k, 'poster')} />
              <span className="adm__hint">A imagem é reduzida automaticamente antes do envio.</span>
            </label>
            {slot.video && (
              <div>
                <video src={slot.video} poster={slot.poster} controls preload="metadata" style={{ display: 'block', width: '100%', maxWidth: 360, borderRadius: 8 }} />
                <button type="button" className="adm__btn adm__btn--del" disabled={a}
                  onClick={() => setV(atual => ({ ...atual, [k]: { ...atual[k], video: '', poster: '' } }))}>
                  Remover vídeo e imagem
                </button>
              </div>
            )}
            {slot.poster && !slot.video && <img src={slot.poster} alt="" style={{ width: 160, borderRadius: 8 }} />}
            <label>Link alternativo do YouTube
              <input type="url" placeholder="https://www.youtube.com/watch?v=…" value={slot.youtube}
                onChange={e => setV(atual => ({ ...atual, [k]: { ...atual[k], youtube: e.target.value } }))} />
              {slot.youtube && !id && <span className="adm__hint" style={{ color: '#b42318' }}>Este link não parece ser do YouTube.</span>}
              {id && <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" style={{ marginTop: 8, width: 160, borderRadius: 8 }} />}
            </label>
          </div>
        )
      })}
      <button className="adm__btn" disabled={a}>{a ? 'A processar…' : 'Guardar vídeos'}</button>
    </form>
  )
}

/* ---------- Painel ---------- */
export default function Admin() {
  const [sessao, setSessao] = useState('a-verificar')
  const [aba, setAba] = useState('produtos')
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    document.title = 'Painel · First Connection'
    const meta = document.createElement('meta')
    meta.name = 'robots'; meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    api('me').then(() => setSessao('ok')).catch(() => setSessao('login'))
    return () => meta.remove()
  }, [])

  const mostrar = useCallback((texto, ok = false) => {
    setAviso({ texto, ok })
    if (texto.includes('Sessão expirada')) setSessao('login')
  }, [])

  const sair = async () => { await api('logout', { method: 'POST' }).catch(() => {}); setSessao('login') }

  if (sessao === 'a-verificar') return null
  if (sessao === 'login') return <Login aoEntrar={() => { setAviso(null); setSessao('ok') }} />

  const abas = [['produtos', 'Produtos'], ['categorias', 'Categorias'], ['novidades', 'Novidades'], ['videos', 'Vídeos']]
  return (
    <div className="adm">
      <div className="adm__top">
        <h1>Painel First Connection</h1>
        <div className="adm__actions">
          <a className="adm__btn adm__btn--sec" href="/" style={{ textDecoration: 'none' }}>Ver site</a>
          <button className="adm__btn adm__btn--sec" onClick={sair}>Sair</button>
        </div>
      </div>
      <div className="adm__tabs" role="tablist">
        {abas.map(([id, nome]) => (
          <button key={id} className="adm__tab" aria-pressed={aba === id} onClick={() => { setAba(id); setAviso(null) }}>{nome}</button>
        ))}
      </div>
      <Aviso aviso={aviso} />
      {aba === 'produtos' && <Produtos aviso={mostrar} />}
      {aba === 'categorias' && <Categorias aviso={mostrar} />}
      {aba === 'novidades' && <Novidades aviso={mostrar} />}
      {aba === 'videos' && <Videos aviso={mostrar} />}
    </div>
  )
}
