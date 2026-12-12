import { createHash } from 'node:crypto'

export const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/** Wrap a handler: block cross-site writes and turn crashes into a clean error. */
export const handle = (fn) => async (request) => {
  try {
    if (request.method !== 'GET') {
      const origin = request.headers.get('origin')
      const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
      if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) {
        return json({ error: 'Request blocked.' }, 403)
      }
    }
    return await fn(request)
  } catch (error) {
    console.error(error)
    return json({ error: 'The server is unavailable right now. Please try again.' }, 503)
  }
}

/** Parse a small JSON object body; null when it isn't one. */
export async function readBody(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return null
  const text = await request.text()
  if (text.length > 20000) return null
  try {
    const body = JSON.parse(text)
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}

/** Visitor identifier for rate limits, hashed so raw IP addresses are never stored. */
export const visitor = (request) =>
  createHash('sha256').update(request.headers.get('x-real-ip') || 'unknown').digest('hex').slice(0, 32)
