import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Download, LogOut, Mail, RefreshCw, Trash2 } from 'lucide-react'
import '../styles/admin.css'

const STATUSES = [
  { id: 'new', label: 'New' },
  { id: 'replied', label: 'Replied' },
  { id: 'closed', label: 'Closed' }
]
const labelOf = (id) => STATUSES.find((s) => s.id === id)?.label ?? id

const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeStyle: 'short' })

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function api(path, method = 'GET', body) {
  let res
  try {
    res = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new ApiError('Could not connect. Check your internet and try again.', 0)
  }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new ApiError(data?.error || 'The inquiry server is not set up yet.', res.status)
  return data
}

function downloadCsv(rows) {
  // A leading quote stops spreadsheets from running a cell as a formula.
  const cell = (v) => {
    const s = String(v)
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`
  }
  const lines = [
    ['Received', 'Name', 'Email', 'Topic', 'Status', 'Message'],
    ...rows.map((r) => [new Date(r.created_at).toLocaleString('en-IN'), r.name, r.email, r.topic, labelOf(r.status), r.message])
  ]
  const csv = '﻿' + lines.map((l) => l.map(cell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `inquiries-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function SignIn({ onDone, notice }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/api/session', 'POST', { password })
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="adm adm-signin">
      <form className="adm-signin__form" onSubmit={submit}>
        <img src="/images/brand/mark-160.png" alt="" width="72" height="72" />
        <h1>Inquiries</h1>
        <label htmlFor="adm-pw">Password</label>
        <input
          id="adm-pw"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {(error || notice) && <p className="adm-error" role="alert">{error || notice}</p>}
        <button className="adm-btn adm-btn--main" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="adm-signin__back" href="#/">Back to website</a>
      </form>
    </main>
  )
}

function Detail({ item, onStatus, onDelete, onBack }) {
  const reply = `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.topic || 'Your message'} – Heal Your Soul`)}&body=${encodeURIComponent(`Dear ${item.name},\n\n`)}`
  return (
    <article className="adm-detail" aria-label={`Inquiry from ${item.name}`}>
      <button type="button" className="adm-btn adm-detail__back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> All inquiries
      </button>
      <h2>{item.name}</h2>
      <p className="adm-detail__email">{item.email}</p>
      <p className="adm-muted">
        {item.topic && <>{item.topic}<br /></>}
        {fullDate.format(new Date(item.created_at))}
      </p>
      <p className="adm-detail__message">{item.message}</p>
      <fieldset className="adm-status">
        <legend>Status</legend>
        {STATUSES.map((s) => (
          <label key={s.id} className={item.status === s.id ? 'is-on' : ''}>
            <input type="radio" name="adm-status" checked={item.status === s.id} onChange={() => onStatus(item, s.id)} />
            {s.label}
          </label>
        ))}
      </fieldset>
      <div className="adm-actions">
        <a className="adm-btn adm-btn--main" href={reply}><Mail size={16} aria-hidden="true" /> Reply by email</a>
        <button type="button" className="adm-btn adm-btn--danger" onClick={() => onDelete(item)}>
          <Trash2 size={16} aria-hidden="true" /> Delete
        </button>
      </div>
    </article>
  )
}

function Dashboard({ onSignedOut }) {
  const [items, setItems] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const fail = useCallback((err) => {
    if (err.status === 401) onSignedOut('You were signed out. Please sign in again.')
    else setError(err.message)
  }, [onSignedOut])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems((await api('/api/inquiries')).inquiries)
    } catch (err) {
      fail(err)
    } finally {
      setLoading(false)
    }
  }, [fail])

  useEffect(() => { load() }, [load])

  const setStatus = async (item, status) => {
    const apply = (value) => setItems((list) => list.map((i) => (i.id === item.id ? { ...i, status: value } : i)))
    setError('')
    apply(status)
    try {
      await api('/api/inquiries', 'PATCH', { id: item.id, status })
    } catch (err) {
      apply(item.status)
      fail(err)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete the inquiry from ${item.name}? This cannot be undone.`)) return
    setError('')
    try {
      await api('/api/inquiries', 'DELETE', { id: item.id })
      setItems((list) => list.filter((i) => i.id !== item.id))
      setOpenId(null)
    } catch (err) {
      fail(err)
    }
  }

  const signOut = async () => {
    try {
      await api('/api/session', 'DELETE')
      onSignedOut('')
    } catch (err) {
      fail(err)
    }
  }

  const all = items ?? []
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (items ?? []).filter((i) =>
      (filter === 'all' || i.status === filter) &&
      (!q || `${i.name} ${i.email} ${i.topic} ${i.message}`.toLowerCase().includes(q)))
  }, [items, filter, search])
  const open = all.find((i) => i.id === openId)

  return (
    <main className={`adm ${open ? 'has-open' : ''}`}>
      <header className="adm-bar">
        <img src="/images/brand/mark-160.png" alt="" width="40" height="40" />
        <h1>Inquiries</h1>
        <button type="button" className="adm-btn" onClick={load} disabled={loading}>
          <RefreshCw size={16} aria-hidden="true" /> <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
        </button>
        <button type="button" className="adm-btn" onClick={() => downloadCsv(visible)} disabled={!visible.length}>
          <Download size={16} aria-hidden="true" /> <span>Download</span>
        </button>
        <button type="button" className="adm-btn" onClick={signOut}>
          <LogOut size={16} aria-hidden="true" /> <span>Sign out</span>
        </button>
      </header>

      {error && <p className="adm-error adm-error--bar" role="alert">{error}</p>}

      <div className="adm-body">
        <section className="adm-list" aria-label="Inquiry list">
          <div className="adm-tools">
            <input
              type="search"
              aria-label="Search inquiries"
              placeholder="Search name, email or message"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="adm-filters" role="group" aria-label="Filter by status">
              {[{ id: 'all', label: 'All' }, ...STATUSES].map((s) => (
                <button key={s.id} type="button" aria-pressed={filter === s.id} onClick={() => setFilter(s.id)}>
                  {s.label} <b>{s.id === 'all' ? all.length : all.filter((i) => i.status === s.id).length}</b>
                </button>
              ))}
            </div>
            {all.length >= 1000 && <p className="adm-muted">Showing the latest 1,000 inquiries.</p>}
          </div>

          {items === null && !error && <p className="adm-empty">Loading inquiries…</p>}
          {items !== null && visible.length === 0 && (
            <p className="adm-empty">
              {all.length ? 'No inquiries match.' : 'No inquiries yet. Messages from the website contact form will appear here.'}
            </p>
          )}
          <ul>
            {visible.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  className={`adm-row ${i.status === 'new' ? 'is-new' : ''}`}
                  aria-current={i.id === openId ? 'true' : undefined}
                  onClick={() => { setOpenId(i.id); window.scrollTo(0, 0) }}
                >
                  <span className="adm-row__name">{i.name}</span>
                  <time dateTime={i.created_at}>{shortDate.format(new Date(i.created_at))}</time>
                  <span className="adm-row__topic">{i.topic}</span>
                  <span className={`adm-tag adm-tag--${i.status}`}>{labelOf(i.status)}</span>
                  <span className="adm-row__text">{i.message}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="adm-pane" aria-label="Selected inquiry">
          {open
            ? <Detail key={open.id} item={open} onStatus={setStatus} onDelete={remove} onBack={() => setOpenId(null)} />
            : <p className="adm-empty">Select an inquiry to read it.</p>}
        </section>
      </div>
    </main>
  )
}

export default function Admin() {
  const [state, setState] = useState('checking')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const title = document.title
    document.title = 'Inquiries | Heal Your Soul'
    return () => { document.title = title }
  }, [])

  useEffect(() => {
    api('/api/session')
      .then((s) => {
        if (!s.configured) setNotice('The admin password has not been set up yet.')
        setState(s.admin ? 'in' : 'out')
      })
      .catch((err) => { setNotice(err.message); setState('out') })
  }, [])

  const signedOut = useCallback((message) => { setNotice(message); setState('out') }, [])

  if (state === 'checking') return <main className="adm"><p className="adm-empty">Loading…</p></main>
  if (state === 'out') return <SignIn notice={notice} onDone={() => setState('in')} />
  return <Dashboard onSignedOut={signedOut} />
}
