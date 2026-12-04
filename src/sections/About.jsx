import { sobre } from '../data/site.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
import VideoEmbed from '../components/VideoEmbed.jsx'
import { useContent } from '../hooks/useContent.js'
export default function About() {
  const { videos } = useContent()
  return (
    <Section id="sobre" titulo="Sobre a First Connection">
      {sobre.paragrafos.map(p => <p key={p} className="sub" style={{ marginBottom: 12 }}>{p}</p>)}
      <VideoEmbed youtube={videos.sobre?.youtube} video={videos.sobre?.video} poster={videos.sobre?.poster} titulo="Sobre a First Connection" />
      <div className="grid" style={{ marginTop: 20 }}>
        {sobre.valores.map(([t, d]) => <Card key={t} titulo={t}><p>{d}</p></Card>)}
      </div>
    </Section>
  )
}