import { useEffect, useRef } from 'react'
import { startConstellation } from '../utils/constellation.js'

// Camada 1 (frente): constelação de nós. hostRef = elemento do Hero que recebe o rato/toque.
export default function NetworkCanvas({ hostRef }) {
  const ref = useRef(null)
  useEffect(() => startConstellation(ref.current, hostRef.current), [hostRef])
  return <canvas ref={ref} className="hero-net" aria-hidden="true" />
}
