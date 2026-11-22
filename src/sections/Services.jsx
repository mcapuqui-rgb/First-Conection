import { servicos } from '../data/site.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'
export default function Services() {
  return (
    <Section id="servicos" titulo="Os nossos serviços" subtitulo="Do projeto à manutenção, tratamos da parte técnica para se concentrar no negócio.">
      <div className="grid">
        {servicos.map(s => (
          <Card key={s.titulo} icone={s.icone} titulo={s.titulo}>
            <p>{s.texto}</p>
            <ul>{s.pontos.map(p => <li key={p}>{p}</li>)}</ul>
          </Card>
        ))}
      </div>
    </Section>
  )
}
