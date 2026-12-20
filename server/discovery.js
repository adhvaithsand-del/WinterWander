import temperatures from './winter-means.json' with { type: 'json' }
import { places, months, money, interests } from '../src/data.js'
import { forecast } from '../src/engine.js'

// City, alternative names/regions, characteristic experiences, and what to compare.
// Climate is station-derived. These travel themes are editorial.
const profiles = [
  [
    'Interlaken',
    'switzerland|swiss|alps|zermatt|lucerne|grindelwald|europe',
    'Snow Mountains Adventure',
    'snowy peaks and mountain activities',
  ],
  ['Zurich', 'zürich|geneva', 'Culture Shopping Mountains', 'old streets, shopping and mountain views'],
  [
    'Innsbruck',
    'austria|tyrol|austrian',
    'Mountains Snow Culture',
    'alpine scenery and historic streets',
  ],
  ['Reykjavik', 'iceland|reykjavík', 'Nature Snow Adventure', 'wild winter landscapes'],
  [
    'Tromso',
    'tromsø|norway|northern lights|aurora|arctic',
    'Snow Nature Adventure',
    'wintry scenery and the outdoors',
  ],
  [
    'Rovaniemi',
    'finland|lapland|santa claus|scandinavia',
    'Snow Nature Relaxation',
    'snowy woods and quiet days',
  ],
  ['London', 'england|britain|uk|united kingdom', 'Culture Shopping Food', 'museums, markets and food'],
  ['Paris', 'france|french|eiffel tower', 'Culture Food Relaxation', 'heritage streets and café stops'],
  ['Prague', 'czechia|czech republic', 'Culture Shopping Food', 'old-town walks and markets'],
  ['Rome', 'italy|italian|florence', 'Culture Food Shopping', 'historic architecture and local cooking'],
  ['Venice', 'venetian', 'Relaxation Culture Nature', 'canals, boat rides and slow sightseeing'],
  [
    'Santorini',
    'greece|greek|mykonos',
    'Beach Relaxation Culture',
    'sea views and leisurely town walks',
  ],
  ['Barcelona', 'spain|spanish', 'Beach Culture Nightlife', 'beach days with heritage and nightlife'],
  ['Istanbul', 'turkey|türkiye|turkish', 'Culture Food Shopping', 'bazaars, landmarks and street food'],
  [
    'Dubai',
    'uae|abu dhabi|united arab emirates',
    'Shopping Adventure Food',
    'desert outings and shopping',
  ],
  [
    'Bali',
    'indonesia|ubud|seminyak|canggu|balinese',
    'Beach Relaxation Nature',
    'warm beaches, greenery and slow days',
  ],
  [
    'Phuket',
    'thailand|krabi|pattaya|koh samui|thai',
    'Beach Nightlife Adventure',
    'lively beaches and water sports',
  ],
  ['Bangkok', 'bkk', 'Food Nightlife Shopping', 'street food, markets and late nights'],
  [
    'Malé',
    'maldives|malé|maldivian|male maldives',
    'Beach Relaxation Nature',
    'tropical beaches and unhurried days',
  ],
  ['Mauritius', '', 'Beach Nature Adventure', 'lush landscapes and a warm coast'],
  ['Seychelles', '', 'Beach Nature Relaxation', 'a quiet tropical coast'],
  ['Colombo', 'sri lanka|srilanka|galle', 'Beach Food Culture', 'a seaside city with great local food'],
  ['Kathmandu', 'nepal|pokhara|everest', 'Mountains Culture Adventure', 'mountain views and temples'],
  ['Paro', 'bhutan|thimphu', 'Mountains Culture Nature', 'mountain monasteries and forest walks'],
  ['Hanoi', 'vietnam|vietnamese', 'Food Culture Shopping', 'street eats and historic markets'],
  ['Da Nang', 'danang|hoi an', 'Beach Culture Nature', 'beaches close to historic towns'],
  ['Kuala Lumpur', 'malaysia', 'Food Shopping Culture', 'food, markets and cultural landmarks'],
  ['Singapore', 'singapura', 'Food Shopping Nature', 'gardens, shopping and diverse food'],
  ['Hong Kong', 'hongkong', 'Food Nightlife Shopping', 'night markets and a busy food scene'],
  ['Seoul', 'south korea|korea|korean', 'Shopping Food Nightlife', 'street markets, food and nightlife'],
  ['Tokyo', 'japan|osaka|japanese', 'Food Shopping Culture', 'food streets, shopping and culture'],
  ['Sapporo', 'hokkaido|niseko', 'Snow Food Mountains', 'snow, mountain sports and hot meals'],
  ['Kyoto', '', 'Culture Nature Relaxation', 'gardens, heritage and quiet walks'],
  ['Cairo', 'egypt|giza', 'Culture Adventure Food', 'desert heritage and food markets'],
  [
    'Banff',
    'canada|canadian rockies|rockies',
    'Mountains Snow Nature',
    'snowy mountains and pine forests',
  ],
  ['Sydney', 'australia|australian', 'Beach Food Nightlife', 'a lively coast and waterfront dining'],
  ['Queenstown', 'new zealand|nz', 'Mountains Adventure Nature', 'mountain adventures and lakes'],
  ['Cape Town', 'south africa', 'Beach Mountains Nature', 'scenic coasts and hill views'],
  [
    'New York',
    'nyc|new york city|usa|america|united states|manhattan',
    'Shopping Food Nightlife',
    'busy food streets, shopping and nightlife',
  ],
  [
    'Amsterdam',
    'netherlands|holland',
    'Culture Relaxation Nature',
    'canals and historic neighbourhoods',
  ],
  ['Vienna', 'wien', 'Culture Food Shopping', 'palaces, cafés and markets'],
  [
    'Frankfurt',
    'germany|german|berlin|munich',
    'Shopping Culture Food',
    'winter shopping and old-town walks',
  ],
  [
    'Beijing',
    'china|chinese|shanghai',
    'Culture Shopping Food',
    'historic sites, markets and street food',
  ],
  ['Moscow', 'russia|russian', 'Snow Culture Shopping', 'snowy streets and historic buildings'],
  [
    'Marrakesh',
    'morocco|marrakech',
    'Shopping Culture Food',
    'bazaars, gardens and colourful architecture',
  ],
  ['Edinburgh', 'scotland|scottish', 'Culture Mountains Food', 'hilltop views and historic streets'],
  ['Almaty', 'kazakhstan', 'Mountains Snow Shopping', 'ski areas near busy shopping streets'],
]
// An experience can matter more than the closest thermometer reading.
const special = {
  Amsterdam: { alleppey: 34, udaipur: 26 },
  Venice: { alleppey: 37, udaipur: 28 },
  Dubai: { jaisalmer: 32, jaipur: 14 },
  Paris: { pondicherry: 26, udaipur: 10 },
  Bali: { munnar: 7 },
  Paro: { darjeeling: 15 },
  Malé: { alleppey: 8 },
  Seychelles: { alleppey: 8 },
  Cairo: { jaisalmer: 25 },
  Queenstown: { ooty: 10 },
  Kathmandu: { rishikesh: 12 },
}
const distinct = {
  Venice: 'Alleppey’s canals are rural, while Udaipur has lakeside palaces.',
  Dubai: 'Jaisalmer has dunes and a sandstone fort. Jaipur is stronger for shopping.',
  Malé: 'These are mainland beach trips, so expect a different experience from a private reef island.',
  Tromso:
    'The comparison is about snow and scenery. You shouldn’t count on seeing the northern lights in India.',
}
const themes = {
  Snow: /\b(snow\w*|ski\w*|winter sports)\b/,
  Mountains: /\b(mountain\w*|hill\w*|alpine|peaks?)\b/,
  Beach: /\b(beach\w*|islands?|seaside|coast\w*|tropical|sea|ocean)\b/,
  Nature: /\b(nature|greenery|gardens?|forests?|tea estates?|scenic)\b/,
  Culture: /\b(cultur\w*|historic\w*|temples?|palaces?|heritage|museums?)\b/,
  Food: /\b(food\w*|dining|cuisin\w*|caf[eé]s?|restaurants?|eat)\b/,
  Adventure: /\b(adventur\w*|hiking|trekk?\w*|rafting|water sports)\b/,
  Relaxation: /\b(relax\w*|quiet|peaceful|romantic|honeymoon|wellness|calm)\b/,
  Nightlife: /\b(night ?life|party|parties|clubbing)\b/,
  Shopping: /\b(shop\w*|markets?|bazaars?)\b/,
}
const clean = (s) =>
  ' ' +
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim() +
  ' '
function matchProfiles(q) {
  const query = clean(q)
  return profiles
    .map((p) => {
      const names = [p[0], ...p[1].split('|')].filter((s) => s && s !== 'Malé')
      const i = names.findIndex((s) => query.includes(clean(s)))
      return { p, i }
    })
    .filter((r) => r.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((r) => r.p)
}
const meanText = (n) => n + '°C'
const range = (p) => p.low + '–' + p.high + '°C'
const compareCost = (p, t) => (t ? money(p.cost) + ' each' : money(p.daily) + '/day before travel')
const price = (p, t) => (t ? p.cost : p.daily)
const draws = {
  manali: 'snow sports in Solang Valley and cafés in Old Manali',
  auli: 'ski slopes and views of Nanda Devi',
  shimla: 'hilltop walks and cafés on Mall Road',
  gulmarg: 'a snowy gondola ride through the pines',
  udaipur: 'lakeside palaces and sunset boat rides',
  goa: 'beaches, seafood and late nights',
  alleppey: 'palm-lined canals and houseboat stays',
  pondicherry: 'French cafés and a seafront promenade',
  munnar: 'tea gardens and misty walking trails',
  rishikesh: 'yoga by the river and forested foothills',
  darjeeling: 'hill monasteries and the Himalayan railway',
  ooty: 'lakeside picnics and tea estates',
  jaipur: 'hillside forts and colourful bazaars',
  jaisalmer: 'sandstone architecture and desert sunsets',
}
function likeness(p, profile, month, focus, trip) {
  const [city, , tags] = profile
  const mean = temperatures[city]?.[month]
  const features = tags.split(' ')
  const theme = features.reduce((sum, k, i) => sum + (p.features[k] - 1) * [7, 4, 2][i], 0)
  const climate = mean === undefined ? 0 : Math.max(0, 24 - Math.abs(mean - p.mean) * 1.65)
  const interest = focus.reduce((sum, k) => sum + (p.features[k] - 3) * 6, 0)
  const fit = trip ? p.score * 0.17 : 0
  return theme + climate + interest + fit + (special[city]?.[p.id] ?? 0)
}
function shortlist(list, profile, month, focus, t) {
  const [city, , tags] = profile
  const key = tags.split(' ')[0]
  return list
    .filter((p) => p.features[key] >= 3 || special[city]?.[p.id])
    .sort((a, b) => likeness(b, profile, month, focus, t) - likeness(a, profile, month, focus, t))
}
function referenceReply(profile, list, month, focus, t, exclude = [], repeated = false) {
  const [city, , , appeal] = profile
  const ranked = shortlist(list, profile, month, focus, t).filter((p) => !exclude.includes(p.id))
  const pair = ranked.slice(0, 2)
  if (!pair.length)
    return {
      reply:
        'That covers the closest matches in this collection. What else would you enjoy on the trip?',
      suggestions: ['Show quiet beaches', 'Find mountain views'],
    }
  const mean = temperatures[city]?.[month]
  const heading =
    city === 'Malé'
      ? 'Malé in the Maldives'
      : city === 'Bali'
        ? 'Denpasar in Bali'
        : city === 'Interlaken'
          ? 'Interlaken in Switzerland'
          : city
  const facts = mean !== undefined ? ' (' + meanText(mean) + ' in ' + months[month] + ')' : ''
  const opening = exclude.length
    ? 'Also consider ' + pair.map((p) => p.name).join(' or ') + ' for ' + appeal + '.'
    : 'If you like ' +
      heading +
      facts +
      ' for ' +
      appeal +
      ', try ' +
      pair.map((p) => p.name).join(' or ') +
      '.'
  const lines = pair.map((p) => p.name + ' · ' + meanText(p.mean) + ' · ' + draws[p.id])
  const result = pair[0]
  const note = t
    ? result.cost > t.budget
      ? result.name + ' is ' + money(result.cost - t.budget) + ' over your budget per person.'
      : result.name +
        ' scores ' +
        result.score +
        '/100 for your group. ' +
        (result.weak.drawbacks.length
          ? result.weak.name + ' may find ' + result.weak.drawbacks[0] + ' a drawback.'
          : '')
    : ''
  const reply = repeated
    ? 'For a closer look at the trade-offs, here’s what to expect.\n\n' +
      pair.map((p) => p.name + ' · ' + p.caution).join('\n\n')
    : [opening, lines.join('\n\n'), distinct[city], note].filter(Boolean).join('\n\n')
  return {
    reply,
    picks: pair.map((p) => p.id),
    suggestions: ['Which is cheaper?', 'Which is warmer?', 'Any other options?'],
  }
}

export function discover(t, ranked, question, history = [], context = []) {
  const q = question.toLowerCase().replaceAll('’', "'")
  const month =
    t?.month ??
    [q, ...history.filter((_, i) => i % 2 === 0).reverse()]
      .map((line) =>
        Object.keys(months).find((k) => line.toLowerCase().includes(months[k].toLowerCase())),
      )
      .find(Boolean) ??
    '12'
  const list = t ? ranked : places.map((p) => ({ ...p, ...forecast(p, month) }))
  const focus = interests.filter((k) => themes[k].test(q))
  const named = list
    .filter((p) => clean(q).includes(clean(p.name)))
    .sort((a, b) => q.indexOf(a.id) - q.indexOf(b.id))
  const previous = context.map((id) => list.find((p) => p.id === id)).filter(Boolean)
  const matches = matchProfiles(q)
  const more =
    /\b(others?|more options?|anything else|another|alternatives?|different places?|where else)\b/.test(
      q,
    )
  const international =
    /\b(international\w*|foreign|overseas|abroad|outside (of )?india|other countr\w*|other than india|outside india|out of india|another country|beyond india|foreign trips?|world tour|global|worldwide|european|usa|america|austria|new york|germany|netherlands|amsterdam|china|russia|finland)\b/.test(
      q,
    )
  const past = history.filter((_, i) => i % 2 === 0).reverse()
  if (matches.length === 1)
    return referenceReply(
      matches[0],
      list,
      month,
      focus,
      t,
      [],
      past.some((x) => x.toLowerCase() === q),
    )
  if (matches.length > 1 || international) {
    const refs = matches.length
      ? matches
      : focus.includes('Beach')
        ? [profiles[15], profiles[18]]
        : focus.includes('Snow')
          ? [profiles[0], profiles[31]]
          : [profiles[0], profiles[15], profiles[10]]
    const used = new Set()
    const lines = []
    for (const ref of refs.slice(0, 3)) {
      const pick = shortlist(list, ref, month, focus, t).find((p) => !used.has(p.id))
      if (!pick) continue
      used.add(pick.id)
      lines.push(ref[0] + ' → ' + pick.name + ' for ' + ref[3] + '. ' + 'Try ' + draws[pick.id] + '.')
    }
    return {
      reply:
        'Here are Indian alternatives with a similar feel.\n\n' +
        lines.join('\n\n') +
        '\n\nWhich place or experience did you have in mind?',
      picks: [...used],
      suggestions: ['Like Switzerland', 'Like the Maldives', 'Like Paris'],
    }
  }
  if (more && !named.length && !focus.length && previous.length && !/tell me more|more about/.test(q)) {
    const prior = past.map((x) => matchProfiles(x)).find((a) => a.length === 1)
    if (prior) return referenceReply(prior[0], list, month, [], t, context)
  }
  const targets = named.length ? named : previous
  const pair = targets.length > 1 ? targets : list.slice(0, 2)
  const single =
    named[0] ??
    (/\b(second|latter)\b/.test(q) ? previous[1] : previous[0]) ??
    list.find((p) => p.id === t?.chosen) ??
    list[0]
  const result = (reply, picks, suggestions = []) => ({
    reply,
    picks: picks.map((p) => p.id),
    suggestions,
  })
  const describe = (p) => p.name + ' · ' + compareCost(p, t) + ' · ' + range(p) + '\n' + p.summary
  const selected =
    /\b(one|either|both|these|them|two|those|which|of the|former|latter)\b/.test(q) || named.length > 1
  if (
    t &&
    /travel time|how long|hours away|shortest journey|easiest to reach/.test(q) &&
    !/change|set|maximum|limit|at most/.test(q)
  ) {
    const nearest = [...(targets.length ? targets : list)].sort((a, b) => a.hours - b.hours).slice(0, 3)
    return result(
      'From ' +
        t.origin +
        ', allow this much time each way including local transfers.\n\n' +
        nearest.map((p) => p.name + ' · about ' + p.hours + 'h').join('\n'),
      nearest,
    )
  }
  if (
    /\b(family|kids|children|kid friendly|family friendly)\b/.test(q) &&
    /which|best|recommend|suitable|good|better|where/.test(q)
  ) {
    const suitable = [...(targets.length ? targets : list)]
      .sort((a, b) => b.family + (b.score ?? 0) * 0.45 - (a.family + (a.score ?? 0) * 0.45))
      .slice(0, 2)
    return result(
      suitable
        .map((p) => p.name + ' scores ' + p.family + '/100 for families. ' + p.caution)
        .join('\n\n'),
      suitable,
    )
  }
  const cost = /cost|price|cheaper|cheap|affordable|expensive|budget|how much/.test(q)
  const weather = /weather|temperature|climate|hotter|cooler|warmer|colder|warmest|coolest/.test(q)
  const comparing = /compare|comparison|versus|\bvs\b|difference/.test(q)
  if ((!named.length && previous.length > 1 && comparing) || (!t && comparing && targets.length >= 2)) {
    return result(pair.map(describe).join('\n\n'), pair, ['Which is cheaper?', 'Which is warmer?'])
  }
  if (
    t &&
    !targets.length &&
    weather &&
    /^(where|what|which|show|how)/.test(q) &&
    !q.startsWith('what if')
  ) {
    const factor = /cold|cool/.test(q) ? 1 : -1
    const picks = [...list].sort((a, b) => factor * (a.mean - b.mean)).slice(0, 2)
    return result(picks.map(describe).join('\n\n'), picks)
  }
  if (
    (cost || weather) &&
    targets.length &&
    selected &&
    !/change|set |update|increase|decrease|what if/.test(q) &&
    !q.match(/\d/)
  ) {
    const values = cost ? (p) => price(p, t) : (p) => p.mean
    const ascending = cost ? !/expensive/.test(q) : /cool|cold/.test(q)
    const order = [...pair].sort((a, b) => (values(a) - values(b)) * (ascending ? 1 : -1))
    const [first, second] = order
    const gap = Math.abs(values(first) - values(second))
    const detail = cost
      ? gap
        ? first.name +
          ' is ' +
          money(gap) +
          (ascending ? ' cheaper' : ' more expensive') +
          ' than ' +
          second.name +
          (t ? ' per person.' : ' per day before travel.')
        : 'They cost about the same.'
      : gap
        ? first.name +
          ' averages ' +
          gap +
          '°C ' +
          (ascending ? 'cooler' : 'warmer') +
          ' than ' +
          second.name +
          ' in ' +
          months[month] +
          '.'
        : 'Their average temperatures are similar.'
    return result(
      detail +
        '\n\n' +
        order.map((p) => p.name + ' · ' + (cost ? compareCost(p, t) : range(p))).join('\n'),
      order,
      ['Compare them', 'Any other options?'],
    )
  }
  if (
    targets.length &&
    /tell me more|more about|highlights|what can (we|i) do|things to do|attractions|activities|what to see|what is there|what about the (second|first)/.test(
      q,
    )
  ) {
    return result(
      single.summary +
        '\n\n' +
        single.stops
          .slice(0, 4)
          .map((s, i) => i + 1 + '. ' + s)
          .join('\n') +
        '\n\n' +
        single.caution,
      [single],
    )
  }
  if (
    targets.length &&
    weather &&
    !/below|minimum|under|prefer|want |need |somewhere|find|change|increase/.test(q) &&
    /how|what|there|like|forecast|weather|temperature|climate/.test(q)
  ) {
    return result(
      months[month] +
        ' in ' +
        single.name +
        ' usually ranges from ' +
        single.low +
        '°C to ' +
        single.high +
        '°C. ' +
        (single.low < 5
          ? 'Pack warm layers and check road conditions.'
          : single.high > 28
            ? 'Save longer walks for early morning.'
            : 'A light layer is useful in the evening.'),
      [single],
    )
  }
  if (targets.length && cost && /how much|what.*cost|cost of|prices?|cost there|expensive is/.test(q)) {
    return result(
      single.name +
        ' is about ' +
        compareCost(single, t) +
        '. ' +
        (t
          ? 'For ' +
            t.count +
            ' travelling, allow roughly ' +
            money(single.cost * t.count) +
            ' including return travel.'
          : 'Choose a trip to include return travel from your city.'),
      [single],
    )
  }
  if (
    t &&
    /^(who |what does |does |how does |show .*ratings|how much|why |plan |what if|what compromise|which option is easiest)/.test(
      q,
    )
  )
    return null
  if (
    t &&
    /\b(want|wants|avoid|prefer|hate|no|update|set|change|increase|decrease|need|more|less|love|without|skip|don.t|don’t)\b/.test(
      q,
    ) &&
    !more
  )
    return null
  if (!t && named.length)
    return result(
      describe(single) + '\n\n' + single.caution,
      [single],
      ['Things to do there', 'How much does it cost?'],
    )
  if (
    focus.length &&
    !named.length &&
    (!t || /where|which|best|recommend|suggest|show|find|any|places|options/.test(q)) &&
    !/conflict|compromise|who likes/.test(q)
  ) {
    const fit = (p) =>
      focus.reduce((sum, k) => sum + p.features[k], 0) * 20 +
      (t ? p.score * 0.25 : 0) -
      (/quiet|peaceful|calm/.test(q) ? p.crowds * 0.28 : 0)
    const picks = [...list].sort((a, b) => fit(b) - fit(a)).slice(0, 2)
    return result(
      picks
        .map(
          (p) =>
            p.name +
            ' · ' +
            compareCost(p, t) +
            '\n' +
            focus.map((k) => k + ' ' + p.features[k] + '/5').join(' · ') +
            '. Try ' +
            draws[p.id] +
            '.',
        )
        .join('\n\n'),
      picks,
      ['Which is cheaper?', 'Which is warmer?'],
    )
  }
  if (/^(hi|hello|hey|namaste)[ .!?]*$/.test(q))
    return {
      reply: t
        ? 'Hi! I can help with ' +
          t.name +
          '. Would you like to see why ' +
          list[0].name +
          ' leads or explore alternatives in India?'
        : 'Hello! Which part of a winter break do you look forward to most? I can compare Indian destinations by weather, activities or price.',
    }
  if (!t || (more && !named.length && previous.length)) {
    if (/^(hi|hello|hey|namaste)\b/.test(q))
      return {
        reply:
          'Hello! Which part of a winter break do you look forward to most? I can compare Indian destinations by weather, activities or price.',
      }
    const picks = list.filter((p) => !context.includes(p.id))
    if (cost) picks.sort((a, b) => price(a, t) - price(b, t))
    if (weather) picks.sort((a, b) => (/cool|cold/.test(q) ? 1 : -1) * (a.mean - b.mean))
    if (
      !more &&
      !cost &&
      !weather &&
      !/recommend|suggest|where|trip|travel|vacation|holiday|visit/.test(q)
    )
      return {
        reply:
          'What kind of place would you like? Try a destination such as Bali, or describe a trip like “quiet hills with good food”. I’ll look for a match in India.',
      }
    return result(picks.slice(0, 2).map(describe).join('\n\n'), picks.slice(0, 2), [
      'Which is cheaper?',
      'Compare them',
    ])
  }
  return null
}
