import { servicos } from '../data/site.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
import VideoEmbed from '../components/VideoEmbed.jsx'
import { useContent } from '../hooks/useContent.js'
export default function Services() {
  const { videos } = useContent()
  return (
    <Section id="servicos" titulo="Os nossos serviços" subtitulo="Do projeto à manutenção, tratamos da parte técnica para se concentrar no negócio.">
      <ul className="service-highlights">
        <li>Instalação profissional</li>
        <li>Equipamentos das melhores marcas</li>
        <li>Apoio depois da instalação</li>
      </ul>
      <VideoEmbed youtube={videos.servicos?.youtube} video={videos.servicos?.video} poster={videos.servicos?.poster} titulo="Os nossos serviços" />
      <div className="grid">
        {servicos.map(s => (
          <Card key={s.titulo} className="service-card" style={{ '--service-image': `url("${s.imagem}")` }} icone={s.icone} titulo={s.titulo}>
            <p>{s.texto}</p>
            <ul>{s.pontos.map(p => <li key={p}>{p}</li>)}</ul>
          </Card>
        ))}
      </div>
    </Section>
  )
}
