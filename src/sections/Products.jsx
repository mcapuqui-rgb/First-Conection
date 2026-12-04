import { useEffect, useRef, useState } from 'react'
import { waLink } from '../utils/whatsapp.js'
import { formatPreco } from '../utils/format.js'
import { useContent } from '../hooks/useContent.js'
import Section from '../components/Section.jsx'
import Button from '../components/Button.jsx'

function Detalhes({ produto, categorias, aoFechar }) {
  const fechar = useRef(null)
  useEffect(() => {
    const anterior = document.activeElement
    fechar.current?.focus()
    const tecla = e => e.key === 'Escape' && aoFechar()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
      anterior?.focus?.()
    }
  }, [aoFechar])

  const { nome, modelo, preco, descricao, imagem, categoria } = produto
  const nomeCategoria = categorias.find(c => c.id === categoria)?.nome
  return (
    <div className="mk-overlay" onClick={e => e.target === e.currentTarget && aoFechar()}>
      <div className="mk-detail" role="dialog" aria-modal="true" aria-label={nome}>
        <button ref={fechar} className="mk-detail__close" type="button" aria-label="Fechar" onClick={aoFechar}>×</button>
        <div className="mk-detail__img">{imagem && <img src={imagem} alt={nome} />}</div>
        <div className="mk-detail__body">
          <p className="mk-detail__price">{formatPreco(preco)}</p>
          <h3>{nome}</h3>
          {modelo && <p className="mk-detail__model">Modelo: {modelo}</p>}
          {nomeCategoria && <p className="mk-detail__cat">{nomeCategoria}</p>}
          {descricao && <p className="mk-detail__desc">{descricao}</p>}
          <a className="mk-detail__cta" href={waLink(`Olá, gostaria de um orçamento para: ${nome}${modelo ? ` (${modelo})` : ''}.`)} target="_blank" rel="noopener noreferrer">
            Pedir orçamento no WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

export default function Products() {
  const { produtos, categorias, pronto } = useContent()
  const [ativa, setAtiva] = useState('todas')
  const [aberto, setAberto] = useState(null)
  const lista = produtos.filter(p => ativa === 'todas' || p.categoria === ativa)

  return (
    <Section id="produtos" alt titulo="Produtos por categoria" subtitulo="Escolha uma categoria e toque num produto para ver os detalhes.">
      <div className="cats" role="group" aria-label="Categorias de produtos">
        <button className="cat" aria-pressed={ativa === 'todas'} onClick={() => setAtiva('todas')}>Todas</button>
        {categorias.map(c => (
          <button key={c.id} className="cat" aria-pressed={ativa === c.id} onClick={() => setAtiva(c.id)}>
            <span aria-hidden="true">{c.icone || '📦'} </span>{c.nome}
          </button>
        ))}
      </div>

      {!pronto && <p className="sub">A carregar produtos…</p>}
      {pronto && lista.length === 0 && <p className="sub">Ainda não há produtos nesta categoria.</p>}

      <div className="mk-grid">
        {lista.map(p => (
          <button key={p.id} className="mk-card" type="button" onClick={() => setAberto(p)}>
            <span className="mk-card__img">
              {p.imagem ? <img src={p.imagem} alt="" loading="lazy" /> : <span aria-hidden="true">📦</span>}
            </span>
            <span className="mk-card__price">{formatPreco(p.preco)}</span>
            <span className="mk-card__name">{p.nome}</span>
          </button>
        ))}
      </div>

      {aberto && <Detalhes produto={aberto} categorias={categorias} aoFechar={() => setAberto(null)} />}

      <p style={{ marginTop: 24 }}>Não encontra o que procura? <Button href={waLink()} variant="b2">Perguntar no WhatsApp</Button></p>
    </Section>
  )
}
