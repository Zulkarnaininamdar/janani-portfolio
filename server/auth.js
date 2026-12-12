import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'hys_admin'
const MAX_AGE = 60 * 60 * 12 // 12 hours

// Short passwords are treated as "not configured" so the panel can't go live with a weak one.
export const isConfigured = () => (process.env.ADMIN_PASSWORD || '').length >= 12

const digest = (s) => createHash('sha256').update(String(s)).digest()
const sign = (s) => createHmac('sha256', `hys-session:${process.env.ADMIN_PASSWORD}`).update(s).digest('hex')
const same = (a, b) => timingSafeEqual(digest(a), digest(b))

export const checkPassword = (password) => isConfigured() && same(password, process.env.ADMIN_PASSWORD)

// The cookie is signed with the password, so changing the password signs everyone out.
export function isAdmin(request) {
  if (!isConfigured()) return false
  const cookie = (request.headers.get('cookie') || '')
    .split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))
  if (!cookie) return false
  const [expires, signature] = cookie.slice(COOKIE.length + 1).split('.')
  if (!expires || !signature || !same(signature, sign(expires))) return false
  return Number(expires) > Date.now()
}

const attributes = 'Path=/api; HttpOnly; Secure; SameSite=Strict'

export function sessionCookie() {
  const expires = String(Date.now() + MAX_AGE * 1000)
  return `${COOKIE}=${expires}.${sign(expires)}; Max-Age=${MAX_AGE}; ${attributes}`
}

export const clearCookie = () => `${COOKIE}=; Max-Age=0; ${attributes}`
