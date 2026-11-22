import { formacao } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import Section from '../components/Section.jsx'
import Button from '../components/Button.jsx'
export default function Training() {
  return (
    <Section id="formacao" titulo="Formação e capacitação técnica" subtitulo={formacao.texto}>
      <Button href={waLink(formacao.mensagem)}>Contactar</Button>
    </Section>
  )
}
