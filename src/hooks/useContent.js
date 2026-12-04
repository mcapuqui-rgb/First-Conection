import { useEffect, useState } from 'react'
import { categorias, novidades as novidadesBase } from '../data/site.js'

// Se a API não responder (ex.: `npm run dev` sem Cloudflare), o site usa o conteúdo de site.js.
const reserva = {
  produtos: categorias.flatMap(c => c.artigos.map((a, i) => ({
    id: `${c.id}-${i}`, categoria: c.id, nome: a.nome, modelo: '', preco: null, descricao: a.descricao, imagem: a.imagem,
  }))),
  categorias: categorias.map(({ id, titulo, icone }, ordem) => ({ id, nome: titulo, icone, ordem })),
  novidades: novidadesBase.map((n, i) => ({ id: `n${i}`, ...n })),
  videos: Object.fromEntries(['servicos', 'sobre', 'formacao'].map(k => [k, { youtube: '', video: '', poster: '' }])),
}

let cache
let pedido

export function useContent() {
  const [estado, setEstado] = useState(cache ? { ...cache, pronto: true } : { ...reserva, pronto: false })
  useEffect(() => {
    if (cache) return
    pedido ||= fetch('/api/content')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => (Array.isArray(d.produtos) && Array.isArray(d.categorias) ? d : Promise.reject()))
      .catch(() => reserva)
    let ativo = true
    pedido.then(d => { cache = d; if (ativo) setEstado({ ...d, pronto: true }) })
    return () => { ativo = false }
  }, [])
  return estado
}
