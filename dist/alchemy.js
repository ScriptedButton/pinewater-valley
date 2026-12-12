// The item order is part of the save format.
const brews = [
  [
    'Pondstep',
    1,
    { wheat: 1, tomato: 1 },
    38,
    'Turn into a hopping frog.',
    'Ribbit!',
    'My knees have springs! Is that a fly on your sleeve?',
    '#92ec67',
  ],
  [
    'Queasy Peasy',
    1,
    { carrot: 1, tomato: 1 },
    34,
    'Turn green and throw up in short bursts.',
    'Urk… blech!',
    'Ugh. Please tell me the horizon stops spinning soon.',
    '#d5df49',
  ],
  [
    'Cloud cordial',
    2,
    { pumpkin: 1, wheat: 1 },
    54,
    'Float above the ground.',
    'I’m flying!',
    'I can see straight into the stork’s nest. Three eggs this year!',
    '#87eaff',
  ],
  [
    'Lantern wine',
    2,
    { carrot: 2, wheat: 1 },
    60,
    'Glow with a halo of fireflies.',
    'Look at me shine!',
    'There’s a light inside my coat. I’ve got moths in my pockets.',
    '#ffbc50',
  ],
  [
    'Thimble tea',
    3,
    { pumpkin: 1, carrot: 1, ore: 1 },
    90,
    'Shrink to the size of a teacup.',
    'Down here!',
    'Would you mind asking the chickens to keep their distance?',
    '#ff8fcc',
  ],
  [
    'Winterglass',
    4,
    { tomato: 2, fish: 1, ore: 1 },
    120,
    'Become a snowperson in a tiny blizzard.',
    'Brrr!',
    'I thought I hated winter. Turns out I just needed a carrot nose.',
    '#98b6ff',
  ],
]
// Name, occupation, coat, preferred sales pitch, first order, reason, other conversation.
const villagers = [
  [
    'Mira',
    'Hedge witch',
    '#9661db',
    1,
    0,
    'I promised the pond choir I’d sing bass tonight.',
    'The field hears a spell before you do. Pick a blessed tomato last so it can help its neighbors.',
    'Your grandfather used the stars as a seed catalog. Each line he drew bound two plants together.',
  ],
  [
    'Otis',
    'Fairground actor',
    '#e37341',
    2,
    1,
    'I play a seasick captain. The audience paid for realism.',
    'I once played a tree for six weeks. Best reviews of my life.',
    'The trick is to look the audience in the eye. Unless you’ve just drunk Queasy Peasy.',
  ],
  [
    'Bea',
    'Baker',
    '#dd6480',
    0,
    0,
    'My wedding cake needs a frog prince. I’m out of icing.',
    'Wheat and tomato in a cauldron. Who knew breakfast could hop?',
    'I pay the miller in rolls. Saves us both the bother of counting change.',
  ],
  [
    'Wren',
    'Lamplighter',
    '#29b1a1',
    1,
    3,
    'The lane goes dark between lamps. I need something bright.',
    'The cold blue stars are the oldest ones. At least, that’s what Mira says.',
    'Cloud cordial would save me the trouble of lugging a ladder.',
  ],
  [
    'Gus',
    'Mechanic',
    '#557ddf',
    0,
    4,
    'I dropped a washer inside the motor. My hand won’t fit.',
    'If you shrink near an engine, take the keys out first.',
    'My first truck still runs. My first broom never did.',
  ],
  [
    'Ivy',
    'Botanist',
    '#76bb55',
    1,
    2,
    'I want a look at the canopy before the swallows arrive.',
    'A wet field and a different neighbor improve a cutting’s odds.',
    'Three cuttings of one grade will grow into one of the next. I keep a spare of everything.',
  ],
  [
    'Koa',
    'River guide',
    '#da9e36',
    2,
    5,
    'The river race needs a mascot. I’m thinking snow in summer.',
    'The trout keep following me. They remember the frog incident.',
    'There’s a pool upstream so clear I get dizzy just looking down.',
  ],
  [
    'Lena',
    'Fiddler',
    '#c875be',
    2,
    2,
    'The high note in my encore needs a little lift.',
    'A frog in tune is a rare thing. A whole chorus is a miracle.',
    'The old towers used to hum in harmony. I’m still missing the last note.',
  ],
]
const pitches = [
  ['Offer a bargain', '“I’ll knock a little off the price. You’ll still get the whole bottle.”'],
  ['Explain the craft', '“I grew the ingredients myself. Let me show you the recipe.”'],
  ['Play up the fun', '“Imagine the look on everyone’s face when it kicks in!”'],
]
const tastes = [
  'I’m always looking for a good deal.',
  'I like knowing how things are made.',
  'Give me a good story to tell later.',
]
const asks = [
  'A dip in the pond sounds lovely.',
  'I’m rehearsing a particularly messy practical joke.',
  'I’ve always wondered what the rooftops look like.',
  'I want a little light for the walk home.',
  'There’s a tiny door under the stairs that I want to try.',
  'I’d like to feel snow on a warm day.',
]
const lessons = [
  ['The first spark', 'Cast a spell near your crops. Try Moonkiss on a ripe plot.', 'spells', 1, 5, 15],
  ['From field to flask', 'Brew two potions from your produce.', 'brewed', 2, 8, 30],
  ['A willing customer', 'Sell a potion to a villager. Find them under People.', 'potions', 1, 10, 40],
  ['A strain of your own', 'Upgrade your crops three times in the Crops tab.', 'cultivation', 3, 12, 55],
  ['The night orchard', 'Reach Stargazer and finish your first chart under Stars.', 'skies', 1, 25, 125],
  ['The six bottles', 'Sell every potion at least once.', 'varieties', 6, 50, 300],
]
function claimLesson() {
  let m = magic(),
    l = lessons[m.lesson]
  if (!l || stat(l[2]) < l[3]) return false
  m.lesson++
  inv.coin += l[5]
  study(12, l[4])
  sound('win')
  return true
}
function brew(i) {
  let b = brews[i],
    m = magic()
  if (!b || wizardRank() < b[1] || !can(b[2])) return false
  add(b[2], -1)
  m.stock[i]++
  inc('brewed', 1, 8)
  say(b[0] + ' bottled  ·  ' + m.stock[i] + ' in bag')
  study(12, 2)
  sound('water')
  return true
}
function friend(o) {
  return (magic().friends[o.id] ||= {
    trust: 0,
    asked: 0,
    attempts: 0,
    sales: 0,
    talk: 0,
    lines: 0,
    until: 0,
    effect: -1,
  })
}
function effectOf(o) {
  const f = S.magic?.friends[o.id]
  return f && f.until > S.time ? f.effect : -1
}
function order(o) {
  const v = villagers[o.v],
    f = friend(o)
  if (f.asked === day()) return -1
  // Keep today's request stable across rank-ups. Basic brews are always in demand at home.
  const pool = !round(o.x / GRID) && !round(o.y / GRID) && o.v !== 2 ? 2 : brews.length
  return (v[4] + day() - 1) % pool
}
function rate(o, i, style = -1) {
  let f = friend(o),
    fit = style === villagers[o.v][3]
  let chance = style === -1 ? 100 : min(100, (fit ? 88 : style === 0 ? 62 : 36) + f.trust * 4)
  let price = round(
    brews[i][3] *
      (1 + 0.15 * magic().kettle + 0.04 * min(10, f.trust)) *
      (style < 0 ? 1.5 : [0.82, 1, 1.25][style]),
  )
  return { chance, price }
}
function available(o) {
  return o?.k === 'trader' && objects.includes(o) && !currentCar() && !insideBuilding() && dist(o, p) <= 58
}
function speak(o) {
  let f = friend(o)
  if (f.talk !== day()) {
    f.trust++
    f.talk = day()
    study(4, 1)
    say('+1 friendship  ·  +1 stardust')
  }
  f.lines = (f.lines % 3) + 1
}
function sellPotion(o, i, style = -1) {
  if (!available(o) || effectOf(o) >= 0 || !magic().stock[i] || style < -1 || style > 2) return false
  let f = friend(o),
    requested = order(o) === i
  if (requested !== (style === -1)) return false
  if (!requested && f.declined === day()) return false
  let { chance, price } = rate(o, i, style)
  f.attempts++
  if (!requested && hash(o.x, o.y, day() + f.attempts * 31) * 100 >= chance) {
    f.declined = day()
    sound('bad')
    return false
  }
  magic().stock[i]--
  f.effect = i
  f.until = S.time + 35 + 5 * magic().kettle
  if (requested) f.asked = day()
  f.trust += requested ? 2 : 1
  f.sales++
  inv.coin += price
  inc('sales', price)
  inc('potions', 1, 18)
  if (!stat('bottle' + i)) inc('varieties')
  inc('bottle' + i)
  study(requested ? 22 : 17, requested ? 6 : 4)
  heading = atan2(o.y - p.y, o.x - p.x)
  pitch = clamp(atan2([7, 15, 25, 16, 7, 13][i] - 17, max(8, dist(p, o))), -1.2, 0.65)
  closeMenu()
  burst(o.x, o.y, brews[i][7], 18)
  sound('magic')
  say(villagers[o.v][0] + '  ·  “' + brews[i][5] + '”  +' + price + ' crowns')
  return true
}
// Earlier saves can have a house right on a new visitor's spot.
// Leave their identity at the original coordinates and find open ground nearby.
const visitorLots = new WeakMap()
function positionVisitor(o) {
  let spot = visitorLots.get(o)
  if (!spot) {
    spot = { x: o.x, y: o.y }
    visitorLots.set(o, spot)
  }
  if (spot.builds === S.built && spot.count === S.built.length) return
  spot.builds = S.built
  spot.count = S.built.length
  for (let r = 0; r <= 168; r += 14)
    for (let j = 0; j < (r ? 16 : 1); j++) {
      const x = spot.x + round(r * cos((j * PI) / 8)),
        y = spot.y + round(r * sin((j * PI) / 8))
      if (
        terrain(x, y).water ||
        objects.some(
          (a) =>
            a !== o && !['drone', 'pet', 'animal'].includes(a.k) && near(a, x, y) < (isRoom(a) ? 14 : 12),
        )
      )
        continue
      o.x = x
      o.y = y
      return
    }
}
function localPeople() {
  return objects.filter((o) => o.k === 'trader').sort((a, b) => dist(p, a) - dist(p, b))
}
function visitorLine(o) {
  let v = villagers[o.v],
    f = friend(o),
    e = effectOf(o),
    want = order(o)
  if (e >= 0) return brews[e][6]
  if (f.declined === day())
    return (
      'I’ll pass on the pitch today. ' +
      (want < 0 ? 'We can talk tomorrow.' : 'I’d still buy ' + brews[want][0] + ', though.')
    )
  if (f.talk === day() && f.lines) return [v[6], v[7], tastes[v[3]]][f.lines - 1]
  if (want < 0)
    return (
      'Still thinking about that ' +
      (brews[f.effect]?.[0] || 'drink') +
      '. Come back tomorrow for a fresh order, or surprise me.'
    )
  return (want === v[4] ? v[5] : asks[want]) + ' Do you have any ' + brews[want][0] + '?'
}
