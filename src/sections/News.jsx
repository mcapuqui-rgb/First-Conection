import { useEffect, useRef, useState } from 'react'
import { site } from '../data/site.js'
import { formatData } from '../utils/format.js'
import { useContent } from '../hooks/useContent.js'
import Section from '../components/Section.jsx'

function NewsCard({ noticia }) {
  const { id, titulo, data, texto, imagem } = noticia
  const cardRef = useRef(null)
  const contentRef = useRef(null)
  const [expandido, setExpandido] = useState(false)
  const [temExcesso, setTemExcesso] = useState(false)

  useEffect(() => {
    const card = cardRef.current
    const content = contentRef.current
    if (!card || !content || expandido) return

    const medir = () => setTemExcesso(card.scrollHeight > card.clientHeight + 1)
    medir()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir)
    observer?.observe(content)
    window.addEventListener('resize', medir)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [expandido, titulo, texto, imagem])

  const alternar = () => {
    if (temExcesso) setExpandido(valor => !valor)
  }

  const ativarComTeclado = e => {
    if (temExcesso && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      alternar()
    }
  }

  return (
    <article
      ref={cardRef}
      className={`card news__card${temExcesso ? ' news__card--expansivel' : ''}${expandido ? ' news__card--expandido' : ''}`}
      onClick={alternar}
      onKeyDown={ativarComTeclado}
      role={temExcesso ? 'button' : undefined}
      tabIndex={temExcesso ? 0 : undefined}
      aria-expanded={temExcesso ? expandido : undefined}
    >
      <div ref={contentRef}>
        {imagem && <img className="news__image" src={imagem} alt="" loading="lazy" />}
        <h3>{titulo}</h3>
        <small>{formatData(data)}</small>
        <p>{texto}</p>
      </div>
      {temExcesso && <span className="news__toggle">{expandido ? 'Mostrar menos' : 'Ler mais'}</span>}
    </article>
  )
}

export default function News() {
  const { novidades } = useContent()
  return (
    <Section id="novidades" alt titulo="Novidades" subtitulo="Acompanhe as nossas campanhas e dicas.">
      <div className="grid news">
        {novidades.map(n => <NewsCard key={n.id} noticia={n} />)}
      </div>
      <p><a href={site.instagram}>Ver mais nas redes sociais</a></p>
    </Section>
  )
}
