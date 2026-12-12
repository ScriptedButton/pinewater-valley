// One place at the bridge for each of the eight residents.
const seasons = ['Spring', 'Summer', 'Autumn', 'Winter']
const flowerNames = ['Peachbells', 'Honey daisies', 'Copper asters', 'Snow stars']
const petNames = ['Pip', 'Biscuit', 'Moss', 'Juniper', 'Pickle', 'Roo']
const celebrations = ['Petal drift', 'Firefly tide', 'Cider moon', 'Snow lanterns']
const neighbors = [
  {
    born: 6,
    favorite: 'pumpkin',
    present: { seed: 9 },
    token: 'A hollow reed',
    perk: 'Moonkiss reaches two extra plants.',
    hint: 'I miss the smell of pumpkin roasting in the embers.',
    loved: 'I’ll carve a little door for the mice before I roast it.',
    rain: 'The pond choir has a full house today.',
    night: 'Some spells only work when nobody is watching.',
    title: 'The missing breath',
    scene:
      'Mira cups a reed between her palms. A thin whistle comes out, then a cough. Across the pond a bullfrog answers.',
    ask: 'That was your granddad’s part. Do we save him a space?',
    paths: [
      [
        'Leave a beat of silence',
        'Mira lowers the reed. In the pause you can hear the water pulling at the roots. She takes your hand for one bar.',
        'We left a rest in every verse. On the third time round I could hear the mill ticking in the gap. I hadn’t heard it in years.',
        'Shh. Here comes my favorite rest.',
      ],
      [
        'Whistle it together',
        'Your notes land a little apart. The frog slides up to meet you. All three of you start again.',
        'The frogs have learned your wobbly note. I’ve tried to teach them the proper one. They insist on yours.',
        'I know it’s you at the gate. The frogs start tuning.',
      ],
    ],
  },
  {
    born: 11,
    favorite: 'tomato',
    present: { coin: 36 },
    token: 'A paper ticket',
    perk: 'Playful potion pitches gain 12 percentage points.',
    hint: 'The best reviews come flying at the stage. Ripe, red, delicious.',
    loved: 'A tomato! I shall eat my worst critic for lunch.',
    rain: 'Wet socks. Excellent preparation for a tragic ending.',
    night: 'Between you and me, I’m a bit afraid of an empty stage.',
    title: 'Three sold seats',
    scene:
      'Otis has laid out three stools facing a bedsheet. Three hens are pecking at the price of admission.',
    ask: 'My first audience in weeks. What if I’ve forgotten how to make them laugh?',
    paths: [
      [
        'Let the hens take the lead',
        'You sprinkle grain on his sleeve. A hen marches up to his shoulder, takes his hat and bows. Otis laughs so hard he has to sit down.',
        'First proper run in ages. The one with the little red feet is a terrible scene thief. We’re going on tour. As far as the mill.',
        'Matinee at two. Bring your own grain.',
      ],
      [
        'Sit in the front row',
        'You clap once. He dusts off a very old joke about a turnip. Halfway through he forgets the ending, so you make one up.',
        'I found the old script in my coat. Your ending is better. Two tickets for you whenever the road brings you past my stage.',
        'Have you written the second act yet?',
      ],
    ],
  },
  {
    born: 2,
    favorite: 'wheat',
    present: { heart: 4 },
    token: 'A floury recipe',
    perk: 'Every dish makes an extra trail meal.',
    hint: 'Good bread starts with a handful of golden wheat.',
    loved: 'Look at those fat kernels. Help me grind them sometime?',
    rain: 'My windows are fogged over. I drew a loaf on every one.',
    night: 'I’m up before the rooster. He complains about the noise.',
    title: 'The heel of the loaf',
    scene:
      'Bea sets the end of a loaf on a blue saucer. There’s a pale round mark on the counter where the saucer goes.',
    ask: 'Your granddad came by every morning for that bit. I keep cutting it for him. What shall we do with it?',
    paths: [
      [
        'Pull up a second chair',
        'The heel is too small to share. Bea takes a warm loaf and cuts it the long way. Two heels. You eat them both over the sink.',
        'Otis came looking for crumbs. I made that funny cut again. By the time the kettle boiled he’d pulled up a chair. Will you come for breakfast again?',
        'Two heels today. I hope you’re hungry.',
      ],
      [
        'Take it down to the river',
        'You tuck the heel into your pocket. At the bridge you break it over the water and watch the little silver fish rise.',
        'The saucer is by the door now. I put the heel on it for my walk. I never knew the morning mist on that bend was pink.',
        'The fish know the sound of my boots.',
      ],
    ],
  },
  {
    born: 26,
    favorite: 'core',
    present: { ore: 3 },
    token: 'A sliver of lamp glass',
    perk: 'Mana returns twice as fast after sunset.',
    hint: 'If you find a crystal core, hold it up to a flame.',
    loved: 'A whole core. I can light the back lane with this.',
    rain: 'Drops on the glass make a hundred tiny moons.',
    night: 'Count the lamps on your way home. I always do.',
    title: 'One dark window',
    scene: 'Wren’s last lantern is unlit. Through the glass you see a nest wedged neatly between the hinges.',
    ask: 'They’ll need the dark to sleep. How will the last bus find the turn?',
    paths: [
      [
        'Hang the light down low',
        'You tie the lamp to a stump. A small pair of eyes blinks, then shuts again.',
        'The driver slowed down for our light. A family of hedgehogs crossed while he waited. We’ve agreed to keep it low.',
        'Watch your toes. We have tiny neighbors.',
      ],
      [
        'Mark the turn with glass',
        'You thread scraps from Wren’s pockets onto a wire. In the bus lights the whole bend shines.',
        'The wind got into our glass last night. It sounds like a dozen spoons stirring tea. The chicks slept through it.',
        'You can hear that bend with your eyes shut.',
      ],
    ],
  },
  {
    born: 18,
    favorite: 'ore',
    present: { wood: 12 },
    token: 'A little copper bell',
    perk: 'Bus rides between discovered towns are free.',
    hint: 'Ore with a bit of green in it makes a lovely bell.',
    loved: 'Heavy little thing. Give me a day with a hammer.',
    rain: 'The bus roof leaks right over my seat.',
    night: 'The last bus is my favorite. Nobody minds a detour.',
    title: 'The long way round',
    scene: 'Gus unrolls an old route map on the hood. One stop is a small ink drawing of a pear tree.',
    ask: 'Nobody lives there anymore. Think I ought to take it off the schedule?',
    paths: [
      [
        'Keep a stop for the pears',
        'You pencil in a ten-minute break. Gus draws a small pie beside it.',
        'There were six baskets under the tree. Six! I took one to Bea and she paid me in pastry. You get the window seat.',
        'The pear stop’s popular again.',
      ],
      [
        'Move it to the old footpath',
        'You walk the bend together. Where the path meets the road, Gus sinks a little sign into the grass.',
        'Two walkers got on at our new stop. They were very polite about the grease on the seat. I’ll put a blanket there tomorrow.',
        'Two more passengers today. And a dog.',
      ],
    ],
  },
  {
    born: 22,
    favorite: 'seed',
    present: { seed: 12 },
    token: 'A folded seed sleeve',
    perk: 'Harvests are more likely to return a seed.',
    hint: 'I keep a seed in every pocket. Just in case.',
    loved: 'A seed! Hold out your hand and I’ll show you which end wakes up first.',
    rain: 'Today the soil smells like a brand-new book.',
    night: 'My moonflowers are just about to open.',
    title: 'An envelope marked maybe',
    scene:
      'Ivy has one seed left from a packet in your granddad’s handwriting. The label has faded to a single word.',
    ask: 'It’s been in my desk for nine years. What if it never comes up?',
    paths: [
      [
        'Plant it in her best pot',
        'You press the seed down. Ivy brings the pot to the window and turns it a millimeter toward the sun.',
        'No sprout yet. I pulled my chair over to the window and waited a good while. I’d forgotten how nice it is to just sit there.',
        'I still have that sunny chair if you need it.',
      ],
      [
        'Give it a place in the meadow',
        'Ivy opens her fingers into the wind. Neither of you sees where it lands.',
        'I went back to see if I could find it. I can’t. Now every new shoot in the meadow might be ours.',
        'Any news from our meadow?',
      ],
    ],
  },
  {
    born: 15,
    favorite: 'fish',
    present: { fish: 3 },
    token: 'A bright river float',
    perk: 'Your fishing window is wider.',
    hint: 'One good fish makes a whole pot of chowder.',
    loved: 'Look how silver it is. Dinner’s on me.',
    rain: 'The river keeps trying to climb out of its bed.',
    night: 'Try listening for the splash before you cast.',
    title: 'A boat for one',
    scene: 'Koa turns a toy boat over in his hands. On the bottom is a crooked carving of the farm.',
    ask: 'We used to race these from the bridge. I found his by the reeds. Ready for another run?',
    paths: [
      [
        'Race a folded leaf',
        'Your leaf leads until the first ripple. Koa cheers for it anyway, running along the bank with his boots untied.',
        'I made a whole fleet of leaves. The little one won. I told myself I’d go home after one more race, and then it got dark.',
        'You owe me a rematch.',
      ],
      [
        'Give the boat a passenger',
        'Koa curls a dock leaf into a little green sailor. You stand shoulder to shoulder until the boat rounds the bend.',
        'A child found our boat downriver and brought it back today. The sailor had a tiny hat.',
        'I’ve been practicing making hats.',
      ],
    ],
  },
  {
    born: 31,
    favorite: 'carrot',
    present: { coin: 70 },
    token: 'A piece of fiddle rosin',
    perk: 'Riverlights gives twice the stardust.',
    hint: 'Carrots make a satisfying crunch between rehearsals.',
    loved: 'One for the road! I’ll try to chew in time.',
    rain: 'The patter on the roof keeps speeding up.',
    night: 'The high strings sound sweeter after dark.',
    title: 'Between stations',
    scene:
      'A small radio sits open at Lena’s feet. A few notes of a waltz drift out of the static, then vanish.',
    ask: 'I’ve been trying to finish that tune for years. What do you hear?',
    paths: [
      [
        'Tap a rhythm on the case',
        'The speaker rattles in time. Lena draws the bow so softly the strings barely move.',
        'I played our waltz at the station. The man with the mop kept tapping the handle against the wall. He knew your part.',
        'Have you heard the station percussionist?',
      ],
      [
        'Hum a harmony underneath',
        'The melody slips out of reach. You hold one low note. The fiddle comes back to find you.',
        'I put the radio away last night. It turns out I can remember the whole thing if I start with your note.',
        'There’s your note again, just under the wind.',
      ],
    ],
  },
]
const yearDay = (d = day()) => ((d - 1) % 32) + 1
const dateInSeason = (d = day()) => ((d - 1) % 8) + 1
const localHour = () => (S.clock % 1440) / 60
const birthday = (i, d = day()) => neighbors[i].born === yearDay(d)
const festivalDay = (d = day()) => (d - 1) % 4 === 0
const riverNight = () => festivalDay() && localHour() >= 19
const oldBridge = { x: 206, y: 0 }
const byBridge = () => !currentCar() && !insideBuilding() && dist(p, oldBridge) < 88
const petName = () => petNames[almanac().name]
function almanac() {
  return (S.almanac ||= {
    name: 0,
    petDay: 0,
    pets: 0,
    flowers: [0, 0, 0, 0],
    pressed: [0, 0, 0, 0],
    welcomed: false,
    played: 0,
    festivals: [0, 0, 0, 0],
    people: neighbors.map(() => ({
      met: 0,
      gift: 0,
      loved: false,
      choice: -1,
      when: 0,
      read: false,
      keepsake: false,
    })),
  })
}
const memory = (i) => almanac().people[i]
const keepsake = (i) => !!S.almanac?.people[i]?.keepsake
function validAlmanac(a) {
  if (a === undefined) return true
  const num = (n) => Number.isSafeInteger(n) && n >= 0,
    bool = (b) => typeof b === 'boolean'
  const four = (l) => Array.isArray(l) && l.length === 4 && l.every(num)
  return (
    !!a &&
    num(a.name) &&
    a.name < petNames.length &&
    num(a.petDay) &&
    num(a.pets) &&
    num(a.played) &&
    bool(a.welcomed) &&
    [a.flowers, a.pressed, a.festivals].every(four) &&
    Array.isArray(a.people) &&
    a.people.length === 8 &&
    a.people.every(
      (s) =>
        s &&
        num(s.met) &&
        num(s.gift) &&
        bool(s.loved) &&
        [-1, 0, 1].includes(s.choice) &&
        num(s.when) &&
        bool(s.read) &&
        bool(s.keepsake) &&
        (!s.keepsake || s.read) &&
        (s.choice !== -1 || (!s.when && !s.read)),
    )
  )
}
// Older saves tracked a stall instead of the traveler. Keep the strongest friendship.
function moveFriendships() {
  if (!S.magic) return
  let ledger = S.magic.friends
  for (let [key, f] of Object.entries(ledger)) {
    let match = key.match(/^(-?\d+),(-?\d+)trader$/)
    if (!match) continue
    let a = region(+match[1], +match[2])
    let v = POIs(a.i, a.j).find((o) => o.k === 'trader' && o.id === key)?.v
    if (v == null) continue
    let name = 'neighbor' + v
    if (!ledger[name] || ledger[name].trust < f.trust) ledger[name] = { ...f }
  }
}
function hasLetter(i) {
  let s = memory(i)
  return s.choice >= 0 && s.when < day()
}
function unreadLetters() {
  return Number(!almanac().welcomed) + neighbors.filter((_, i) => hasLetter(i) && !memory(i).read).length
}
function meetNeighbor(o) {
  let s = memory(o.v)
  if (!s.met) s.met = day()
  return friend(o)
}
function readyForStory(o) {
  return effectOf(o) < 0 && friend(o).trust >= 2 && memory(o.v).choice < 0
}
function chooseMemory(o, index) {
  if (!available(o) || !readyForStory(o) || ![0, 1].includes(index)) return false
  let s = memory(o.v)
  s.choice = index
  s.when = day()
  meetNeighbor(o).trust++
  inc('moments', 1, 12)
  return true
}
function claimLetter(i) {
  let s = memory(i)
  if (!hasLetter(i) || s.read) return false
  s.read = true
  add(neighbors[i].present)
  return true
}
function passOn(o) {
  const s = memory(o.v)
  if (!available(o) || effectOf(o) >= 0 || s.keepsake || !s.read || friend(o).trust < 6) return false
  s.keepsake = true
  inc('keepsakes', 1, 24)
  return true
}
const giftItems = [
  'wheat',
  'tomato',
  'pumpkin',
  'carrot',
  'fish',
  'egg',
  'seed',
  'wood',
  'ore',
  'core',
  'heart',
]
function giftCount(i) {
  return i < giftItems.length ? inv[giftItems[i]] : almanac().flowers[i - giftItems.length]
}
function makeGift(o, i) {
  let n = neighbors[o.v],
    s = memory(o.v),
    f = friend(o)
  if (
    !available(o) ||
    effectOf(o) >= 0 ||
    s.gift === day() ||
    !Number.isInteger(i) ||
    i < 0 ||
    !(giftCount(i) > 0)
  )
    return false
  let k = giftItems[i],
    favorite = k === n.favorite
  if (k) inv[k]--
  else almanac().flowers[i - giftItems.length]--
  let amount = (favorite ? 2 : 1) * (birthday(o.v) ? 2 : 1)
  f.trust += amount
  s.gift = day()
  s.loved ||= favorite
  meetNeighbor(o)
  inc('gifts', 1, 4)
  return { amount, favorite, flower: !k }
}
function petDog() {
  let a = almanac(),
    s = season()
  if (currentCar() || insideBuilding() || dist(dog, p) > 62) return false
  let first = a.petDay !== day()
  if (first) {
    a.pets++
    a.petDay = day()
    a.flowers[s]++
    a.pressed[s]++
  }
  closeMenu()
  dog.happyUntil = elapsed + 3
  if (!classic) {
    heading = atan2(dog.y - p.y, dog.x - p.x)
    pitch = atan2(-11, max(10, dist(p, dog)))
  }
  label(dog.x, dog.y - 22, '♥', '#ff99b3')
  burst(dog.x, dog.y, '#ff99b3', 5)
  say(
    petName() +
      (first
        ? ' brought you ' + flowerNames[s] + '!'
        : a.pets < 3
          ? ' leans into your hand.'
          : ' bounds up for a belly rub.'),
  )
  sound('pluck')
  save()
  return true
}
const skyComments = [
  [
    'The frogs are a week early. Nobody told the conductor.',
    'I charged a lantern with fireflies. They all took the evening off.',
    'I read fortunes in fallen leaves. Yours says you need a rake.',
    'The pond’s gone quiet. I sing the low part till they wake.',
  ],
  [
    'A petal landed on my tongue in the middle of a speech. I swallowed it and carried on.',
    'Gus lent me a fan for the stage. It blew the whole set over.',
    'You should hear the applause when I walk through those leaves.',
    'My audience keeps their mittens on. I have to watch for smiles.',
  ],
  [
    'Peach petals on a hot loaf smell like honey.',
    'I’m letting the dough rise on the windowsill. Keep an eye out for hens.',
    'I owe Gus a pie. Don’t tell him I’ve already eaten half.',
    'Come stand near my oven a while. Your hands must be freezing.',
  ],
  [
    'I found a nest of blue eggs in my spare hat.',
    'The fireflies do half my rounds for me.',
    'I can tell whose chimney is lit by the smell of the smoke.',
    'The snow glows so bright I can put the lamps out early.',
  ],
  [
    'I pulled a whole daisy out of the radiator. Roots and all.',
    'On hot days I put my lunch on the hood. By noon the cheese melts.',
    'Hear that thump? A pear in the glove box.',
    'I keep a kettle going for folks waiting on the bus.',
  ],
  [
    'The first green shoots always catch me by surprise.',
    'A sunflower turned its back on me today. Fair enough.',
    'I keep finding burrs in my socks. Someone’s trying to travel.',
    'Most of the meadow is awake under there. Just taking its time.',
  ],
  [
    'Every spring I lose one boot to that mud.',
    'I can tell which kids went swimming by the towels on the bridge.',
    'Leaves on the water tell you where the current turns.',
    'You can hear the river through the ice if you put an ear to the bank.',
  ],
  [
    'Hear the swallows? They’ve added a verse.',
    'I can play in time with the crickets if it’s cool enough.',
    'Someone’s tapping cider barrels in three-four time.',
    'Every breath hangs in the air like a little note.',
  ],
]
const potionMemories = [
  'Sometimes I still feel like catching a fly.',
  'I can laugh about it now. Pass the bucket.',
  'I keep reaching for the high shelves out of habit.',
  'I was a very popular reading lamp.',
  'Ever seen a chicken the size of a house? I have.',
  'I miss my little carrot nose.',
]
function smallTalk(o) {
  let i = o.v,
    n = neighbors[i],
    f = friend(o),
    s = memory(i)
  if (effectOf(o) >= 0) return brews[effectOf(o)][6]
  let lines = []
  if (birthday(i))
    lines.push(
      s.gift === day()
        ? 'I’ll remember this birthday. I’m glad you came.'
        : 'It’s my birthday. I was hoping I’d see you.',
    )
  if (riverNight())
    lines.push(
      [
        'The frogs know the bass line.',
        'Can you see my lantern? It’s the very dramatic one.',
        'I smuggled rolls into both pockets.',
      ][i] || 'I could hear that tune from the next bend.',
    )
  if (s.choice !== -1 && s.when < day()) lines.push(n.paths[s.choice][3])
  if (i === 1 && memory(2).choice === 0 && memory(2).when === day() - 1)
    lines.push('Bea cut a loaf lengthwise for me today. That was your idea, wasn’t it?')
  if (i === 2 && memory(1).choice === 0 && memory(1).when < day())
    lines.push('All three hens are out again. Otis must have a show on.')
  if (i === 2 && almanac().petDay === day())
    lines.push('Please tell ' + petName() + ' the little biscuit by the door is for tomorrow.')
  if (i === 7 && stat('relay'))
    lines.push('I heard your tower last night. A little sharp, but I can tune to it.')
  if (i === 0 && stat('skies')) lines.push('Your first constellation is still there when I close my eyes.')
  if (raining()) lines.push(n.rain)
  if (localHour() >= 19 || localHour() < 6) lines.push(n.night)
  if (f.sales && f.effect >= 0) lines.push(potionMemories[f.effect])
  // Rotate small talk on return visits. Keep a new memory or celebration first.
  let personal = lines.length
  if (!s.loved) lines.push(n.hint)
  lines.push(villagers[i][6], skyComments[i][season()], villagers[i][7], tastes[villagers[i][3]])
  let special =
    birthday(i) ||
    riverNight() ||
    (s.when === day() - 1 && s.choice >= 0) ||
    (i === 1 && memory(2).choice === 0 && memory(2).when === day() - 1)
  let offset = special || s.met === day() || !s.met ? 0 : (day() - s.met + i) % lines.length
  if (!special && personal && day() % 2 === 0) offset = day() % personal
  return lines[(offset + (f.talk === day() ? f.lines : 0)) % lines.length]
}
moveFriendships()
const farmStops = [
  [
    [-20, -65, 'Collecting dew'],
    [134, -22, 'Checking the reeds'],
    [55, 85, 'Listening by the fire'],
    [-48, -24, 'On the porch'],
  ],
  [
    [64, 28, 'Rehearsing'],
    [132, 29, 'Playing to the river'],
    [87, 39, 'Telling stories'],
    [86, 91, 'Mending costumes'],
  ],
  [
    [-28, 94, 'Feeding the hens'],
    [66, -108, 'At the mill'],
    [52, 56, 'Sharing supper'],
    [-91, -22, 'Cooling bread'],
  ],
]
const townStops = [
  [
    [-63, -20, 'At market'],
    [44, 38, 'Drawing water'],
    [82, 71, 'By the fire'],
    [-107, -20, 'At the shop'],
  ],
  [
    [89, 37, 'Passing through'],
    [-52, 73, 'At the workbench'],
    [132, 39, 'By the river'],
    [77, -30, 'At the garage'],
  ],
]
function schedule(o, origin) {
  let a = region(origin.x, origin.y),
    home = !a.i && !a.j
  let h = localHour(),
    part = h < 6 ? 3 : h < 12 ? 0 : h < 17 ? 1 : h < 22 ? 2 : 3
  let [x, y, name] = (home ? farmStops[o.v] : townStops[origin.x < a.x ? 0 : 1])[part]
  if (raining() && part < 3) {
    if (home)
      [x, y] = [
        [-45, -20],
        [78, -100],
        [-109, -22],
      ][o.v]
    else [x, y] = origin.x < a.x ? [-75, -23] : [74, -25]
    name = 'Sheltering from the weather'
  }
  if (home && riverNight()) {
    ;[x, y] = [
      [146, -14],
      [149, 15],
      [119, 11],
    ][o.v]
    name = 'At Riverlights'
  }
  return { x: x + a.x, y: y + a.y, name }
}
const visitorLots = new WeakMap()
function positionVisitor(o) {
  let spot = visitorLots.get(o)
  if (!spot) {
    spot = { x: o.x, y: o.y }
    visitorLots.set(o, spot)
  }
  let next = schedule(o, spot)
  if (spot.goal === next.name && spot.builds === S.built && spot.count === S.built.length) return
  if (spot.goal && (o === destination || effectOf(o) >= 0)) return
  let onFoot =
    spot.goal &&
    spot.builds === S.built &&
    spot.count === S.built.length &&
    dist(o, p) < 300 &&
    spot.day === day() &&
    S.time - (spot.time || 0) < 2
  Object.assign(spot, { goal: next.name, builds: S.built, count: S.built.length, day: day() })
  o.activity = next.name
  o.walk = []
  for (let r = 0; r <= 168; r += 14)
    for (let j = 0; j < (r ? 16 : 1); j++) {
      let x = next.x + round(r * cos((j * PI) / 8)),
        y = next.y + round(r * sin((j * PI) / 8))
      if (
        terrain(x, y).water ||
        objects.some((a) => a !== o && a.k !== 'drone' && near(a, x, y) < (isRoom(a) ? 14 : 12))
      )
        continue
      if (onFoot) {
        let legs = pathFrom(o, (a) => dist(a, { x, y }), 6)
        if (legs?.length) {
          o.walk = legs
          return
        }
      }
      o.x = x
      o.y = y
      return
    }
}
function stroll(o, dt) {
  let spot = visitorLots.get(o)
  if (spot) spot.time = S.time
  if (!o.walk.length || o === destination || effectOf(o) >= 0) return
  let goal = o.walk[0],
    d = dist(o, goal),
    step = min(1, (dt * 19) / max(0.01, d))
  let x = o.x + (goal.x - o.x) * step,
    y = o.y + (goal.y - o.y) * step
  if (blocked(x, y, 3)) {
    spot.count = -1
    return
  }
  o.x = x
  o.y = y
  if (step === 1) o.walk.shift()
}
const visitorBob = (o) => (o.walk?.length && effectOf(o) < 0 ? abs(sin(elapsed * 8)) * 1.1 : 0)
const fishingWindow = () => 0.106 + 0.02 * up('angler') + (keepsake(6) ? 0.03 : 0)
