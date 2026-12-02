import { useState } from 'react'
import { youtubeId } from '../utils/youtube.js'

// Mostra a miniatura do YouTube e só carrega o vídeo quando se clica (mais rápido e sem cookies até lá).
export default function VideoEmbed({ url, titulo }) {
  const [ligado, setLigado] = useState(false)
  const id = youtubeId(url)
  if (!id) return null
  return (
    <div className="video-embed">
      {ligado ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={titulo}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setLigado(true)} aria-label={`Ver vídeo: ${titulo}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="video-embed__play" aria-hidden="true">▶</span>
        </button>
      )}
    </div>
  )
}
