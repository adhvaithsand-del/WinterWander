import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Play,
  Menu,
  X,
  Snowflake,
  Plus,
  Users,
  Trash2,
  Compass,
  Scale,
  CalendarDays,
  Database,
  CloudSun,
} from 'lucide-react'
import { MotionConfig } from 'motion/react'
import { byId, photo, places, startTrip, months, money } from './data'
import { rank, forecast, itinerary } from './engine'
import { Planner } from './Planner'
import { Results, Breakdown, ScoreGuide } from './Results'
import { TripMate, Share } from './TripMate'
import './styles.css'

const slides = [
  ['kashmir', 'Gulmarg, Kashmir', 'gulmarg'],
  ['udaipur', 'Udaipur, Rajasthan', 'udaipur'],
  ['munnar', 'Munnar, Kerala', 'munnar'],
  ['jaisalmer', 'Jaisalmer, Rajasthan', 'jaisalmer'],
]
function Brand() {
  return (
    <a href="#home" aria-label="WinterWander home" className="brand">
      <svg
        viewBox="0 0 58 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 35 21 5l17 28M28 17l5-8 21 26M10 23l9-4 5 4 4-5M13 35l10-12m3 7 4-3m7-8 3 5 5-1" />
        <path d="M46 1q0 7-6 7 6 0 6 7 0-7 6-7-6 0-6-7Z" fill="currentColor" strokeWidth="1.3" />
      </svg>
      WinterWander
    </a>
  )
}
function Header({ page, open, home }) {
  const [menu, showMenu] = useState(false)
  const nav = (
    <>
      <a href="#home" aria-current={home ? 'page' : undefined}>
        Discover
      </a>
      <a href="#trips" aria-current={['trips', 'trip'].includes(page) ? 'page' : undefined}>
        My trips
      </a>
      <button onClick={() => open('how')}>How it works</button>
    </>
  )
  return (
    <header className={home ? 'over' : ''}>
      <div className="wrap head">
        <Brand />
        <nav>{nav}</nav>
        <div className="actions">
          <a className="icon" href="#saved" title="Saved destinations" aria-label="Saved destinations">
            <Heart fill={page === 'saved' ? 'currentColor' : 'none'} size={21} />
          </a>
          <button className="mate glass" onClick={() => open('mate')}>
            <Sparkles size={18} />
            <span>TripMate</span>
          </button>
          <button aria-label="Open navigation" className="mobile icon" onClick={() => showMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <div className="menu" onClick={() => showMenu(false)}>
            {nav}
            <a href="#saved">Saved destinations</a>
          </div>
        )}
      </div>
    </header>
  )
}
function Hero({ open, demo }) {
  const [index, set] = useState(0)
  function change(n) {
    set((index + n + slides.length) % slides.length)
  }
  return (
    <section className={'hero s' + index}>
      {slides.map(([id], i) => (
        <div
          key={id}
          className={'scene ' + (i === index ? 'active' : '')}
          style={{ backgroundImage: 'url(' + photo(id) + ')' }}
        />
      ))}
      {index === 0 && (
        <div className="flakes" aria-hidden>
          {Array.from({ length: 78 }, (_, i) => (
            <i
              key={i}
              style={{
                '--x': ((i * 53.53) % 100) + '%',
                '--s': 1.2 + ((i * 3.3) % 3) + 'px',
                '--delay': (-(i * 1.31) % 14) + 's',
                '--d': 12 + (i % 9) + 's',
                '--o': 0.18 + ((i * 1.13) % 0.5),
              }}
            />
          ))}
        </div>
      )}
      <div className="wrap hero-body">
        <div className="eyebrow">
          <Snowflake size={19} /> Winter in India <span />
        </div>
        <h1>
          Find the winter trip
          <br />
          <em>everyone</em> can agree on.
        </h1>
        <p>
          Bring everyone’s preferences together and find a winter getaway your whole group will love.
        </p>
        <div className="cta">
          <button className="btn gold" onClick={() => open('plan')}>
            Plan a trip <ArrowRight size={19} />
          </button>
          <button className="btn glass" onClick={demo}>
            <Play size={16} fill="currentColor" />
            Try demo trip
          </button>
        </div>
      </div>
      <div className="wrap footline">
        <div className="indicators">
          {slides.map(([id, label], i) => (
            <button
              aria-label={'Show ' + label}
              aria-pressed={index === i}
              key={id}
              onClick={() => set(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <div className="slider">
          <button className="place-link" onClick={() => open('place', slides[index][2])}>
            <MapPin size={16} />
            {slides[index][1]}
          </button>
          <button className="circle glass" aria-label="Previous slide" onClick={() => change(-1)}>
            <ChevronLeft />
          </button>
          <button className="circle glass" aria-label="Next slide" onClick={() => change(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  )
}
function Save({ id, saved, toggle }) {
  const active = saved.includes(id)
  return (
    <button
      className="heart circle glass"
      aria-label={(active ? 'Unsave ' : 'Save ') + byId(id).name}
      aria-pressed={active}
      onClick={() => toggle(id)}
    >
      <Heart size={18} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
function Destinations({ saved, toggle, open, page }) {
  const home = page === 'home',
    fav = page === 'saved'
  const [filter, set] = useState('All')
  const selected = places.filter((p) =>
    fav ? saved.includes(p.id) : filter === 'All' || p.features[filter] >= 4,
  )
  return (
    <section className={'wrap destinations ' + (home ? 'teaser' : '')}>
      <div className="section-head">
        <h2>{fav ? 'Saved destinations' : home ? 'Winter favourites' : 'Explore destinations'}</h2>
        {home ? (
          <a className="textbtn" href="#explore">
            View all <ArrowRight size={17} />
          </a>
        ) : (
          <button className="btn small" onClick={() => open('plan')}>
            Plan a trip <ArrowRight size={17} />
          </button>
        )}
      </div>
      {!fav && !home && (
        <div className="filters">
          {['All', 'Snow', 'Mountains', 'Beach', 'Nature', 'Culture', 'Adventure', 'Relaxation'].map(
            (f) => (
              <button className="chip" aria-pressed={f === filter} key={f} onClick={() => set(f)}>
                {f}
              </button>
            ),
          )}
        </div>
      )}
      {fav && !selected.length && (
        <Empty
          title="Keep your favourites together"
          icon={Heart}
          body="Tap the heart on a destination to save it here."
        >
          <a href="#explore" className="btn">
            Explore destinations <ArrowRight size={17} />
          </a>
        </Empty>
      )}
      <div className="cards">
        {selected.slice(0, home ? 4 : undefined).map((p) => (
          <article className="destination" key={p.id}>
            <button className="card" onClick={() => open('place', p.id)}>
              <img src={photo(p.id)} alt="" />
              <div className="name">
                <h3>{p.name}</h3>
                <span>
                  <MapPin size={14} />
                  {p.state}
                </span>
              </div>
            </button>
            <Save {...{ id: p.id, saved, toggle }} />
          </article>
        ))}
      </div>
    </section>
  )
}
function Empty({ icon: Icon, title, body, children }) {
  return (
    <div className="empty">
      <Icon size={33} />
      <h3>{title}</h3>
      <p>{body}</p>
      {children}
    </div>
  )
}
function Trips({ trips, open, demo }) {
  return (
    <section className="wrap trips">
      <div className="section-head">
        <h2>My trips</h2>
        <button className="btn small" onClick={() => open('plan')}>
          <Plus size={17} />
          New trip
        </button>
      </div>
      {trips.length ? (
        <div className="trip-list">
          {trips.map((t) => {
            const p = t.chosen ? byId(t.chosen) : rank(t)[0]
            return (
              <article key={t.id}>
                <a href={'#trip/' + t.id}>
                  <img src={photo(p.id)} alt="" />
                  <div>
                    <small>
                      {t.chosen ? 'Chosen' : 'Best match'} · {p.name}
                    </small>
                    <h3>{t.name}</h3>
                    <span>
                      {t.origin} · {months[t.month]} · {t.days} days · {t.count} travelling
                    </span>
                  </div>
                </a>
                <button
                  className="icon"
                  aria-label={'Delete ' + t.name}
                  onClick={() => open('delete', t.id)}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty
          title="Where to this winter?"
          icon={Compass}
          body="Your trips and group rankings will be saved here on this device."
        >
          <button className="btn" onClick={demo}>
            Try demo trip <Play size={15} />
          </button>
        </Empty>
      )}
    </section>
  )
}
function Dialog({ close, title, style = '', children }) {
  const ref = useRef()
  useEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      className={style}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <button aria-label="Close" className="close circle" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Details({ id, open, trip, commit, saved, toggle }) {
  const p = trip ? rank(trip).find((p) => p.id === id) : { ...byId(id), ...forecast(byId(id), '12') }
  const chosen = trip?.chosen === id
  return (
    <>
      <div
        className="detail-img"
        style={{ backgroundImage: 'linear-gradient(transparent,#001829a3),url(' + photo(id) + ')' }}
      >
        <Save {...{ id, saved, toggle }} />
        <div>
          <span>
            <MapPin size={14} />
            {p.state}
          </span>
          <h2>{p.name}</h2>
        </div>
      </div>
      <div className="pad details">
        <p>{p.summary}</p>
        <div className="facts">
          <span>
            <CloudSun />
            {p.low}° to {p.high}°C
          </span>
          <span>
            <CalendarDays />
            {months[trip?.month ?? '12']}
          </span>
          <span>{trip ? money(p.cost) + ' each' : money(p.daily) + '/day each'}</span>
        </div>
        {trip ? (
          <Breakdown p={p} trip={trip} open={open} />
        ) : (
          <>
            <h4>Highlights</h4>
            <p>{p.stops.slice(0, 3).join(' · ')}</p>
            <h4>Good to know</h4>
            <p>{p.caution}</p>
          </>
        )}
        {p.days ? (
          <div className="climate">
            <Database size={20} />
            <div>
              <b>NOAA via Amazon S3</b>
              <p>
                {p.days} historical days · {months[trip?.month ?? '12']} · 2022–24
              </p>
              <p>
                Average low {p.low}°C · Average high {p.high}°C
              </p>
              <a
                target="_blank"
                rel="noreferrer"
                href={'https://noaa-gsod-pds.s3.amazonaws.com/2022/' + p.station + '.csv'}
              >
                2022 station data (CSV) <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        ) : (
          <p className="fine">Estimated winter temperatures. Local observations are limited.</p>
        )}
        <p className="fine">
          Costs are planning estimates{trip ? ' including travel' : ' before travel'}. Check current
          prices, weather and accessibility before booking.
        </p>
        {chosen && (
          <div className="itinerary">
            <h3>
              {trip.days} days in {p.name}
            </h3>
            {itinerary(p, trip.days).map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
        )}
      </div>
      <div className="modal-actions">
        {chosen ? (
          <>
            <button onClick={() => commit({ ...trip, chosen: null })} className="textbtn">
              Undo choice
            </button>
            <button className="btn" onClick={() => open('mate')}>
              <Sparkles size={17} />
              Ask TripMate
            </button>
          </>
        ) : (
          <button
            className="btn"
            onClick={() => {
              if (!trip) open('plan')
              else {
                commit({ ...trip, chosen: id })
                requestAnimationFrame(() =>
                  document.querySelector('.itinerary')?.scrollIntoView({ behavior: 'smooth' }),
                )
              }
            }}
          >
            {trip ? 'Choose ' + p.name : 'Find my group’s match'}
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </>
  )
}
function How({ open }) {
  return (
    <div className="pad how">
      <span className="eyebrow">How it works</span>
      <h2>One trip, many tastes.</h2>
      {[
        [
          Users,
          'Bring your group',
          'Set a shared budget, departure city and travel dates. Rate interests together or let each traveller weigh in.',
        ],
        [
          Scale,
          'See where you disagree',
          'Group Conflict highlights split opinions. A low individual fit pulls down the Group Happiness Score, even when the average looks good.',
        ],
        [
          Compass,
          'Find your compromise',
          'Compare 14 Indian getaways, try a change with TripMate and choose one to see a relaxed daily plan.',
        ],
      ].map(([Icon, title, desc]) => (
        <div key={title} className="how-step">
          <Icon />
          <div>
            <h4>{title}</h4>
            <p>{desc}</p>
          </div>
        </div>
      ))}
      <button className="textbtn" onClick={() => open('scores')}>
        See the scoring formula <ArrowUpRight size={17} />
      </button>
      <div>
        <button className="btn" onClick={() => open('plan')}>
          Plan a trip
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  )
}
function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      console.warn('Browser storage unavailable')
    }
  }, [value])
  return [value, set]
}
const go = (hash) => {
  location.hash = hash
}
function App() {
  const [hash, setHash] = useState(location.hash)
  const [trips, update] = useSaved('ww.trips', [])
  const [saved, save] = useSaved('ww.saved', [])
  const [modal, setModal] = useState(null)
  const open = (type, data) => setModal({ type, data })
  const close = () => setModal(null)
  const [route, id] = hash.slice(1).split('/')
  const trip = route === 'trip' ? trips.find((t) => t.id === id) : null
  const page = trip ? 'trip' : ['trips', 'saved', 'explore'].includes(route) ? route : 'home'
  const home = page === 'home'
  useEffect(() => {
    function navigate() {
      setHash(location.hash)
      close()
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    if (route !== 'shared') return
    const ctrl = new AbortController()
    open('loading')
    fetch('/api/share/' + encodeURIComponent(id), { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw Error()
        return res.json()
      })
      .then((t) => {
        if (!ctrl.signal.aborted) finish({ ...t, id: crypto.randomUUID() })
      })
      .catch((e) => {
        if (e.name !== 'AbortError') open('expired')
      })
    return () => ctrl.abort()
  }, [hash])
  function commit(t) {
    update((old) => [t, ...old.filter((o) => o.id !== t.id)])
  }
  function finish(t) {
    commit(t)
    close()
    go('trip/' + t.id)
    window.scrollTo(0, 0)
  }
  function demo() {
    finish(startTrip(true))
  }
  function toggle(id) {
    save((old) => (old.includes(id) ? old.filter((key) => key !== id) : [id, ...old]))
  }
  const props = { trip, open, close, commit, saved, toggle, demo, Save }
  return (
    <>
      <Header {...{ page, home, open }} />
      <main>
        {home && <Hero {...props} />}
        {['home', 'explore', 'saved'].includes(page) && (
          <Destinations {...props} key={page} page={page} />
        )}
        {page === 'trips' && <Trips {...props} trips={trips} />}
        {trip && <Results {...props} key={trip.id} />}
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>Winter climate data from NOAA via Amazon S3</span>
          <button onClick={() => open('how')}>How it works</button>
        </div>
      </footer>
      {modal && (
        <Dialog
          key={modal.type + (modal.type === 'place' ? modal.data : '')}
          close={close}
          title={modal.type}
          style={modal.type}
        >
          {modal.type === 'share' && <Share trip={trip} />}
          {modal.type === 'loading' && <div className="pad">Opening trip…</div>}
          {modal.type === 'expired' && (
            <div className="pad">
              <h2>Trip unavailable</h2>
              <p>The link may have expired or the trip service may be offline.</p>
            </div>
          )}
          {modal.type === 'how' && <How open={open} />}
          {modal.type === 'plan' && <Planner initial={modal.data} finish={finish} close={close} />}
          {modal.type === 'mate' && <TripMate {...props} recent={trips[0]} initial={modal.data} />}
          {modal.type === 'place' && <Details {...props} id={modal.data} />}
          {modal.type === 'scores' && <ScoreGuide />}
          {modal.type === 'delete' && (
            <div className="pad">
              <h2>Delete this trip?</h2>
              <p>This will remove the plan and its preferences from this device.</p>
              <div className="modal-actions">
                <button className="textbtn" onClick={close}>
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    update(trips.filter((t) => t.id !== modal.data))
                    close()
                  }}
                >
                  Delete trip
                </button>
              </div>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
