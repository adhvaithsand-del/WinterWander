import { Snowman } from './Snowman'
import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Send, Undo2, ArrowRight, Link } from 'lucide-react'
import { rank } from './engine'
import { byId, money } from './data'
import { photo } from './photos'

export function TripMate({ trip, open, close, commit, demo, recent, initial }) {
  const [log, set] = useState([])
  const [message, write] = useState(initial ?? '')
  const [busy, wait] = useState(false)
  const [engine, source] = useState('')
  const results = useMemo(() => (trip ? rank(trip) : []), [trip])
  const first = useRef(results[0])
  const logRef = useRef(),
    controller = useRef()
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    const panel = logRef.current
    const last = panel?.lastElementChild
    if (last)
      panel.scrollTop =
        last.scrollHeight > panel.clientHeight - 32
          ? last.offsetTop - panel.offsetTop - 12
          : panel.scrollHeight
  }, [log, busy])
  const [a, b] = results
  const context = log.at(-1)?.picks ?? []
  const options = trip
    ? [
        'Why ' + a.name + '?',
        'Compare ' + a.name + ' and ' + b.name,
        'Like Switzerland',
        'No temperatures below 10°C',
        'Somewhere warmer',
        'Budget ₹30,000 each',
        'What compromise did we make?',
        'Plan three days in ' + (byId(trip.chosen) ?? a).name,
      ]
    : [
        'Like Switzerland',
        'Somewhere like Bali',
        'Quiet beaches',
        'Best for food',
        'Like Paris',
        'Snow and mountains',
      ]
  const recentSuggestions = log.at(-1)?.suggestions ?? []
  const suggestions = recentSuggestions.length
    ? [...recentSuggestions, 'Like Bali', 'Like Switzerland'].filter((q, i, arr) => arr.indexOf(q) === i)
    : options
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
        body: JSON.stringify({
          trip: trip ?? null,
          question: q,
          context,
          history: log
            .filter((x) => !x.undo)
            .slice(-6)
            .map((x) => x.text.slice(0, 3000)),
        }),
        signal: controller.current.signal,
      })
      if (!res.ok) throw Error()
      const { reply, next, source: mode, picks, suggestions } = await res.json()
      if (next) commit(next)
      source(mode)
      set((old) => [...old, { text: reply, before: next ? trip : null, picks, suggestions }])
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
          <Snowman size={34} /> TripMate
        </h3>
        <p>
          {trip?.name ?? 'Explore India'} {engine === 'Amazon Bedrock' && ' · ' + engine}
        </p>
      </div>
      <div className="messages" ref={logRef} aria-live="polite">
        <p>
          {trip
            ? first.current.name +
              ' leads at ' +
              first.current.score +
              '/100. Ask about a trade-off, try a new budget or find an Indian alternative to a place abroad.'
            : 'Where would you love to go? Name a place anywhere in the world and I’ll find a similar winter getaway in India.'}
        </p>
        {log.map((x, i) => (
          <div className={x.user ? 'user' : ''} key={i}>
            <p>{x.text}</p>
            {!!x.picks?.length && (
              <div className="chat-picks">
                {x.picks.map((id) => {
                  const place = results.find((p) => p.id === id) ?? byId(id)
                  return (
                    <button key={id} onClick={() => open('place', id)}>
                      <img src={photo(id)} alt="" />
                      <span>
                        <b>{place.name}</b>
                        <small>
                          {trip
                            ? money(place.cost) + ' each · ' + place.score + '/100'
                            : money(place.daily) + ' per day'}
                        </small>
                      </span>
                      <ArrowRight size={15} />
                    </button>
                  )
                })}
              </div>
            )}
            {x.before && i === log.length - 1 && (
              <button
                className="textbtn"
                onClick={() => {
                  commit(x.before)
                  set([...log, { undo: true, text: 'Your previous preferences and rankings are back.' }])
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
            placeholder={trip ? 'Ask about your trip…' : 'Try “Something like the Maldives”'}
            aria-label="Ask TripMate"
          />
          <button disabled={busy || !message.trim()} className="circle" aria-label="Send">
            <Send size={18} />
          </button>
        </form>
        {trip ? (
          <button className="textbtn" onClick={close}>
            View rankings <ArrowRight size={15} />
          </button>
        ) : (
          <div className="row">
            <button className="textbtn" onClick={() => open('plan')}>
              Plan a trip <ArrowRight size={15} />
            </button>
            {recent ? (
              <a className="textbtn" href={'#trip/' + recent.id} onClick={close}>
                Resume trip
              </a>
            ) : (
              <button className="textbtn" onClick={demo}>
                Try demo trip
              </button>
            )}
          </div>
        )}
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
