import { useRef } from 'react'
import { hero } from '../data/site.js'
import Button from '../components/Button.jsx'
import HeroSlides from '../components/HeroSlides.jsx'
import NetworkCanvas from '../components/NetworkCanvas.jsx'
import { waLink } from '../utils/whatsapp.js'

export default function Hero() {
  const host = useRef(null)
  return (
    <section className="hero" id="inicio" ref={host}>
      <HeroSlides />
      <div className="hero-veil" aria-hidden="true" />
      <NetworkCanvas hostRef={host} />
      <div className="w">
        <h1>{hero.titulo}</h1>
        <p>{hero.subtitulo}</p>
        <div className="row">
          <Button href="#contacto">Pedir orçamento</Button>
          <Button href={waLink()} variant="b2">Falar no WhatsApp</Button>
        </div>
        <ul className="tags">{hero.destaques.map(d => <li key={d}>{d}</li>)}</ul>
      </div>
    </section>
  )
}
