import React, { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus, Check, Users, UserRound } from 'lucide-react'
import { origins, interests, months, colors, member, startTrip, money } from './data'

function Stepper({ text, n, min, max, change }) {
  return (
    <div>
      <span className="label">{text}</span>
      <div className="stepper">
        <button
          type="button"
          aria-label={'Fewer ' + text}
          disabled={n <= min}
          onClick={() => change(n - 1)}
        >
          <Minus size={17} />
        </button>
        <b>{n}</b>
        <button
          type="button"
          disabled={n >= max}
          aria-label={'More ' + text}
          onClick={() => change(n + 1)}
        >
          <Plus size={17} />
        </button>
      </div>
    </div>
  )
}
function Ratings({ person, patch }) {
  return (
    <div className="rate">
      <div className="row">
        <h4>Interests</h4>
        <span>1 Avoid · 3 Neutral · 5 Love</span>
      </div>
      <div className="ratings">
        {interests.map((k) => (
          <div key={k} className="row">
            <span>{k}</span>
            <div className="rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => patch({ ratings: { ...person.ratings, [k]: n } })}
                  aria-pressed={person.ratings[k] === n}
                  aria-label={k + ' ' + n + ' of 5'}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
function Profile({ t, index, patch }) {
  const m = t.members[index]
  return (
    <>
      <div className="fields">
        {t.mode === 'individual' && (
          <label>
            Name
            <input
              value={m.name}
              maxLength={24}
              required
              placeholder="Traveller name"
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
        )}
        <label>
          Preferred weather
          <select value={m.weather} onChange={(e) => patch({ weather: e.target.value })}>
            {['Any', 'Cold', 'Mild', 'Warm'].map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label>
          Travel time each way
          <select value={m.hours} onChange={(e) => patch({ hours: +e.target.value })}>
            {[...new Set([3, 4, 6, 8, 10, 12, 16, m.hours])]
              .sort((a, b) => a - b)
              .map((h) => (
                <option key={h} value={h}>
                  Up to {h} hours
                </option>
              ))}
          </select>
        </label>
      </div>
      <Ratings person={m} patch={patch} />
      <div className="special">
        <h4>Travel needs</h4>
        <div className="chips">
          {[
            ['senior', 'Senior-friendly'],
            ['kids', 'With kids'],
            ['accessible', 'Easy access'],
            ['quiet', 'Fewer crowds'],
          ].map(([k, label]) => (
            <button
              className="chip"
              type="button"
              key={k}
              aria-pressed={m[k]}
              onClick={() => patch({ [k]: !m[k] })}
            >
              {m[k] && <Check size={14} />} {label}
            </button>
          ))}
        </div>
      </div>
      <div className="fields">
        {t.mode === 'individual' && (
          <label>
            Personal budget (₹)
            <input
              type="number"
              min="1000"
              max="500000"
              placeholder={money(t.budget) + ' · Group budget'}
              value={m.budget ?? ''}
              onChange={(e) => patch({ budget: e.target.value === '' ? null : +e.target.value })}
            />
          </label>
        )}
        <label>
          Minimum temperature (°C)
          <input
            type="number"
            min="-20"
            max="35"
            placeholder="No minimum"
            value={m.minTemp ?? ''}
            onChange={(e) => patch({ minTemp: e.target.value === '' ? null : +e.target.value })}
          />
        </label>
      </div>
    </>
  )
}
export function Planner({ initial, finish, close }) {
  const [t, set] = useState(() => initial ?? startTrip())
  const [prefs, show] = useState(false),
    [index, select] = useState(0)
  const form = useRef(),
    cache = useRef({})
  function patch(obj) {
    set((s) => ({ ...s, ...obj }))
  }
  function memberPatch(obj) {
    patch({ members: t.members.map((m, i) => (index === i ? { ...m, ...obj } : m)) })
  }
  function scrollTop() {
    form.current.closest('dialog').scrollTop = 0
  }
  function go(i) {
    if (!form.current.reportValidity()) return
    select(i)
    scrollTop()
  }
  function modeChange(mode, count) {
    const values = { mode, count }
    cache.current[t.mode] = t.members
    values.members =
      mode === 'shared'
        ? (cache.current.shared ?? [member('Your group')])
        : Array.from(
            { length: count },
            (_, i) => cache.current.individual?.[i] ?? member(i ? 'Traveller ' + (i + 1) : 'You'),
          )
    patch(values)
  }
  function submit(e) {
    e.preventDefault()
    if (!prefs) {
      show(true)
      select(0)
      scrollTop()
      return
    }
    if (index < t.members.length - 1) {
      go(index + 1)
      return
    }
    finish({
      ...t,
      name: t.name.trim() || 'Winter getaway',
      members: t.members.map((m, i) => ({ ...m, name: m.name.trim() || 'Traveller ' + (i + 1) })),
    })
  }
  return (
    <form ref={form} onSubmit={submit}>
      <div className="pad">
        <div className="eyebrow">
          Step {prefs ? 2 : 1} of 2 · {prefs ? 'Preferences' : 'Trip details'}
        </div>
        <h2>
          {prefs
            ? t.mode === 'shared'
              ? 'What does your group like?'
              : 'Meet your travellers'
            : initial
              ? 'Edit your trip'
              : 'Plan a winter trip'}
        </h2>
        {!prefs ? (
          <div className="basics">
            <label>
              Trip name
              <input
                value={t.name}
                required
                maxLength={48}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <div className="fields">
              <label>
                Leaving from
                <select value={t.origin} onChange={(e) => patch({ origin: e.target.value })}>
                  {Object.keys(origins)
                    .sort()
                    .map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                </select>
              </label>
              <label>
                Travel month
                <select value={t.month} onChange={(e) => patch({ month: e.target.value })}>
                  {Object.entries(months).map(([k, m]) => (
                    <option key={k} value={k}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="fields">
              <Stepper
                text="Travellers"
                n={t.count}
                min={1}
                max={8}
                change={(count) => modeChange(t.mode, count)}
              />
              <Stepper text="Days" n={t.days} min={2} max={10} change={(days) => patch({ days })} />
            </div>
            <label>
              Budget per person (₹) <span>including travel</span>
              <input
                type="number"
                min="1000"
                max="500000"
                required
                value={t.budget || ''}
                onChange={(e) => patch({ budget: +e.target.value })}
              />
            </label>
            <div>
              <div className="label">How will you set preferences?</div>
              <div className="modes">
                {[
                  ['individual', 'Individually', 'One profile per traveller', UserRound],
                  ['shared', 'Together', 'One shared profile', Users],
                ].map(([k, title, description, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={t.mode === k}
                    onClick={() => modeChange(k, t.count)}
                  >
                    <Icon size={19} />
                    {title}
                    <span>{description}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {t.mode === 'individual' && (
              <div className="chips profiles">
                {t.members.map((m, i) => (
                  <button
                    type="button"
                    key={i}
                    className="chip"
                    aria-pressed={index === i}
                    onClick={() => go(i)}
                  >
                    <b style={{ background: colors[i] }}>{i + 1}</b>
                    {m.name || 'Traveller ' + (i + 1)}
                  </button>
                ))}
              </div>
            )}
            <Profile t={t} index={index} patch={memberPatch} />
          </>
        )}
      </div>
      <div className="modal-actions">
        <button
          type="button"
          className="textbtn"
          onClick={() => {
            if (!prefs) return close()
            if (index) go(index - 1)
            else {
              show(false)
              scrollTop()
            }
          }}
        >
          {prefs && <ArrowLeft size={17} />}
          {prefs ? 'Back' : 'Cancel'}
        </button>
        <button className="btn">
          {!prefs ? 'Set preferences' : index < t.members.length - 1 ? 'Next traveller' : 'Find matches'}
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
  )
}
