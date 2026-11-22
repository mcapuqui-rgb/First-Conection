import { processo } from '../data/site.js'
import Section from '../components/Section.jsx'
export default function Process() {
  return (
    <Section id="processo" alt titulo="Como trabalhamos">
      <ol className="steps">
        {processo.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
      </ol>
    </Section>
  )
}
