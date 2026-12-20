import test from 'node:test'
import assert from 'node:assert/strict'
import { rank, groupScore, conflicts, forecast, config } from '../src/engine.js'
import { byId, places, startTrip, member } from '../src/data.js'
import { respond, tripSchema } from '../server/mate.js'
import { app } from '../server/app.js'

delete process.env.BEDROCK_MODEL_ID
const sample = () => startTrip(true)
const ask = async (q) => respond(sample(), q)
test('Consensus beats a high average with a single very unhappy traveller', () => {
  const score = (arr) =>
    groupScore(
      arr.map((score) => ({ score, budget: 100, travel: 100, access: 100 })),
      95,
    )
  const polarized = score([95, 92, 96, 91, 25]),
    balanced = score([83, 82, 80, 85, 78])
  assert.ok(polarized.penalty > 0 && balanced.penalty === 0)
  assert.ok(balanced.score > polarized.score)
  for (const weights of [config.member, config.group])
    assert.ok(Math.abs(1 - Object.values(weights).reduce((s, n) => s + n)) < 0.00001)
})
test('Stable rankings, conflict and bounds', () => {
  const t = sample()
  assert.deepEqual(conflicts(t)[0].values, [5, 4, 3, 1, 1])
  assert.equal(conflicts(t)[0].k, 'Snow')
  const r = rank(t)
  assert.deepEqual(r, rank(t))
  assert.equal(r.length, places.length)
  for (const p of r) {
    assert.ok([p.score, ...p.fits.map((f) => f.score)].every((n) => n >= 0 && n <= 100))
    assert.equal(p.worst, Math.min(...p.fits.map((f) => f.score)))
  }
  assert.equal(r[0].id, 'rishikesh')
  assert.equal(r[0].score, 88)
})
test('One shared profile, even with different group sizes', () => {
  const t = { ...sample(), mode: 'shared', members: [member('Group')] }
  assert.ok(tripSchema.safeParse(t).success)
  assert.equal(conflicts(t).length, 0)
  assert.ok(rank(t).every((p) => p.average === p.worst))
  assert.ok(rank({ ...t, count: 1 })[0].cost > rank(t)[0].cost)
})
test('Historical climate and explicit fallback', () => {
  const winter = forecast(byId('udaipur'), '12')
  assert.equal(winter.days, 91)
  assert.equal(winter.low, 10)
  assert.equal(forecast(byId('auli'), '12').days, undefined)
})
test('Temperature minimum applies to just Dad and reorders the list', async () => {
  const { next } = await ask("Dad doesn't want temperatures below 10°C.")
  assert.deepEqual(
    next.members.map((m) => m.minTemp),
    [null, null, null, 10, null],
  )
  assert.equal(rank(next)[0].id, 'udaipur')
  assert.ok(rank(next).find((p) => p.id === 'rishikesh').score < 80)
})
test('TripMate budget, weather and interest updates', async () => {
  const budget = await ask('What if we increase the budget to ₹30,000 each?')
  assert.equal(budget.next.budget, 30000)
  assert.equal(rank(budget.next)[1].id, 'munnar')
  assert.equal(rank((await ask('Can we find somewhere warmer?')).next)[0].id, 'pondicherry')
  const noSnow = await ask("We've changed our mind. We don't want snow.")
  assert.ok(noSnow.next.members.every((m) => m.ratings.Snow === 1))
  assert.equal(conflicts(noSnow.next).length, 0)
})
test('Explanations, comparisons, itinerary and limits', async () => {
  assert.match((await ask('Which option is easiest for grandparents?')).reply, /access/)
  assert.match((await ask('Why is Udaipur above Jaipur?')).reply, /Jaipur/)
  const plan = await ask('Plan three relaxed days in Munnar.')
  assert.equal(plan.reply.match(/Day /g).length, 3)
  assert.equal(plan.next, undefined)
  assert.equal((await ask('Budget ₹450')).next, undefined)
})
test('API rejects invalid trip and malformed snapshots', async (t) => {
  const server = app.listen(0, '127.0.0.1')
  await new Promise((done) => server.once('listening', done))
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port + '/api'
  const post = (path, body) =>
    fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  assert.equal((await post('/mate', { trip: {}, question: 'hi' })).status, 400)
  assert.equal((await post('/share', { ...sample(), count: 4 })).status, 400)
  assert.equal((await fetch(base + '/share/hello')).status, 400)
  const reply = await post('/mate', { trip: sample(), question: 'No temperatures below 10°C' })
  assert.equal(reply.status, 200)
  assert.ok((await reply.json()).next)
})
test('A question about a traveller is read-only', async () => {
  const res = await ask('Does Dad want snow?')
  assert.equal(res.next, undefined)
  assert.match(res.reply, /Snow 1\/5/)
  assert.match((await ask('Who likes snow?')).reply, /Rahul · 5\/5/)
})

test('The planner starts blank and demo data stays separate', () => {
  const t = startTrip()
  for (const field of ['name', 'origin', 'month', 'days', 'count', 'budget', 'mode'])
    assert.equal(t[field], '')
  assert.deepEqual(t.members, [])
  assert.equal(sample().members.length, 5)
})
test('No artificial duration or party size ceilings on profiles, sharing or chat', async () => {
  const long = {
    ...sample(),
    days: 25,
    count: 12,
    members: Array.from({ length: 12 }, (_, i) => member('Guest ' + (i + 1), {}, { hours: null })),
  }
  assert.ok(tripSchema.safeParse(long).success)
  assert.ok(
    tripSchema.safeParse({ ...long, mode: 'shared', count: 900, days: 365, members: [member('Group')] })
      .success,
  )
  assert.ok(tripSchema.safeParse({ ...long, days: 1 }).success)
  assert.equal(tripSchema.safeParse({ ...long, days: 0 }).success, false)
  const update = await respond(long, 'Guest 12 wants a 10°C minimum')
  assert.equal(update.next.members[11].minTemp, 10)
  assert.equal(update.next.members[0].minTemp, null)
  const first = await respond(long, 'Plan 25 days in Goa')
  assert.match(first.reply, /Day 20 /)
  const last = await respond(long, first.suggestions[0])
  assert.match(last.reply, /Day 25 /)
  assert.doesNotMatch(last.reply, /Day 1 /)
  const one = await ask('Plan one day in Udaipur')
  assert.match(one.reply, /Day 1 /)
  assert.doesNotMatch(one.reply, /Day 2 /)
})
test('International comparisons return Indian places with seasonal context and preserve preferences', async () => {
  const t = sample()
  const swiss = await respond(t, 'We love Switzerland. Where can we find something like that?')
  assert.ok(swiss.picks.includes('manali'))
  assert.equal(swiss.next, undefined)
  assert.match(swiss.reply, /2°C in December/)
  const beach = await respond(null, 'Bali in January')
  assert.match(beach.reply, /28°C in January/)
  assert.ok(beach.picks.includes('goa'))
  const price = await respond(null, 'Which is cheaper?', ['Bali in January', beach.reply], beach.picks)
  assert.match(price.reply, /cheaper than/)
  assert.deepEqual(price.picks.slice().sort(), beach.picks.slice().sort())
  for (const q of [
    'Like the Maldives',
    'Any international options?',
    'Venice or Paris',
    'New York',
    'Can we travel abroad?',
  ]) {
    const reply = await respond(t, q)
    assert.ok(reply.picks.length >= 2 && reply.picks.every(byId))
    assert.equal(reply.next, undefined)
  }
})
test('TripMate reads the last pair and varies answers by intent', async () => {
  const t = sample()
  const warm = await respond(t, 'Which is warmer?', [], ['manali', 'goa'])
  assert.match(warm.reply, /Goa averages/)
  assert.equal(warm.next, undefined)
  const info = await respond(t, 'What would Grandma think of Manali?')
  assert.match(info.reply, /43\/100/)
  assert.match(info.reply, /limited step-free access/)
  assert.match((await respond(t, 'How much is Udaipur?')).reply, /₹83,000/)
  assert.equal((await respond(t, 'Where is warmer?')).next, undefined)
})
