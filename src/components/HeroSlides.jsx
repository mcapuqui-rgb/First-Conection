import { useState, useEffect } from 'react'
import { heroImagens } from '../data/site.js'

// Camada 3 (fundo): imagens que se alternam sozinhas.
export default function HeroSlides({ intervalo = 6000 }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (heroImagens.length < 2) return
    const id = setTimeout(() => setI(n => (n + 1) % heroImagens.length), heroImagens[i].duracaoMs ?? intervalo)
    return () => clearTimeout(id)
  }, [i, intervalo])
  return (
    <div className="hero-slides" aria-hidden="true">
      {heroImagens.map(({ src }, k) => <img key={src} src={src} alt="" className={k === i ? 'on' : ''} />)}
    </div>
  )
}
