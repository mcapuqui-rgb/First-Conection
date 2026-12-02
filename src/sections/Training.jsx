import { formacao } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import { useContent } from '../hooks/useContent.js'
import Section from '../components/Section.jsx'
import Button from '../components/Button.jsx'
import VideoEmbed from '../components/VideoEmbed.jsx'
export default function Training() {
  const { videos } = useContent()
  return (
    <Section id="formacao" titulo="Formação e capacitação técnica" subtitulo={formacao.texto}>
      <VideoEmbed url={videos.formacao} titulo="Formação e capacitação técnica" />
      <Button href={waLink(formacao.mensagem)}>Contactar</Button>
    </Section>
  )
}
