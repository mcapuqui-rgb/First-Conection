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
      <div className="training-layout">
        <div className="training-topics card">
          <h3>Temas que podem ser abordados</h3>
          <ul>
            {formacao.pontos.map(ponto => <li key={ponto}>{ponto}</li>)}
          </ul>
          <p>{formacao.abrangencia}</p>
        </div>
        <VideoEmbed youtube={videos.formacao?.youtube} video={videos.formacao?.video} poster={videos.formacao?.poster} titulo="Formação e capacitação técnica" />
      </div>
      <Button href={waLink(formacao.mensagem)}>Contactar</Button>
    </Section>
  )
}
