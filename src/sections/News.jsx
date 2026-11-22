import { novidades, site } from '../data/site.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
export default function News() {
  return (
    <Section id="novidades" alt titulo="Novidades" subtitulo="Acompanhe as nossas campanhas e dicas.">
      <div className="grid news">
        {novidades.map(n => (
          <Card key={n.titulo} titulo={n.titulo}><small>{n.data}</small><p>{n.texto}</p></Card>
        ))}
      </div>
      <p><a href={site.instagram}>Ver mais nas redes sociais</a></p>
    </Section>
  )
}
