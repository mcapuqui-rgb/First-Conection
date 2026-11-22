import { useState } from 'react'
import { categorias } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'

export default function Products() {
  const [ativa, setAtiva] = useState('todas')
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
            {c.artigos.map(a => (
              <Card key={a} className="item">
                <h3>{a}</h3>
                <a href={waLink(`Olá, gostaria de um orçamento para: ${a} (${c.titulo}).`)} target="_blank" rel="noopener noreferrer">Pedir orçamento</a>
              </Card>
            ))}
          </div>
        </div>
      ))}

      <p>Não encontra o que procura? <Button href={waLink()} variant="b2">Perguntar no WhatsApp</Button></p>
    </Section>
  )
}
