import { places, origins, interests, money } from './data.js'
import climate from './climate.json' with { type: 'json' }

export const config = {
  group: { average: 0.55, worst: 0.2, winter: 0.1, budget: 0.1, travel: 0.05 },
  member: { interests: 0.44, weather: 0.19, budget: 0.14, travel: 0.1, access: 0.13 },
  redFlag: 50,
  penalty: 0.38,
  conflictSpread: 3,
}
export const avg = (a) => a.reduce((a, b) => a + b, 0) / a.length
const limit = (n) => Math.max(0, Math.min(100, Math.round(n)))
const blend = (values, weights) =>
  Object.entries(weights).reduce((sum, [k, w]) => sum + w * values[k], 0)

export function forecast(p, month) {
  const record = climate[p.id]?.[month]
  const [lo, hi] = p.temperatures
  const shift = month === '02' ? 2 : month === '01' ? -1 : 0
  return {
    low: record?.low ?? lo + shift,
    high: record?.high ?? hi + shift,
    mean: record?.mean ?? Math.round((lo + hi) / 2) + shift,
    days: record?.days,
    station: climate[p.id]?.station,
  }
}

function logistics(p, t) {
  // Approximate great-circle distance, a surface or flight leg and a last-mile transfer.
  const rad = Math.PI / 180
  const [a, b] = origins[t.origin],
    [c, d] = p.geo
  const km =
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((a - c) * rad) / 2) ** 2 +
          Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((b - d) * rad) / 2) ** 2,
      ),
    )
  const hours = km < 30 ? 0.5 : Math.round((Math.min(km / 62, 3 + km / 690) + p.transfer) * 2) / 2
  const fare = km < 30 ? 200 : Math.min(km * 9, 4500 + km * 2.45) + p.transfer * 500
  const cost = Math.round((fare + p.daily * t.days * (t.count === 1 ? 1.18 : 1)) / 100) * 100
  return { hours, cost, ...forecast(p, t.month) }
}
const weatherScale = { Cold: 4, Mild: 16, Warm: 27 }
function memberFit(m, t, p) {
  const likes = interests.filter((k) => m.ratings[k] !== 3)
  const weights = likes.map((k) => Math.abs(m.ratings[k] - 3))
  const satisfaction = likes.map((k) => {
    const intensity = m.ratings[k] - 3
    const fit = intensity > 0 ? p.features[k] : 6 - p.features[k]
    return 100 - (5 - fit) * (Math.abs(intensity) === 2 ? 22 : 14)
  })
  const interestsFit = likes.length
    ? satisfaction.reduce((sum, v, i) => sum + v * weights[i], 0) / weights.reduce((a, b) => a + b)
    : 82
  const needs = [
    m.senior && p.senior,
    m.kids && p.family,
    m.accessible && p.access,
    m.quiet && 100 - Math.max(0, p.crowds - 25),
  ].filter(Boolean)
  const cap = m.budget ?? t.budget
  const over = Math.max(0, p.cost - cap)
  const tooCold = m.minTemp !== null && p.low < m.minTemp
  const weather =
    m.weather === 'Any' ? 100 : limit(105 - Math.abs(weatherScale[m.weather] - p.mean) * 5.5)
  const scores = {
    interests: interestsFit,
    weather: tooCold ? 0 : weather,
    budget: limit(100 - (240 * over) / cap),
    travel: limit(
      100 -
        12 * Math.max(0, p.hours - (m.hours ?? Infinity)) -
        Math.max(0, 2 * p.hours - t.days * 4) * 2,
    ),
    access: needs.length ? avg(needs) : 100,
  }
  const drawbacks = [
    tooCold && 'lows below ' + m.minTemp + '°C',
    over > 0 && money(over) + ' over budget',
    m.accessible && p.access < 70 && 'limited step-free access',
    m.senior && p.senior < 65 && 'difficult terrain',
    m.hours != null && p.hours > m.hours && 'a long journey',
    m.quiet && p.crowds >= 60 && 'busy areas',
    weather < 55 && !tooCold && (p.mean > weatherScale[m.weather] ? 'warmer days' : 'colder days'),
    ...likes.map(
      (k, i) =>
        satisfaction[i] < 55 &&
        (m.ratings[k] > 3
          ? k === 'Mountains'
            ? 'fewer mountains'
            : 'less ' + k.toLowerCase()
          : 'too much ' + k.toLowerCase()),
    ),
  ].filter(Boolean)
  const perks = likes.filter((k, i) => m.ratings[k] > 3 && satisfaction[i] >= 80)
  const score = limit(
    blend(scores, config.member) -
      (tooCold ? 22 : 0) -
      Math.min(25, (over / cap) * 36) -
      (m.accessible && p.access < 55 ? 17 : 0),
  )
  return { name: m.name, score, drawbacks, perks, ...scores }
}
export function groupScore(fits, winter) {
  const values = fits.map((m) => m.score)
  const parts = {
    average: avg(values),
    worst: Math.min(...values),
    winter,
    budget: avg(fits.map((f) => f.budget)),
    travel: avg(fits.map((f) => f.travel)),
    access: avg(fits.map((f) => f.access)),
  }
  const penalty = Math.max(0, config.redFlag - parts.worst) * config.penalty
  return { ...parts, penalty, score: limit(blend(parts, config.group) - penalty) }
}

export function rank(t) {
  return places
    .map((place) => {
      const p = { ...place, ...logistics(place, t) }
      const fits = t.members.map((m) => memberFit(m, t, p))
      const weak = fits.reduce((a, b) => (a.score <= b.score ? a : b))
      const group = groupScore(fits, p.winter)
      const popular = interests
        .map((k) => ({ k, count: fits.filter((f) => f.perks.includes(k)).length }))
        .filter((x) => x.count)
        .sort((a, b) => b.count - a.count)
      const highlights = popular
        .slice(0, 2)
        .map((x) => x.k.toLowerCase())
        .join(' and ')
      const reasons = [
        highlights && 'A good match for ' + highlights + '.',
        group.budget === 100
          ? 'Within everyone’s budget' + (group.travel === 100 ? ' and travel time.' : '.')
          : group.travel === 100
            ? 'An easy journey for the group.'
            : '',
        !highlights &&
          group.access >= 85 &&
          t.members.some((m) => m.accessible || m.senior) &&
          'Good for slower days.',
      ].filter(Boolean)
      const reason = reasons.length ? reasons.join(' ') : p.summary
      const flagged = [...fits].sort((a, b) => a.score - b.score).find((f) => f.drawbacks.length)
      const tradeoff = flagged
        ? flagged.name + ' · ' + flagged.drawbacks.slice(0, 2).join(' and ')
        : p.caution
      return { ...p, ...group, fits, weak, reason, tradeoff, accessRating: p.access }
    })
    .sort((a, b) => b.score - a.score || b.worst - a.worst || a.cost - b.cost)
}
export function conflicts(t) {
  const fields = [...interests, 'Weather', 'Budget', 'Travel time', 'Crowds']
  const maxBudget = t.members.reduce((v, m) => Math.max(v, m.budget ?? t.budget), 0)
  const ratings = t.members.map((m) => ({
    ...m.ratings,
    Weather: { Cold: 1, Any: 3, Mild: 3, Warm: 5 }[m.weather],
    Budget: Math.min(5, Math.round((5 * (m.budget ?? t.budget)) / maxBudget)),
    'Travel time': Math.max(1, Math.min(5, Math.round((m.hours ?? 15) / 3))),
    Crowds: m.quiet ? 1 : 3,
  }))
  return fields
    .map((k) => {
      const values = ratings.map((r) => r[k])
      const mean = avg(values)
      const variance = avg(values.map((v) => (v - mean) ** 2))
      return { k, values, variance, spread: Math.max(...values) - Math.min(...values) }
    })
    .filter((f) => f.spread >= config.conflictSpread)
    .sort((a, b) => b.variance - a.variance)
}
export function itinerary(p, count, offset = 0, size = count) {
  if (count === 1)
    return ['Day 1 · Start at ' + p.stops[0] + ', then make time for ' + p.stops[1] + ' before leaving.']
  if (p.id === 'udaipur' && count <= 6) {
    const stops = [
      'Arrive and watch the sunset over Lake Pichola.',
      'See the City Palace courtyards before lunch. Take the afternoon off.',
      'Stroll through Saheliyon ki Bari and stop for tea.',
      'Browse Shilpgram’s crafts and meet local artisans.',
      'Explore Bagore Ki Haveli and the old lanes by the lake.',
      'Have breakfast by Fateh Sagar Lake before heading home.',
    ]
    return [...stops.slice(0, count - 1), stops.at(-1)].map((stop, i) => 'Day ' + (i + 1) + ' · ' + stop)
  }
  const ideas = [
    'Browse a local market and put together a picnic.',
    'Pick a favourite dish from the trip and try a cooking class.',
    'Take a rest day with a late breakfast and an evening walk.',
    'Spend a morning photographing the landscape.',
    'Visit a craft workshop and meet a local maker.',
    'Follow a local guide through a neighbourhood you haven’t seen.',
    'Take a day trip chosen by the group over breakfast.',
    'Plan a food walk with two stops for local specialities.',
    'Leave this day open for weather changes and spontaneous plans.',
    'Revisit the group’s favourite spot at a different time of day.',
  ]
  const stops = p.stops.map((s) => s.replace(/^(A|An|The) /, (x) => x.toLowerCase()))
  const interval = stops.length + ideas.length
  return Array.from({ length: Math.min(size, count - offset) }, (_, n) => {
    const i = offset + n
    const slot = i % interval
    const activity =
      i === 0
        ? 'Settle in, then explore ' + stops[0] + '.'
        : i === count - 1
          ? 'Before leaving, make time for ' + (stops[slot] ?? 'a relaxed breakfast in ' + p.name) + '.'
          : slot >= stops.length
            ? ideas[slot - stops.length]
            : (i < interval ? 'Enjoy ' : 'Return for a quieter visit to ') + stops[slot] + '.'
    return 'Day ' + (i + 1) + ' · ' + activity
  })
}
