// Serve imagens e vídeos enviados pelo painel e guardados no KV.
export async function onRequestGet({ request, params, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Método não permitido', { status: 405 })
  const video = /^v-([a-f0-9]{32})$/.exec(params.id)
  const image = /^([a-f0-9]{32})$/.exec(params.id)
  if (!video && !image) return new Response('Não encontrado', { status: 404 })
  const key = video ? `vid:${video[1]}` : `img:${image[1]}`
  const { value, metadata } = await env.MEDIA.getWithMetadata(key, 'arrayBuffer')
  if (!value) return new Response('Não encontrado', { status: 404 })
  const bytes = new Uint8Array(value)
  const headers = new Headers({
    'Content-Type': metadata?.type || (video ? 'video/mp4' : 'image/jpeg'),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  })
  const range = request.method === 'GET' && request.headers.get('Range')
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match || (!match[1] && !match[2])) {
      headers.set('Content-Range', `bytes */${bytes.length}`)
      return new Response(null, { status: 416, headers })
    }
    let start = match[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match[2]))
    let end = match[2] && match[1] ? Number(match[2]) : bytes.length - 1
    if (!match[1] && Number(match[2]) === 0) start = bytes.length
    if (start >= bytes.length || end < start) {
      headers.set('Content-Range', `bytes */${bytes.length}`)
      return new Response(null, { status: 416, headers })
    }
    end = Math.min(end, bytes.length - 1)
    headers.set('Content-Range', `bytes ${start}-${end}/${bytes.length}`)
    headers.set('Content-Length', String(end - start + 1))
    return new Response(request.method === 'HEAD' ? null : bytes.slice(start, end + 1), { status: 206, headers })
  }
  headers.set('Content-Length', String(bytes.length))
  return new Response(request.method === 'HEAD' ? null : bytes, { headers })
}
