import { faq } from '../data/site.js'
import Section from '../components/Section.jsx'
export default function Faq() {
  return (
    <Section id="faq" titulo="Perguntas frequentes">
      {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </Section>
  )
}
