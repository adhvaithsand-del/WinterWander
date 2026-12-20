import { Snowman } from './Snowman'
import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  CloudSun,
  Clock3,
  Users,
  CalendarDays,
  MapPin,
  SlidersHorizontal,
  Scale,
  CircleHelp,
  TriangleAlert,
  Share2,
  Snowflake,
} from 'lucide-react'
import { months, colors, money, byId, dayLabel } from './data'
import { photo, backdrop } from './photos'
import { rank, config, conflicts } from './engine'

const labels = {
  average: 'Average traveller fit',
  worst: 'Lowest traveller fit',
  winter: 'Winter suitability',
  budget: 'Budget fit',
  travel: 'Travel convenience',
}
export function ScoreGuide() {
  return (
    <div className="pad guide">
      <span className="eyebrow">Our approach</span>
      <h2>Group Happiness Score</h2>
      <p>
        Each traveller gets a fit score out of 100. We combine their scores and give extra weight to the
        least satisfied person.
      </p>
      <div className="metrics">
        {Object.entries(labels).map(([k, label]) => (
          <div className="row" key={k}>
            <span>{label}</span>
            <b>{Math.round(config.group[k] * 100)}%</b>
          </div>
        ))}
      </div>
      <h4>What if someone hates it?</h4>
      <p>
        For every point the lowest fit falls below {config.redFlag}, we take another {config.penalty}{' '}
        points off the result. A tied score goes to the higher minimum fit, then the lower cost.
      </p>
      <h4>How individual fit works</h4>
      <p>
        Interests carry 44%, weather 19%, budget 14%, travel time 10% and group needs 13%. We apply
        additional deductions for exceeding a budget, missing a temperature minimum or difficult access.
        Shared profiles use one fit for everyone.
      </p>
      <p className="fine">
        Estimates combine curated destination ratings, distance, transfer time and daily costs. Weather
        estimates reflect typical winter conditions. Check the forecast before travelling.
      </p>
    </div>
  )
}
export function Breakdown({ p, trip, open }) {
  const alternative = rank(trip).find((d) => d.worst > p.worst && d.score >= p.score - 4)
  return (
    <div className="breakdown">
      <div className="row">
        <button className="textbtn" onClick={() => open('scores')}>
          Group Happiness Score <CircleHelp size={16} />
        </button>
        <b className="big">
          {p.score}
          <small>/100</small>
        </b>
      </div>
      <div className="metrics">
        {Object.entries({ ...labels, access: 'Travel needs fit' }).map(([k, label]) => (
          <div key={k} className="row">
            <span>{label}</span>
            <b>{Math.round(p[k])}</b>
          </div>
        ))}
        {p.penalty > 0 && (
          <div className="row warning">
            <span>Low fit penalty</span>
            <b>−{p.penalty.toFixed(1)}</b>
          </div>
        )}
      </div>
      <h4>Individual fit</h4>
      {p.fits.map((f, i) => (
        <div className="fit" key={i}>
          <Bar label={f.name} color={colors[i % colors.length]} value={f.score} max={100} />
          <p>
            {f.score < config.redFlag && <strong>Low fit · </strong>}
            {f.drawbacks.length
              ? 'Consider ' + f.drawbacks.join(', ')
              : f.perks.length
                ? 'Matches ' + f.perks.join(', ')
                : 'Within stated limits'}
          </p>
        </div>
      ))}
      {alternative && (
        <div className="insight">
          For a safer compromise,{' '}
          <button onClick={() => open('place', alternative.id)}>
            {alternative.name} <ArrowRight size={13} />
          </button>{' '}
          raises the lowest fit from {p.worst} to {alternative.worst}.
        </div>
      )}
      <h4>Before you decide</h4>
      <p>{p.caution}</p>
    </div>
  )
}
function Bar({ label, value, color, max }) {
  return (
    <div className="bar">
      <span title={label}>{label}</span>
      <div>
        <i style={{ width: (value * 100) / max + '%', background: color }} />
      </div>
      <b>
        {value}
        <small>/{max}</small>
      </b>
    </div>
  )
}
function Conflict({ trip, top, open }) {
  const list = conflicts(trip)
  const [pos, set] = useState(0)
  const item = list[pos] ?? list[0],
    k = item?.k
  const shared = trip.mode === 'shared'
  let detail = ''
  if (item) {
    const strongest = trip.members[item.values.indexOf(Math.max(...item.values))].name
    const weakest = trip.members
      .filter((_, i) => item.values[i] === Math.min(...item.values))
      .map((m) => m.name)
      .join(' and ')
    const impact = top.features[k]
    detail = impact
      ? strongest +
        ' rated ' +
        k.toLowerCase() +
        ' ' +
        Math.max(...item.values) +
        '/5. ' +
        weakest +
        ' gave it ' +
        Math.min(...item.values) +
        '/5. ' +
        top.name +
        (impact >= 4
          ? ' offers plenty of it.'
          : impact <= 2
            ? ' offers little of it.'
            : ' strikes a balance.') +
        ' The lowest fit is ' +
        top.worst +
        '/100.'
      : 'Your group has different limits. ' +
        top.name +
        ' scores ' +
        top.score +
        '/100 after taking everyone’s limits into account.'
  }
  return (
    <div className="conflict">
      <h3>
        <Scale size={23} />
        Group Conflict
      </h3>
      {!item ? (
        <>
          <h4>
            <Check size={17} /> {shared ? 'One shared profile' : 'No big disagreements'}
          </h4>
          <p>
            {shared
              ? 'Set individual preferences to see where your group differs.'
              : 'Your preferences are close. We still give extra weight to the lowest individual fit.'}
          </p>
          <button className="textbtn" onClick={() => open('plan', trip)}>
            Edit preferences <ArrowRight size={15} />
          </button>
        </>
      ) : (
        <>
          <div className="row dispute">
            <h4>
              {k === 'Snow' && <Snowflake size={20} />} {k}
            </h4>
            {list.length > 1 ? (
              <select
                aria-label="Conflict topic"
                value={k}
                onChange={(e) => set(list.findIndex((v) => v.k === e.target.value))}
              >
                {list.map((f) => (
                  <option key={f.k}>{f.k}</option>
                ))}
              </select>
            ) : (
              <small>Divided</small>
            )}
          </div>
          <div className="conflict-bars">
            {trip.members.map((m, i) => (
              <Bar
                label={m.name}
                key={i}
                color={colors[i % colors.length]}
                value={item.values[i]}
                max={5}
              />
            ))}
          </div>
          {['Weather', 'Budget', 'Travel time'].includes(k) && (
            <p className="fine">
              1–5 from{' '}
              {k === 'Weather'
                ? 'cold to warm'
                : k === 'Budget'
                  ? 'lowest to highest budget'
                  : 'shortest to longest journey'}
              .
            </p>
          )}
          <div className="insight">{detail}</div>
          <button
            className="textbtn"
            onClick={() => open('mate', 'What compromise did we make on ' + k.toLowerCase() + '?')}
          >
            <Snowman size={23} />
            Ask TripMate about this
          </button>
        </>
      )}
    </div>
  )
}
export function Results({ trip, open, Save, saved, toggle }) {
  const ranked = rank(trip)
  const [sort, setSort] = useState('score')
  const shown =
    sort === 'score'
      ? ranked
      : [...ranked].sort((a, b) => (sort === 'cost' ? a.cost - b.cost : b.worst - a.worst))
  return (
    <section className="results">
      <div className="banner" style={{ '--landscape': backdrop('kashmir') }}>
        <div className="wrap">
          <div className="row">
            <h2>{trip.name}</h2>
            <div className="row">
              <button
                className="btn small glass share-btn"
                aria-label="Share trip"
                onClick={() => open('share')}
              >
                <Share2 size={16} />
              </button>
              <button className="btn glass small" onClick={() => open('plan', trip)}>
                <SlidersHorizontal size={16} />
                Edit trip
              </button>
            </div>
          </div>
          <div className="facts">
            <span>
              <MapPin />
              {trip.origin}
            </span>
            <span>
              <CalendarDays />
              {months[trip.month]} · {dayLabel(trip.days)}
            </span>
            <span>
              <Users />
              {trip.count} traveller{trip.count > 1 ? 's' : ''}
            </span>
            <span>{money(trip.budget)} each</span>
          </div>
        </div>
      </div>
      <div className="wrap result-grid">
        <aside>
          {trip.chosen && (
            <button className="chosen row" onClick={() => open('place', trip.chosen)}>
              <Check size={17} />
              Your pick · {byId(trip.chosen).name}
              <ChevronRight size={17} />
            </button>
          )}
          <Conflict trip={trip} top={ranked[0]} open={open} />
          <button className="textbtn help" onClick={() => open('scores')}>
            <CircleHelp size={17} />
            How scores work
          </button>
        </aside>
        <div className="ranking">
          <div className="row list-head">
            <div>
              <h2>Your matches</h2>
              <button className="textbtn score-title" onClick={() => open('scores')}>
                Group Happiness Score <CircleHelp size={15} />
              </button>
            </div>
            <select
              aria-label="Sort destinations"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="score">Best overall</option>
              <option value="worst">Best lowest fit</option>
              <option value="cost">Lowest cost</option>
            </select>
          </div>
          {shown.map((p, i) => (
            <motion.article
              layout="position"
              transition={{ type: 'spring', damping: 32, stiffness: 215 }}
              className="result"
              key={p.id}
            >
              <div className="result-photo">
                <img src={photo(p.id)} alt="" />
                <Save {...{ id: p.id, saved, toggle }} />
                <b className="rank">{sort === 'score' && i === 0 ? '#1 · Best match' : '#' + (i + 1)}</b>
              </div>
              <div className="result-info">
                <div className="row">
                  <h3>{p.name}</h3>
                  <b className="score">
                    {p.score}
                    <small>/100</small>
                  </b>
                </div>
                <div className="facts">
                  <span>
                    <CloudSun />
                    {p.low}° to {p.high}°C
                  </span>
                  <span>
                    <Clock3 />
                    {p.hours}h
                  </span>
                  <span>{money(p.cost)} each</span>
                </div>
                <p>{p.reason}</p>
                <p className={'caution ' + (p.worst < config.redFlag ? 'warning' : '')}>
                  <TriangleAlert size={15} />
                  {p.worst < config.redFlag ? 'Low fit for ' + p.weak.name + ' (' + p.worst + '). ' : ''}
                  {p.tradeoff}
                </p>
                <div className="row bottom">
                  <span>
                    Lowest fit · <b>{p.worst}</b>
                  </span>
                  <button className="textbtn" onClick={() => open('place', p.id)}>
                    View match <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
          <p className="fine">
            Per-person planning estimates include return travel and daily expenses. Journey times are
            one-way.
          </p>
        </div>
      </div>
      <button className="btn float" onClick={() => open('mate')}>
        <Snowman size={26} />
        TripMate
      </button>
    </section>
  )
}
