import { useState } from 'react'
import { categorias } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import Section from '../components/Section.jsx'
import Button from '../components/Button.jsx'

export default function Products() {
  const [ativa, setAtiva] = useState('todas')
  const [expandido, setExpandido] = useState('')
  const visiveis = ativa === 'todas' ? categorias : categorias.filter(c => c.id === ativa)
  return (
    <Section id="produtos" alt titulo="Produtos por categoria" subtitulo="Escolha uma categoria para ver os equipamentos disponíveis, com o aconselhamento de quem instala.">
      <div className="cats" role="group" aria-label="Categorias de produtos">
        <button className="cat" aria-pressed={ativa === 'todas'} onClick={() => setAtiva('todas')}>Todas</button>
        {categorias.map(c => (
          <button key={c.id} className="cat" aria-pressed={ativa === c.id} onClick={() => setAtiva(c.id)}>{c.titulo}</button>
        ))}
      </div>

      {visiveis.map(c => (
        <div className="catblock" key={c.id}>
          <div className="cathead">
            <div className="ico" aria-hidden="true">{c.icone}</div>
            <h3>{c.titulo}</h3>
          </div>
          <p className="sub" style={{ margin: '0 0 6px' }}>{c.texto}</p>
          {c.marcas.length > 0 && <p className="brands">Marcas: {c.marcas.join(' · ')}</p>}
          <div className="grid">
            {c.artigos.map(artigo => {
              const { nome, imagem, descricao } = artigo
              const chave = `${c.id}:${nome}`
              const aberto = expandido === chave
              return (
                <article className={`product-card${aberto ? ' is-open' : ''}`} key={chave}>
                  <button
                    className="product-card__trigger"
                    type="button"
                    aria-expanded={aberto}
                    onClick={() => setExpandido(aberto ? '' : chave)}
                  >
                    <img src={imagem || c.imagem} alt="" loading="lazy" />
                    <span>{nome}</span>
                  </button>
                  <div className="product-card__details">
                    <button className="product-card__close" type="button" aria-label={`Fechar detalhes de ${nome}`} onClick={event => {
                      setExpandido('')
                      event.currentTarget.closest('.product-card')?.querySelector('.product-card__trigger')?.focus()
                    }}>×</button>
                    <h3>{nome}</h3>
                    <p>{descricao || c.texto}</p>
                    <a href={waLink(`Olá, gostaria de um orçamento para: ${nome} (${c.titulo}).`)} target="_blank" rel="noopener noreferrer">Pedir orçamento</a>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      ))}

      <p>Não encontra o que procura? <Button href={waLink()} variant="b2">Perguntar no WhatsApp</Button></p>
    </Section>
  )
}
