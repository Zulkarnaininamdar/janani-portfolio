import { allow } from '../server/db.js'
import { checkPassword, clearCookie, isAdmin, isConfigured, sessionCookie } from '../server/auth.js'
import { handle, json, readBody, visitor } from '../server/http.js'

export const GET = handle(async (request) => json({ admin: isAdmin(request), configured: isConfigured() }))

export const POST = handle(async (request) => {
  if (!isConfigured()) return json({ error: 'The admin password has not been set up yet.' }, 503)
  if (!(await allow(`login:${visitor(request)}`, 8, 900))) {
    return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429)
  }
  const body = await readBody(request)
  if (!body || !checkPassword(body.password ?? '')) return json({ error: 'That password is not correct.' }, 401)
  return json({ admin: true }, 200, { 'Set-Cookie': sessionCookie() })
})

export const DELETE = handle(async () => json({ admin: false }, 200, { 'Set-Cookie': clearCookie() }))
