import { allow, query } from '../server/db.js'
import { isAdmin } from '../server/auth.js'
import { handle, json, readBody, visitor } from '../server/http.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const STATUSES = ['new', 'replied', 'closed']
const LIMIT = 1000

const clean = (value, max) => (typeof value === 'string' ? value.replaceAll('\0', '').trim().slice(0, max) : '')
const signIn = () => json({ error: 'Please sign in.' }, 401)
const validId = (id) => /^\d{1,15}$/.test(String(id))

/** Public: the contact form. */
export const POST = handle(async (request) => {
  const body = await readBody(request)
  if (!body) return json({ error: 'Invalid request.' }, 400)
  // Hidden field only bots fill in: pretend it worked.
  if (body.website) return json({ ok: true }, 201)

  const name = clean(body.name, 120)
  const email = clean(body.email, 200)
  const topic = clean(body.topic, 80)
  const message = clean(body.message, 5000)
  if (!name || !EMAIL_RE.test(email) || message.length < 5) {
    return json({ error: 'Please check your name, email and message.' }, 400)
  }
  if (!(await allow(`inquiry:${visitor(request)}`, 5, 3600))) {
    return json({ error: 'Too many messages sent. Please try again later, or call or email us.' }, 429)
  }
  await query(
    'INSERT INTO inquiries (name, email, topic, message) VALUES ($1, $2, $3, $4)',
    [name, email, topic, message]
  )
  return json({ ok: true }, 201)
})

/** Admin: list, newest first. */
export const GET = handle(async (request) => {
  if (!isAdmin(request)) return signIn()
  const inquiries = await query(
    `SELECT id::text AS id, name, email, topic, message, status, created_at
     FROM inquiries ORDER BY created_at DESC, inquiries.id DESC LIMIT ${LIMIT}`
  )
  return json({ inquiries })
})

/** Admin: change status. */
export const PATCH = handle(async (request) => {
  if (!isAdmin(request)) return signIn()
  const body = await readBody(request)
  if (!body || !validId(body.id) || !STATUSES.includes(body.status)) return json({ error: 'Invalid request.' }, 400)
  const rows = await query('UPDATE inquiries SET status = $1 WHERE id = $2 RETURNING id', [body.status, String(body.id)])
  return rows.length ? json({ ok: true }) : json({ error: 'Inquiry not found.' }, 404)
})

/** Admin: delete permanently. */
export const DELETE = handle(async (request) => {
  if (!isAdmin(request)) return signIn()
  const body = await readBody(request)
  if (!body || !validId(body.id)) return json({ error: 'Invalid request.' }, 400)
  await query('DELETE FROM inquiries WHERE id = $1', [String(body.id)])
  return json({ ok: true })
})
