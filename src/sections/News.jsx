import { site } from '../data/site.js'
import { formatData } from '../utils/format.js'
import { useContent } from '../hooks/useContent.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
export default function News() {
  const { novidades } = useContent()
  return (
    <Section id="novidades" alt titulo="Novidades" subtitulo="Acompanhe as nossas campanhas e dicas.">
      <div className="grid news">
        {novidades.map(n => (
          <Card key={n.id} className="news__card">
            {n.imagem && <img className="news__image" src={n.imagem} alt="" loading="lazy" />}
            <h3>{n.titulo}</h3>
            <small>{formatData(n.data)}</small>
            <p>{n.texto}</p>
          </Card>
        ))}
      </div>
      <p><a href={site.instagram}>Ver mais nas redes sociais</a></p>
    </Section>
  )
}
