import { sobre } from '../data/site.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
export default function About() {
  return (
    <Section id="sobre" titulo="Sobre a First Connection">
      {sobre.paragrafos.map(p => <p key={p} className="sub" style={{ marginBottom: 12 }}>{p}</p>)}
      <div className="grid" style={{ marginTop: 20 }}>
        {sobre.valores.map(([t, d]) => <Card key={t} titulo={t}><p>{d}</p></Card>)}
      </div>
    </Section>
  )
}