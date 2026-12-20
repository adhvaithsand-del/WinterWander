import React, { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus, Check, Users, UserRound } from 'lucide-react'
import { origins, interests, months, colors, member, startTrip, money } from './data'

function Stepper({ text, n, change }) {
  return (
    <div>
      <label htmlFor={text}>{text}</label>
      <div className="stepper">
        <button
          type="button"
          aria-label={'Fewer ' + text}
          disabled={!n || n <= 1}
          onClick={() => change(n - 1)}
        >
          <Minus size={17} />
        </button>
        <input
          id={text}
          required
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={n}
          placeholder="Enter number"
          onChange={(e) => change(e.target.value === '' ? '' : Number(e.target.value))}
        />
        <button
          type="button"
          aria-label={'More ' + text}
          onClick={() => change(Math.max(1, Number(n) + 1))}
        >
          <Plus size={17} />
        </button>
      </div>
    </div>
  )
}
function blankProfile(shared) {
  return { ...member(shared ? 'Your group' : ''), ratings: {}, weather: '', hours: null }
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
                  onClick={() =>
                    patch({
                      ratings: { ...person.ratings, [k]: person.ratings[k] === n ? undefined : n },
                    })
                  }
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
function Profile({ t, person: m, patch }) {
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
              pattern=".*\S.*"
              placeholder="Traveller name"
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
        )}
        <label>
          Preferred weather
          <select
            value={m.weather === 'Any' ? '' : m.weather}
            onChange={(e) => patch({ weather: e.target.value })}
          >
            <option value="">No preference</option>
            {['Cold', 'Mild', 'Warm'].map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label>
          Travel time each way
          <select value={m.hours ?? ''} onChange={(e) => patch({ hours: +e.target.value || null })}>
            <option value="">No limit</option>
            {[...new Set([3, 4, 6, 8, 10, 12, 16, m.hours])]
              .filter(Boolean)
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
  const form = useRef()
  const [modeError, setModeError] = useState(false)
  // Create profiles as people fill them in. Typing a large headcount never allocates that many rows.
  const [drafts, setDrafts] = useState(() => ({
    individual:
      initial?.mode === 'individual' ? Object.fromEntries(initial.members.map((m, i) => [i, m])) : {},
    shared: initial?.mode === 'shared' ? initial.members[0] : blankProfile(true),
  }))
  const shared = t.mode === 'shared'
  const profile = shared ? drafts.shared : (drafts.individual[index] ?? blankProfile(false))
  const first = Math.max(0, Math.min(index - 3, t.count - 8))
  function patch(obj) {
    set((old) => ({ ...old, ...obj }))
  }
  function memberPatch(obj) {
    const updated = { ...profile, ...obj }
    setDrafts(
      shared
        ? { ...drafts, shared: updated }
        : { ...drafts, individual: { ...drafts.individual, [index]: updated } },
    )
  }
  function scrollTop() {
    form.current.closest('dialog').scrollTop = 0
  }
  function go(i) {
    select(i)
    scrollTop()
  }
  function submit(e) {
    e.preventDefault()
    if (!prefs) {
      if (!t.mode) {
        setModeError(true)
        return
      }
      show(true)
      go(0)
      return
    }
    if (!shared && index < t.count - 1) {
      go(index + 1)
      return
    }
    const rows = []
    if (shared) rows.push(profile)
    else
      for (let i = 0; i < t.count; i++) {
        const draft = drafts.individual[i]
        if (!draft?.name.trim()) {
          go(i)
          return
        }
        rows.push(draft)
      }
    finish({
      ...t,
      name: t.name.trim(),
      members: rows.map((m) => ({
        ...m,
        name: m.name.trim(),
        weather: m.weather || 'Any',
        ratings: Object.fromEntries(interests.map((k) => [k, m.ratings[k] ?? 3])),
      })),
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
                pattern=".*\S.*"
                placeholder="Name your trip"
                required
                maxLength={48}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <div className="fields">
              <label>
                Leaving from
                <select required value={t.origin} onChange={(e) => patch({ origin: e.target.value })}>
                  <option value="" disabled>
                    Select city
                  </option>
                  {Object.keys(origins)
                    .sort()
                    .map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                </select>
              </label>
              <label>
                Travel month
                <select required value={t.month} onChange={(e) => patch({ month: e.target.value })}>
                  <option value="" disabled>
                    Select month
                  </option>
                  {Object.entries(months).map(([k, m]) => (
                    <option key={k} value={k}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="fields">
              <Stepper text="Travellers" n={t.count} change={(count) => patch({ count })} />
              <Stepper text="Days" n={t.days} change={(days) => patch({ days })} />
            </div>
            <label>
              Budget per person (₹) <span>including travel</span>
              <input
                type="number"
                min="1000"
                max="500000"
                required
                placeholder="Enter amount"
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
                    onClick={() => {
                      patch({ mode: k })
                      setModeError(false)
                    }}
                  >
                    <Icon size={19} />
                    {title}
                    <span>{description}</span>
                  </button>
                ))}
              </div>
              {modeError && (
                <p className="warning" role="alert">
                  Choose Individually or Together to continue.
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            {!shared && t.count > 8 && (
              <p className="profile-position">
                Traveller {index + 1} of {t.count}
              </p>
            )}
            {t.mode === 'individual' && (
              <div className="chips profiles">
                {Array.from({ length: Math.min(8, t.count) }, (_, n) => first + n).map((i) => (
                  <button
                    type="button"
                    key={i}
                    className="chip"
                    aria-pressed={index === i}
                    onClick={() => go(i)}
                  >
                    <b style={{ background: colors[i % colors.length] }}>{i + 1}</b>
                    {drafts.individual[i]?.name || 'Traveller ' + (i + 1)}
                  </button>
                ))}
              </div>
            )}
            <Profile t={t} person={profile} patch={memberPatch} />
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
          {!prefs
            ? 'Set preferences'
            : !shared && index < t.count - 1
              ? 'Next traveller'
              : 'Find matches'}
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
  )
}
