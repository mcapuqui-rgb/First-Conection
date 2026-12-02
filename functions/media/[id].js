// Serve as imagens enviadas pelo painel (guardadas no KV).
export async function onRequestGet({ params, env }) {
  if (!/^[a-f0-9]{32}$/.test(params.id)) return new Response('Não encontrado', { status: 404 })
  const { value, metadata } = await env.MEDIA.getWithMetadata(`img:${params.id}`, 'arrayBuffer')
  if (!value) return new Response('Não encontrado', { status: 404 })
  return new Response(value, {
    headers: {
      'Content-Type': metadata?.type || 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
