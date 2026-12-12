// Farm life: the farm dog, livestock, the shipping bin and the farm goals.
// Animals graze on clear days and eat hay in rain and winter. Anything that
// was fed has produce waiting the next morning. Shipped goods pay overnight.
const livestock = {
  chicken: [
    'Chicken',
    'coop',
    100,
    'egg',
    'cluck',
    ['Penny', 'Nugget', 'Pip', 'Clementine', 'Dot', 'Henrietta', 'Marigold', 'Sunny'],
  ],
  cow: [
    'Cow',
    'barn',
    360,
    'milk',
    'moo',
    ['Daisy', 'Clover', 'Buttercup', 'Maple', 'Mocha', 'Bluebell', 'Patches'],
  ],
  sheep: [
    'Sheep',
    'barn',
    300,
    'wool',
    'baa',
    ['Cotton', 'Nimbus', 'Puff', 'Fleece', 'Pebble', 'Dumpling', 'Wisp'],
  ],
}
const capacity = 4,
  heartCount = (love) => floor(love / 100),
  heartText = (love) =>
    '<span class="hearts">' +
    '♥'.repeat(heartCount(love)) +
    '<i>' +
    '♥'.repeat(10 - heartCount(love)) +
    '</i></span>',
  validName = (s) => typeof s === 'string' && /^[A-Za-z][A-Za-z '-]{0,11}$/.test(s)
function newRanch() {
  // Preserve the dog's name, daily visit and pressed flowers in pre-ranch worlds.
  const existing = !!S.almanac,
    a = almanac()
  if (!existing) a.name = petNames.indexOf('Biscuit')
  S.stats.pet = max(stat('pet'), a.pets)
  return {
    day: day(),
    story: existing || S.quests > 0,
    pet: { name: petNames[a.name], love: min(1000, a.pets * 60), petted: a.petDay },
    animals: [],
    ship: {},
    last: 0,
    goal: 0,
    next: 1,
  }
}
function ranch() {
  if (!S.ranch) {
    S.ranch = newRanch()
    placeBin()
  }
  if (!S.almanac) {
    let a = almanac()
    a.name = max(0, petNames.indexOf(S.ranch.pet.name))
    a.pets = stat('pet')
    a.petDay = S.ranch.pet.petted
  }
  inv.milk ??= 0
  inv.wool ??= 0
  inv.hay ??= 0
  return S.ranch
}
function validRanch(r) {
  if (r === undefined) return true // worlds from before the ranch
  const nat = (n) => Number.isSafeInteger(n) && n >= 0
  const book = (x) => x && typeof x === 'object' && !Array.isArray(x)
  return (
    book(r) &&
    (r.story === undefined || typeof r.story === 'boolean') &&
    [r.day, r.goal, r.next, r.last].every(nat) &&
    book(r.pet) &&
    validName(r.pet.name) &&
    nat(r.pet.love) &&
    r.pet.love <= 1000 &&
    nat(r.pet.petted) &&
    book(r.ship) &&
    Object.entries(r.ship).every(([k, n]) => Object.hasOwn(values, k) && nat(n)) &&
    Array.isArray(r.animals) &&
    r.animals.length <= 200 &&
    r.animals.every(
      (a) =>
        book(a) &&
        a.k === 'animal' &&
        Object.hasOwn(livestock, a.kind) &&
        (validName(a.name) || a.name === livestock[a.kind][0] + ' ' + a.n) &&
        typeof a.home === 'string' &&
        typeof a.id === 'string' &&
        [a.n, a.love, a.petted].every(nat) &&
        a.love <= 1000 &&
        [0, 1].includes(a.ready) &&
        [a.x, a.y].every(Number.isFinite),
    )
  )
}

// A shipping bin waits by the field in new worlds and in worlds from before the ranch.
function placeBin() {
  if (S.built.some((o) => o.k === 'bin')) return
  const fixed = POIs(0, 0).filter((o) => sizes[o.k] && o.k !== 'tree')
  for (const [x, y] of [
    [148, -12],
    [30, -100],
    [-150, -14],
    [-170, -90],
  ]) {
    const o = { x, y, k: 'bin', id: id(x, y) + 'bin' }
    if (terrain(x, y).water || fixed.concat(S.built, S.cars).some((a) => crowds(a, o))) continue
    S.built.push(o)
    return
  }
}
function crowds(a, o) {
  let [u, v] = a.k === 'plot' ? [8, 5] : bounds(a),
    [w, h] = bounds(o)
  return blocksDoor(a, o) || (abs(a.x - o.x) < u + w + 4 && o.y - h < a.y + 6 && o.y > a.y - v - 6)
}

// Each animal keeps its moment-to-moment wandering outside the save.
const herd = new WeakMap()
function pose(o) {
  if (o.k === 'pet' || o.wild) return o
  let s = herd.get(o)
  if (!s)
    herd.set(
      o,
      (s = { a: hash(o.n, 3, 77) * TAU, happy: 0, wait: 1 + hash(o.n, 4, 77) * 3, route: [], step: 0 }),
    )
  return s
}
const homeOf = (a) => S.built.find((o) => o.id === a.home)
const residents = (o) => ranch().animals.filter((a) => a.home === o.id)
const roomFor = (kind) =>
  S.built.filter((o) => o.k === livestock[kind][1] && o.id && residents(o).length < capacity)
function grazing() {
  let h = (S.clock / 60) % 24
  return h >= 6.5 && h < 18.5 && !raining() && season() !== 3
}

// The yard hens next to the farmhouse belong to the valley, but they like a scratch too.
const yardHens = [
  [42, 51, 0],
  [56, 63, 2],
  [31, 72, 1],
].map(([x, y, n]) => ({
  k: 'animal',
  kind: 'chicken',
  wild: true,
  name: 'Yard hen',
  x,
  y,
  ox: x,
  oy: y,
  n,
  happy: 0,
}))

function tendPets(dt, car) {
  dogTick(dt, car)
  for (const a of ranch().animals) animalTick(a, dt)
  for (const h of yardHens) {
    let f = elapsed * 0.56 + h.n
    h.happy = max(0, h.happy - dt)
    if (h.happy > 0) continue
    h.x = h.ox + cos(f) * 7
    h.y = h.oy + sin(f) * 4
    h.a = f + PI * 0.5
    h.face = -sin(f) < 0 ? -1 : 1
    h.walking = true
  }
}
function dogTick(dt, car) {
  dog.happy = max(0, (dog.happy || 0) - dt)
  let d = dist(dog, p)
  if (car || d > 350) {
    dog.walking = false
    if (d > 350) {
      dog.x = p.x - 40
      dog.y = p.y + 18
    }
    return
  }
  // The dog follows you into your own homes and waits by the door everywhere else.
  const room = insideBuilding(),
    dogRoom = roomAt(dog.x, dog.y)
  const home = room && homeKinds.includes(room.k) ? room : undefined
  let goal = room && !home ? Pt(room.x - doorWidth(room) - 7, room.y + 9) : p
  // Cross the threshold even if the player stops within following distance.
  if (dogRoom !== home) {
    const door = dogRoom || home
    goal = Pt(door.x, door.y + (dogRoom ? 8 : -8))
  }
  const stop = goal === p ? 24 : 3,
    g = dist(dog, goal)
  if (dog.happy > 0) {
    dog.walking = false
    dog.a = atan2(p.y - dog.y, p.x - dog.x)
    return
  }
  if (g > stop + (goal === p ? 10 : 0) || (dog.walking && g > stop)) {
    let a = atan2(goal.y - dog.y, goal.x - dog.x),
      speed = g > 90 ? 110 : 76,
      x0 = dog.x,
      y0 = dog.y
    tryMove(dog, cos(a) * dt * speed, sin(a) * dt * speed, 3)
    dog.walking = true
    dog.idle = 0
    dog.a = atan2(dog.y - y0, dog.x - x0) || a
    if (abs(cos(a)) > 0.2) dog.face = cos(a) < 0 ? -1 : 1
    dog.stuck = hypot(dog.x - x0, dog.y - y0) < dt * speed * 0.3 ? (dog.stuck || 0) + dt : 0
    if (dog.stuck > 1.1) warpDog(goal)
  } else {
    dog.walking = false
    dog.idle = (dog.idle || 0) + dt
    let a = atan2(p.y - dog.y, p.x - dog.x),
      turn = atan2(sin(a - (dog.a || 0)), cos(a - (dog.a || 0)))
    dog.a = (dog.a || 0) + turn * min(1, dt * 3)
  }
}
function warpDog(goal = p) {
  let room = roomAt(goal.x, goal.y)
  for (let r = 14; r <= 46; r += 8)
    for (let i = 0; i < 12; i++) {
      let x = goal.x - cos(heading + (i * PI) / 6) * r,
        y = goal.y - sin(heading + (i * PI) / 6) * r
      if (!blocked(x, y, 4) && roomAt(x, y) === room) {
        dog.x = x
        dog.y = y
        dog.stuck = 0
        return
      }
    }
  dog.x = goal.x
  dog.y = goal.y
  dog.stuck = 0
}
function animalTick(a, dt) {
  let s = pose(a),
    home = homeOf(a),
    inside = home && !grazing()
  s.happy = max(0, s.happy - dt)
  s.walking = false
  if (s.happy > 0) {
    s.a = atan2(p.y - a.y, p.x - a.x)
    return
  }
  if (home && s.inside !== inside) {
    // Walk through the front door rather than through the walls.
    s.inside = inside
    let porch = Pt(home.x, home.y + 10),
      hall = Pt(home.x, home.y - 5)
    s.route = inside ? [porch, hall] : [hall, porch]
    s.goal = null
    if (inside ? inRoom(home, a.x, a.y) : !roomAt(a.x, a.y)) s.route = []
  }
  let target = s.route[0] || s.goal
  if (!target) {
    s.wait -= dt
    if (s.wait > 0) return
    s.step++
    let u = hash(a.n, s.step, 901),
      v = hash(a.n, s.step, 902),
      spot
    if (!home) spot = Pt(-24 + (u - 0.5) * 80, 40 + v * 50)
    else if (inside) {
      let [w, h] = bounds(home)
      spot = Pt(home.x + (u * 2 - 1) * (w - 7), home.y - 6 - v * (h - 12))
      if (roomCollision(home, spot.x, spot.y, 3, false)) spot = null
    } else spot = Pt(home.x + (u * 2 - 1) * 46, home.y + 16 + v * 42)
    if (spot && !inside && (blocked(spot.x, spot.y, 3) || roomAt(spot.x, spot.y))) spot = null
    s.goal = spot
    s.wait = spot ? 0 : 0.6
    return
  }
  let d = dist(a, target)
  if (d < 2) {
    if (s.route.length) s.route.shift()
    else {
      s.goal = null
      s.wait = 2 + hash(a.n, s.step, 903) * 5
    }
    s.stuck = 0
    return
  }
  let speed = a.kind === 'chicken' ? 17 : 12,
    angle = atan2(target.y - a.y, target.x - a.x),
    x0 = a.x,
    y0 = a.y
  tryMove(a, cos(angle) * min(d, dt * speed), sin(angle) * min(d, dt * speed), 2)
  s.walking = true
  s.a = angle
  s.face = cos(angle) < 0 ? -1 : 1
  s.stuck = hypot(a.x - x0, a.y - y0) < dt * speed * 0.25 ? (s.stuck || 0) + dt : 0
  if (s.stuck > 1.5) {
    a.x = target.x
    a.y = target.y
    s.stuck = 0
  }
}

function canPetDog() {
  let room = insideBuilding()
  return (
    !currentCar() &&
    (!room || homeKinds.includes(room.k)) &&
    roomAt(dog.x, dog.y) === room &&
    dist(dog, p) <= 62
  )
}
function petDog() {
  if (!canPetDog()) return false
  let pet = ranch().pet,
    a = almanac()
  if (mode) closeMenu()
  if (!classic) {
    heading = atan2(dog.y - p.y, dog.x - p.x)
    pitch = atan2(-11, max(10, dist(p, dog)))
  }
  dog.happy = 1.7
  dog.idle = 0
  dog.a = atan2(p.y - dog.y, p.x - dog.x)
  dog.face = p.x < dog.x ? -1 : 1
  burst(dog.x, dog.y - 12, '#ff7c9e', 10)
  label(dog.x, dog.y - 24, '♥', '#ff7c9e')
  sound('bark')
  if (pet.petted !== day()) {
    pet.petted = day()
    a.pets++
    a.petDay = day()
    a.flowers[season()]++
    a.pressed[season()]++
    let before = heartCount(pet.love)
    pet.love = min(1000, pet.love + 60)
    inc('pet', 1, 6)
    say(
      pet.name +
        ' brought you ' +
        flowerNames[season()] +
        '!' +
        (heartCount(pet.love) > before ? '  ·  ♥ ' + heartCount(pet.love) : ''),
    )
  } else say(pet.name + ' wags happily')
  save()
  return true
}
function collect(a) {
  if (!a.ready) return 0
  let k = livestock[a.kind][3],
    n = a.love >= 700 ? 2 : 1
  inv[k] += n
  a.ready = 0
  a.love = min(1000, a.love + 5)
  inc('produce', n, 6)
  return n
}
function tendAnimal(a) {
  let s = pose(a)
  s.happy = 1.4
  s.a = atan2(p.y - a.y, p.x - a.x)
  burst(a.x, a.y - 8, '#ff7c9e', 7)
  if (a.wild) {
    sound('cluck')
    say('The yard hen clucks and fluffs her feathers')
    return
  }
  let [kind, , , product, voice] = livestock[a.kind],
    notes = [],
    n = collect(a)
  if (n) {
    notes.push('+' + n + ' ' + (n > 1 ? 'large ' : '') + goods[product].toLowerCase())
    label(a.x, a.y - 22, '+' + n + ' ' + goods[product], gold)
  }
  if (a.petted !== day()) {
    a.petted = day()
    a.love = min(1000, a.love + 40)
    inc('petting', 1, 4)
    notes.push('♥ ' + heartCount(a.love))
    label(a.x, a.y - 14, '♥', '#ff7c9e')
  }
  sound(voice)
  say(a.name + ' the ' + kind.toLowerCase() + '  ·  ' + (notes.join('  ·  ') || 'Happy to see you again'))
}
// Henhouse nests also hold the eggs your own hens have laid.
function collectCoop(o) {
  return residents(o).reduce((n, a) => n + (a.kind === 'chicken' ? collect(a) : 0), 0)
}

let morningNote = ''
function ranchDay() {
  let r = ranch(),
    notes = []
  if (r.day >= day()) return
  r.day = max(r.day, day() - 3)
  while (r.day < day()) notes.push(...ranchMorning(r, ++r.day))
  morningNote = notes.join('  ·  ')
  if (morningNote) say(morningNote)
}
function ranchMorning(r, d) {
  let notes = [],
    yesterday = d - 1,
    grass = !rainingOn(yesterday) && seasonOn(yesterday) !== 3,
    hay = 0,
    hungry = 0
  let pay = Object.entries(r.ship).reduce((sum, [k, n]) => sum + values[k] * n, 0)
  r.last = pay
  r.ship = {}
  if (pay) {
    inv.coin += pay
    inc('sales', pay)
    inc('shipped', pay, ceil(pay / 12))
    notes.push('Shipping bin paid ' + pay + ' crowns')
  }
  let silos = S.built.filter((o) => o.k === 'silo').length
  if (silos && seasonOn(d) !== 3) inv.hay += 4 * silos
  for (let a of r.animals) {
    let fed = grass && !!homeOf(a)
    if (!fed && inv.hay > 0) {
      inv.hay--
      hay++
      fed = true
    }
    if (a.petted !== yesterday) a.love = max(0, a.love - 10)
    if (!fed) {
      a.love = max(0, a.love - 20)
      hungry++
    }
    a.ready = a.ready || fed ? 1 : 0
  }
  if (hay) notes.push(hay + ' hay eaten')
  if (hungry) notes.push(hungry + ' animals went hungry')
  let pet = r.pet
  if (pet.petted !== yesterday) pet.love = max(0, pet.love - 5)
  if (pet.love >= 500 && hash(d, 5, 404) < 0.4) {
    let gift = pick(rng(d * 7 + S.seed), ['seed', 'heart', 'ore', 'wood', 'fish']),
      n = gift === 'seed' ? 3 : gift === 'wood' ? 5 : 1
    inv[gift] += n
    notes.push(pet.name + ' dug up ' + n + ' ' + goods[gift].toLowerCase())
  }
  return notes
}

function buyAnimal(kind) {
  let [name, building, cost, , voice, names] = livestock[kind],
    home = roomFor(kind)[0],
    house = plans[building][0].toLowerCase()
  if (!home) {
    say(S.built.some((o) => o.k === building) ? 'Every ' + house + ' is full' : 'Build a ' + house + ' first')
    sound('bad')
    return false
  }
  if (ranch().animals.length >= 200) {
    say('The farm is full')
    return false
  }
  if (!spend({ coin: cost })) return false
  let r = ranch(),
    used = new Set([petName(), ...r.animals.map((a) => a.name)]),
    a = {
      k: 'animal',
      id: 'a' + r.next,
      n: r.next,
      kind,
      name: names.find((n) => !used.has(n)) || name + ' ' + r.next,
      home: home.id,
      x: home.x,
      y: home.y + 12,
      love: 0,
      petted: 0,
      ready: 0,
    }
  r.next++
  r.animals.push(a)
  inc('animals', 1, 20)
  sound(voice)
  say(a.name + ' the ' + name.toLowerCase() + ' moved into your ' + house)
  loadScene()
  return true
}
function sellAnimal(i) {
  let r = ranch(),
    a = r.animals[i]
  if (!a) return
  r.animals.splice(i, 1)
  let pay = floor(livestock[a.kind][2] / 2)
  inv.coin += pay
  say(a.name + ' went to a good home  ·  +' + pay + ' crowns')
  loadScene()
}
const nearBin = () => objects.some((o) => o.k === 'bin' && near(o, p.x, p.y) < 62)
function shipGoods(k, all) {
  if (!nearBin()) return say('Stand next to a shipping bin')
  let n = all ? inv[k] : 1
  if (!Object.hasOwn(values, k) || !n || !spend({ [k]: n })) return
  let r = ranch()
  r.ship[k] = (r.ship[k] || 0) + n
  sound('pluck')
  say(n + ' ' + goods[k].toLowerCase() + ' in the bin  ·  ' + values[k] * n + ' crowns tonight')
}
const tonight = () => Object.entries(ranch().ship).reduce((sum, [k, n]) => sum + values[k] * n, 0)

// The farm goals walk through building a working homestead.
const built = (k) => S.built.filter((o) => o.k === k).length,
  owned = (...kinds) => ranch().animals.filter((a) => kinds.includes(a.kind)).length,
  fondest = () => max(0, ...ranch().animals.map((a) => heartCount(a.love)))
const farmGoals = [
  [
    'Good dog',
    'Pet your dog',
    'Your dog has guarded the gate since your grandfather’s day. Press E nearby or tap the dog. A daily pat earns affection and a flower.',
    () => stat('pet'),
    1,
    { seed: 4, heart: 1 },
    'dog',
  ],
  [
    'First harvest',
    'Harvest three crops',
    'Pick the ripe plants in the field northeast of the farmhouse. Choose the hoe, then use it on the soil to plant again.',
    () => stat('harvest'),
    3,
    { seed: 6, coin: 20 },
    'field',
  ],
  [
    'Shipping day',
    'Ship 60 crowns of goods',
    'Drop produce in the wooden shipping bin at the southeast corner of the field. It pays full value overnight.',
    () => stat('shipped'),
    60,
    { wood: 20, stone: 8 },
    'bin',
  ],
  [
    'Room to roost',
    'Build a henhouse',
    'Open the hammer menu with B or 5 and place a henhouse on open grass near the farm.',
    () => built('coop'),
    1,
    { hay: 12 },
    'build',
  ],
  [
    'Feathered friends',
    'Raise two chickens',
    'Order chickens from the Animals page. They wander the yard on clear days and sleep inside at night.',
    () => owned('chicken'),
    2,
    { coin: 60 },
    'ranch',
  ],
  [
    'Morning chores',
    'Collect six animal products',
    'Animals that ate yesterday have something for you each morning. Pet them while you collect to raise their hearts.',
    () => stat('produce'),
    6,
    { seed: 10, hay: 10 },
    'ranch',
  ],
  [
    'Barn raising',
    'Build a barn',
    'A barn houses four cows or sheep and doubles the yield of fields around it.',
    () => built('barn'),
    1,
    { coin: 120 },
    'build',
  ],
  [
    'Bigger herd',
    'Raise a cow or sheep',
    'Cows give milk every day. Sheep grow wool that sells for even more. Both live in the barn.',
    () => owned('cow', 'sheep'),
    1,
    { hay: 20 },
    'ranch',
  ],
  [
    'Well watered',
    'Build four sprinklers',
    'A sprinkler waters the eight fields around it. Place it in the gaps of your field grid.',
    () => built('sprinkler'),
    4,
    { ore: 4, coin: 80 },
    'build',
  ],
  [
    'Hay day',
    'Build a silo',
    'A silo gathers four hay from the meadow every morning outside winter. Animals eat hay when they cannot graze.',
    () => built('silo'),
    1,
    { coin: 150 },
    'build',
  ],
  [
    'Beloved',
    'Reach five hearts with an animal',
    'Pet every animal once a day. Animals with seven hearts or more give large produce.',
    fondest,
    5,
    { coin: 220, heart: 3 },
    'ranch',
  ],
  [
    'Growing season',
    'Tend 30 fields',
    'Use the hoe on open grass to till new fields. Group them around sprinklers and a barn.',
    () => built('plot'),
    30,
    { seed: 30 },
    'field',
  ],
  [
    'Full house',
    'Raise eight animals',
    'Fill a henhouse and a barn, or build more of either.',
    () => ranch().animals.length,
    8,
    { coin: 500 },
    'ranch',
  ],
  [
    'Pinewater homestead',
    'Ship 5,000 crowns of goods',
    'Make Pinewater the finest farm in the valley.',
    () => stat('shipped'),
    5000,
    { coin: 1000, core: 5 },
    'bin',
  ],
]
function farmGoal() {
  let i = ranch().goal,
    n = 5000 + 2500 * (i - farmGoals.length + 1)
  return (
    farmGoals[i] || [
      'Legend of the valley',
      'Ship ' + n.toLocaleString('en-US') + ' crowns of goods',
      'Every season brings a bigger harvest.',
      () => stat('shipped'),
      n,
      { coin: 800, core: 4 },
      'bin',
    ]
  )
}
const goalDone = (g = farmGoal()) => g[3]() >= g[4]
function claimFarm() {
  let g = farmGoal()
  if (!goalDone(g)) return
  ranch().goal++
  say(reward(g[5]))
  inc('farm', 1, 40)
  sound('win')
  save()
  openMenu('farm')
}
function trackFarm() {
  let where = farmGoal()[6],
    bin = S.built.find((o) => o.k === 'bin')
  if (where === 'build') return openMenu('build')
  if (where === 'ranch') return openMenu('ranch')
  if (where === 'dog') {
    if (currentCar() || (insideBuilding() && !homeKinds.includes(insideBuilding().k)))
      return say('Call your dog outdoors or at home')
    warpDog()
    closeMenu()
    return say(ranch().pet.name + ' comes running')
  }
  if (where === 'bin') return bin ? setWay(bin.x, bin.y, 'Shipping bin') : openMenu('build')
  setWay(80, -50, 'Field')
}

const ranchTitles = { farm: 'Farm goals', ranch: 'Animals', ship: 'Shipping bin', rehome: 'Sell an animal' }
function farmPage() {
  let r = ranch(),
    g = farmGoal(),
    have = min(g[4], floor(g[3]())),
    pet = r.pet
  let html =
    '<div class="card"><small>FARM GOAL ' +
    (r.goal + 1) +
    '</small><h2>' +
    g[0] +
    '</h2><p>' +
    g[2] +
    '</p><strong>' +
    g[1] +
    ' · ' +
    have.toLocaleString('en-US') +
    ' / ' +
    g[4].toLocaleString('en-US') +
    '</strong><progress max="' +
    g[4] +
    '" value="' +
    have +
    '"></progress><p>Reward ' +
    cost(g[5]) +
    '</p>' +
    (have >= g[4] ? btn('claimFarm', 'Claim reward', 'primary') : btn('trackFarm', 'Show me', 'primary')) +
    '</div>'
  html += row(
    'dog',
    pet.name + ' ' + heartText(pet.love),
    pet.petted === day() ? 'Petted today. Tail still wagging.' : 'Waiting for a pat today.',
    btn('ranch', 'Animals'),
  )
  html += card(
    'Your homestead',
    built('plot') +
      ' fields · ' +
      built('sprinkler') +
      ' sprinklers · ' +
      built('coop') +
      ' henhouses · ' +
      built('barn') +
      ' barns · ' +
      built('silo') +
      ' silos<br>' +
      r.animals.length +
      ' animals · ' +
      inv.hay +
      ' hay · ' +
      floor(stat('shipped')).toLocaleString('en-US') +
      ' crowns shipped',
    btn('build', 'Build') +
      btn('ship', 'Shipping bin') +
      btn('journal', 'Story') +
      btn('toggleTracker', r.story ? 'Track farm goals' : 'Track radio story'),
  )
  html += farmGoals
    .slice(0, r.goal)
    .reverse()
    .map((q) => row('hoe', q[0], 'Complete'))
    .join('')
  return html
}
function ranchPage() {
  let r = ranch(),
    pet = r.pet
  let html =
    '<div class="speaker pup">' +
    iconHTML('dog') +
    '<div><h2>' +
    pet.name +
    ' ' +
    heartText(pet.love) +
    '</h2><small>Farm dog · ' +
    heartCount(pet.love) +
    ' / 10 hearts</small><p>' +
    (pet.petted === day()
      ? pet.name + ' is curled up and content.'
      : 'Walk up to ' + pet.name + ' and press E or tap to pet.') +
    (pet.love >= 500 ? ' Sometimes digs up a gift overnight.' : ' At five hearts, finds gifts overnight.') +
    '</p></div></div><div class="btns"><input id="petname" maxlength="12" value="' +
    pet.name +
    '" aria-label="Dog name">' +
    btn('renameDog', 'Rename') +
    btn('callDog', 'Call ' + pet.name, 'primary') +
    btn('pup', 'Flower album') +
    '</div>'
  html += row(
    'hay',
    'Hay · ' + inv.hay,
    'Animals graze on clear days outside winter. Otherwise each eats one hay. ' +
      (built('silo')
        ? built('silo') * 4 + ' hay arrives from your silos each morning.'
        : 'A silo gathers hay daily.'),
    btn('buyHay', '10 for 50 crowns', '', inv.coin < 50),
  )
  html += '<h2>Your animals</h2>'
  html += r.animals.length
    ? r.animals
        .map((a, i) =>
          row(
            a.kind === 'chicken' ? 'hen' : a.kind,
            a.name + ' ' + heartText(a.love),
            livestock[a.kind][0] +
              (homeOf(a) ? '' : ' · Needs a home') +
              (a.ready ? ' · ' + goods[livestock[a.kind][3]] + ' ready' : '') +
              (a.petted === day() ? ' · Petted today' : ' · Wants a pat'),
            btn('findAnimal:' + i, 'Find') + btn('sellAnimal:' + i, 'Sell'),
          ),
        )
        .join('')
    : '<p>No livestock yet. Build a henhouse or barn, then order animals below.</p>'
  html += '<h2>Livestock catalog</h2><p>Delivered to your farm the moment you order.</p>'
  html += Object.entries(livestock)
    .map(([k, [name, building, price, product]]) => {
      let homes = S.built.filter((o) => o.k === building),
        space = homes.length * capacity - homes.reduce((n, o) => n + residents(o).length, 0)
      return row(
        k === 'chicken' ? 'hen' : k,
        name + ' · ' + price + ' crowns',
        'Gives ' +
          goods[product].toLowerCase() +
          ' worth ' +
          values[product] +
          ' crowns. Lives in a ' +
          plans[building][0].toLowerCase() +
          (homes.length ? ' · ' + space + ' spaces free' : ' · Build one first'),
        btn('buyAnimal:' + k, 'Buy', 'primary', !space || inv.coin < price),
      )
    })
    .join('')
  return html
}
function shipPage() {
  let r = ranch(),
    queued = Object.entries(r.ship),
    stock = Object.keys(values).filter((k) => inv[k] > 0),
    here = nearBin()
  let html = card(
    queued.length ? 'Tonight · ' + tonight() + ' crowns' : 'Ship overnight',
    (queued.length
      ? queued.map(([k, n]) => n + ' ' + goods[k].toLowerCase()).join(' · ') + '<br>'
      : 'Goods in the bin are collected while you sleep and paid at full value. ') +
      (r.last ? 'Last shipment paid ' + r.last + ' crowns.' : '') +
      (here ? '' : '<br>Stand next to a shipping bin to add goods.'),
  )
  html += stock.length
    ? stock
        .map((k) =>
          row(
            k,
            goods[k] + ' × ' + inv[k],
            values[k] + ' crowns each',
            btn('bin1:' + k, 'Ship 1', '', !here) + btn('binAll:' + k, 'All', 'primary', !here),
          ),
        )
        .join('')
    : '<p>Nothing to ship yet. Harvest crops, collect eggs or catch trout.</p>'
  return html
}
let chosenAnimal
function rehomePage() {
  let a = chosenAnimal
  return card(
    'Sell ' + a.name + '?',
    'You’ll receive ' +
      floor(livestock[a.kind][2] / 2) +
      ' crowns. ' +
      a.name +
      ' will leave the farm permanently.',
    btn('ranch', 'Keep', 'primary') + btn('confirmSale', 'Sell', 'danger'),
  )
}
const ranchPages = { farm: farmPage, ranch: ranchPage, ship: shipPage, rehome: rehomePage }
function ranchAction(k, v, i) {
  switch (k) {
    case 'toggleTracker':
      ranch().story = !ranch().story
      break
    case 'claimFarm':
      claimFarm()
      return true
    case 'trackFarm':
      trackFarm()
      return true
    case 'findAnimal': {
      let a = ranch().animals[i]
      if (a) setWay(a.x, a.y, a.name)
      return true
    }
    case 'callDog':
      if (currentCar() || (insideBuilding() && !homeKinds.includes(insideBuilding().k))) {
        say('Call your dog outdoors or at home')
        return true
      }
      warpDog()
      closeMenu()
      sound('bark')
      say(ranch().pet.name + ' comes running')
      return true
    case 'renameDog': {
      let name = ($('petname')?.value || '').trim().replace(/\s+/g, ' ')
      if (validName(name)) {
        ranch().pet.name = name
        if (petNames.includes(name)) almanac().name = petNames.indexOf(name)
        say('Good dog, ' + name + '!')
      } else say('Use up to 12 letters for the name')
      break
    }
    case 'buyAnimal':
      buyAnimal(v)
      break
    case 'sellAnimal':
      chosenAnimal = ranch().animals[i]
      if (chosenAnimal) openMenu('rehome')
      return true
    case 'confirmSale':
      if (mode === 'rehome' && chosenAnimal) {
        sellAnimal(ranch().animals.indexOf(chosenAnimal))
        chosenAnimal = null
        openMenu('ranch')
        save()
      }
      return true
    case 'buyHay':
      if (spend({ coin: 50 })) say(reward({ hay: 10 }))
      break
    case 'makeHay':
      if (spend({ wheat: 1 })) say(reward({ hay: 3 }))
      break
    case 'bin1':
    case 'binAll':
      shipGoods(v, k === 'binAll')
      break
    default:
      return false
  }
  save()
  if (mode) openMenu(mode, true)
  return true
}
