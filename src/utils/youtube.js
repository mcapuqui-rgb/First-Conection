// Extrai o ID de um link do YouTube (watch, youtu.be, shorts, embed, live). Devolve null se inválido.
export function youtubeId(url) {
  if (!url) return null
  try {
    const u = new URL(String(url).trim())
    const host = u.hostname.replace(/^(www\.|m\.)/, '')
    let id = null
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else {
        const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^/?]+)/)
        if (m) id = m[2]
      }
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}
