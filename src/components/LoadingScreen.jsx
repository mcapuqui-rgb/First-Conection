import { useEffect, useState } from 'react'
import { loadingAnimationSpeed } from '../data/site.js'

const DURACAO_BASE_MS = 1600
const DURACAO_MINIMA_MS = 500
const TRANSICAO_MS = 300

export default function LoadingScreen() {
  const [fase, setFase] = useState('visivel')

  useEffect(() => {
    const inicio = performance.now()
    let esconder
    let remover
    const terminar = () => {
      esconder = window.setTimeout(() => {
        setFase('a-sair')
        remover = window.setTimeout(() => setFase('oculto'), TRANSICAO_MS)
      }, Math.max(0, DURACAO_MINIMA_MS - (performance.now() - inicio)))
    }

    if (document.readyState === 'complete') terminar()
    else window.addEventListener('load', terminar, { once: true })

    return () => {
      window.removeEventListener('load', terminar)
      window.clearTimeout(esconder)
      window.clearTimeout(remover)
    }
  }, [])

  if (fase === 'oculto') return null

  return (
    <div className={`loading-screen${fase === 'a-sair' ? ' loading-screen--a-sair' : ''}`} role="status" aria-label="A carregar First Connection">
      <div className="loading-screen__brand" style={{ '--loading-duration': `${DURACAO_BASE_MS / loadingAnimationSpeed}ms` }}>
        <img className="loading-screen__logo" src="/loading-logo.png" alt="" />
      </div>
    </div>
  )
}
