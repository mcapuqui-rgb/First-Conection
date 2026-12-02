import { json } from '../../server/http.js'
import { cookieLimpo } from '../../server/auth.js'

export const onRequestPost = () => json({ ok: true }, 200, { 'Set-Cookie': cookieLimpo() })
