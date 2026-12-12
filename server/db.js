import { neon } from '@neondatabase/serverless'

let runQuery = null
let ready = null

/** Replace the database connection (used for local testing). */
export function setQuery(fn) {
  runQuery = fn
  ready = null
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS inquiries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    hits INTEGER NOT NULL,
    reset_at TIMESTAMPTZ NOT NULL
  )`
]

function raw(text, params = []) {
  if (!runQuery) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    const sql = neon(url)
    runQuery = (t, p) => sql.query(t, p)
  }
  return runQuery(text, params)
}

/** Run a query and return its rows. Creates the tables on first use. */
export async function query(text, params) {
  if (!ready) {
    ready = (async () => {
      for (const statement of SCHEMA) await raw(statement)
    })()
    ready.catch(() => { ready = null })
  }
  await ready
  return raw(text, params)
}

/** Count a hit against `key`. Returns false once `max` is exceeded within the window. */
export async function allow(key, max, seconds) {
  await query('DELETE FROM rate_limits WHERE reset_at < now()')
  const [row] = await query(
    `INSERT INTO rate_limits (key, hits, reset_at)
     VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET hits = rate_limits.hits + 1
     RETURNING hits`,
    [key, seconds]
  )
  return row.hits <= max
}
