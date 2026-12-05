import { useRef, useState } from 'react'
import { youtubeId } from '../utils/youtube.js'

// Mostra o preview e só inicia a reprodução quando se clica.
export default function VideoEmbed({ youtube, video, poster, titulo }) {
  const [ligado, setLigado] = useState(false)
  const [erroVideo, setErroVideo] = useState(false)
  const videoRef = useRef(null)
  const id = youtubeId(youtube)
  if (!video && !id) return null

  const iniciar = () => {
    setLigado(true)
    if (video) videoRef.current?.play()?.catch(() => setErroVideo(true))
  }

  return (
    <div className="video-embed-wrap">
      <div className="video-embed">
        {video && (
          <video
            ref={videoRef}
            src={video}
            poster={poster}
            controls={ligado}
            playsInline
            preload={ligado ? 'metadata' : 'none'}
            onError={() => setErroVideo(true)}
          />
        )}
        {!video && ligado && id ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={titulo}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : !ligado ? (
          <button type="button" onClick={iniciar} aria-label={`Ver vídeo: ${titulo}`}>
            <img src={poster || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="video-embed__play" aria-hidden="true">▶</span>
          </button>
        ) : null}
      </div>
      {erroVideo && <p className="video-embed__error" role="alert">Não foi possível reproduzir este MP4 neste dispositivo. Tente um ficheiro MP4 H.264/AAC.{id && ' Também pode usar a alternativa do YouTube abaixo.'}</p>}
      {video && id && <a className="video-embed__fallback" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Ver alternativa no YouTube</a>}
    </div>
  )
}
