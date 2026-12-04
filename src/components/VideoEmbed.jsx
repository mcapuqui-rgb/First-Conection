import { useState } from 'react'
import { youtubeId } from '../utils/youtube.js'

// Mostra o preview e só inicia a reprodução quando se clica.
export default function VideoEmbed({ youtube, video, poster, titulo }) {
  const [ligado, setLigado] = useState(false)
  const id = youtubeId(youtube)
  if (!video && !id) return null
  return (
    <div className="video-embed-wrap">
      <div className="video-embed">
        {ligado && video ? (
          <video src={video} poster={poster} controls autoPlay playsInline preload="metadata" />
        ) : ligado && id ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={titulo}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setLigado(true)} aria-label={`Ver vídeo: ${titulo}`}>
            <img src={poster || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="video-embed__play" aria-hidden="true">▶</span>
          </button>
        )}
      </div>
      {video && id && <a className="video-embed__fallback" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Ver alternativa no YouTube</a>}
    </div>
  )
}
