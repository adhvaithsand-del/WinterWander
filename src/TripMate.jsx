import React, { useState, useEffect, useRef } from 'react'
import { Sparkles, Send, Undo2, ArrowRight, Link } from 'lucide-react'
import { rank } from './engine'
import { byId } from './data'

export function TripMate({ trip, open, close, commit, demo, recent, initial }) {
  const [log, set] = useState([])
  const [message, write] = useState(initial ?? '')
  const [busy, wait] = useState(false)
  const [engine, source] = useState('')
  const first = useRef(trip ? rank(trip)[0] : null)
  const logRef = useRef(),
    controller = useRef()
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log, busy])
  if (!trip)
    return (
      <div className="pad how">
        <span className="eyebrow">
          <Sparkles size={18} />
          TripMate
        </span>
        <h2>Let’s talk about your trip.</h2>
        <p>
          Choose a trip and I’ll help compare matches, explain compromises or try a different budget.
        </p>
        {recent && (
          <a className="btn" href={'#trip/' + recent.id} onClick={close}>
            Open {recent.name.slice(0, 18)} <ArrowRight size={16} />
          </a>
        )}
        <button className="btn" onClick={() => open('plan')}>
          Plan a trip <ArrowRight size={17} />
        </button>
        <button className="textbtn" style={{ marginTop: 22 }} onClick={demo}>
          Try demo trip <ArrowRight size={15} />
        </button>
      </div>
    )
  const results = rank(trip),
    a = results[0],
    b = results[1]
  const suggestions = [
    'Why ' + a.name + '?',
    'Compare ' + a.name + ' and ' + b.name,
    'No temperatures below 10°C',
    'Somewhere warmer',
    'Budget ₹30,000 each',
    'What compromise did we make?',
    'Plan three days in ' + (byId(trip.chosen) ?? a).name,
  ]
  async function send(q) {
    q = q.trim()
    if (!q || busy) return
    set((old) => [...old, { user: true, text: q }])
    write('')
    wait(true)
    controller.current = new AbortController()
    try {
      const res = await fetch('/api/mate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trip, question: q, history: log.slice(-6).map((x) => x.text) }),
        signal: controller.current.signal,
      })
      if (!res.ok) throw Error()
      const { reply, next, source: mode } = await res.json()
      if (next) commit(next)
      source(mode)
      set((old) => [...old, { text: reply, before: next ? trip : null }])
    } catch (e) {
      if (e.name !== 'AbortError')
        set((old) => [
          ...old,
          { text: 'I couldn’t reach the trip service. Your preferences are unchanged. Please retry.' },
        ])
    } finally {
      wait(false)
    }
  }
  return (
    <div className="chat">
      <div className="chat-head">
        <h3>
          <Sparkles size={23} /> TripMate
        </h3>
        <p>
          {trip.name} {engine && ' · ' + engine}
        </p>
      </div>
      <div className="messages" ref={logRef} aria-live="polite">
        <p>
          {first.current.name} leads at {first.current.score}/100. I can explain the trade-offs or try a
          change for your group.
        </p>
        {log.map((x, i) => (
          <div className={x.user ? 'user' : ''} key={i}>
            <p>{x.text}</p>
            {x.before && i === log.length - 1 && (
              <button
                className="textbtn"
                onClick={() => {
                  commit(x.before)
                  set([...log, { text: 'Your previous preferences and rankings are back.' }])
                }}
              >
                <Undo2 size={15} />
                Undo change
              </button>
            )}
          </div>
        ))}
        {busy && <span>Checking your matches…</span>}
      </div>
      <div className="chat-bottom">
        <div className="chips">
          {suggestions.map((q) => (
            <button key={q} disabled={busy} className="chip" onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(message)
          }}
        >
          <input
            value={message}
            maxLength={500}
            onChange={(e) => write(e.target.value)}
            placeholder="Ask about your trip…"
            aria-label="Ask TripMate"
          />
          <button disabled={busy || !message.trim()} className="circle" aria-label="Send">
            <Send size={18} />
          </button>
        </form>
        <button className="textbtn" onClick={close}>
          View rankings <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}
export function Share({ trip }) {
  const [url, set] = useState(''),
    [status, notify] = useState('')
  async function share() {
    notify('Creating link…')
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trip),
      })
      if (!res.ok) throw Error()
      set(location.href.split('#')[0] + '#shared/' + (await res.json()).id)
      notify('')
    } catch {
      notify('Couldn’t create a link. Please try again.')
    }
  }
  return (
    <div className="pad how">
      <span className="eyebrow">Share this trip</span>
      <h2>Bring everyone in.</h2>
      <p>
        Anyone with the link and access to this site can open a copy for seven days. It includes names,
        budgets and travel needs. Later changes stay private.
      </p>
      {url ? (
        <>
          <input aria-label="Trip link" readOnly value={url} onFocus={(e) => e.target.select()} />
          <button
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url)
                notify('Copied!')
              } catch {
                notify('Select the link above and copy it.')
              }
            }}
          >
            <Link size={17} />
            Copy link
          </button>
        </>
      ) : (
        <button className="btn" disabled={status === 'Creating link…'} onClick={share}>
          Create link <Link size={17} />
        </button>
      )}
      <p role="status" className="fine">
        {status}
      </p>
    </div>
  )
}
