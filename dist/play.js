let slot = 0,
  face = 1,
  dir = 0,
  heading = PI / 2,
  walking = 0,
  elapsed = 0,
  wait = 0,
  damage = 0,
  flash = 0,
  cool = 0,
  ghost = null,
  mode = '',
  mouse = null,
  hold = false,
  stickX = 0,
  stickY = 0,
  keys = {},
  fishing = null,
  steering = 0,
  velocity = 0,
  trail = 0,
  saveTimer = 0,
  weatherDay = 1,
  moving = false,
  joyId,
  aimStart = null,
  autoAim = true,
  interactTarget,
  viewMap,
  night = 0
const currentCar = () => S.cars[S.driving],
  stat = (n) => S.stats[n] || 0,
  level = () => 1 + floor(sqrt(S.xp / 65)),
  up = (k) => S.up[k] || 0
const plans = {
  plot: ['Field', { wood: 1 }, 'Plant seeds here with the hoe.'],
  sprinkler: ['Sprinkler', { ore: 1, stone: 2 }, 'Waters the eight fields around it.'],
  coop: ['Henhouse', { wood: 14, stone: 5 }, 'Home for four chickens. Collect eggs at dawn.'],
  barn: [
    'Barn',
    { wood: 45, stone: 12, ore: 5 },
    'Home for four cows or sheep. Doubles the yield of nearby fields.',
  ],
  silo: ['Silo', { wood: 20, stone: 30, ore: 2 }, 'Gathers four hay every morning outside winter.'],
  bin: ['Shipping bin', { wood: 15 }, 'Pays full value for goods overnight.'],
  well: ['Water tower', { wood: 12, stone: 18, ore: 3 }, 'Automatically waters fields within 110 steps.'],
  cabin: ['Cabin', { wood: 22, stone: 12 }, 'Sleep here and make it your home.'],
  lodge: ['Hill lodge', { wood: 58, stone: 40, ore: 6 }, 'A large timber house with a kitchen.'],
  bench: ['Workbench', { wood: 10, stone: 4 }, 'Craft supplies and permanent upgrades.'],
  fence: ['Fence', { wood: 2 }, 'Protect and frame your homestead.'],
  lamp: ['Lantern', { wood: 2, ore: 1 }, 'Lights up at night.'],
  fire: ['Campfire', { stone: 5, wood: 3 }, 'Cook, rest or pass the night.'],
  salvage: ['Dismantle', {}, 'Choose a structure you built to recover half its materials.'],
}
art.salvage = art.axe
const upgrades = {
  tools: ['Tempered tools', 'axe', 'Gather more resources per swing.', { wood: 10, ore: 3, coin: 45 }],
  boots: ['Ranger boots', 'bolt', 'Move faster on foot.', { fish: 2, coin: 80 }],
  engine: ['Trail engine', 'car01', 'Drive faster on all surfaces.', { ore: 5, core: 1, coin: 90 }],
  rifle: ['Arc rifle', 'gun', 'Stronger shots against rogue machines.', { ore: 5, core: 2, coin: 75 }],
  farm: ['Rich compost', 'hoe', 'Shorten all growing times.', { wheat: 5, carrot: 3, coin: 55 }],
  angler: ['River charm', 'rod', 'Improve rare catches.', { fish: 4, ore: 2, coin: 65 }],
  armor: ['Storm jacket', 'heart', 'Reduce damage from drones.', { core: 3, ore: 4, coin: 95 }],
}
const story = [
  [
    'A fresh start',
    'Harvest a crop',
    'Your grandfather left the farm with a full field and a strange hum on the radio. Pick any ripe plant northeast of the truck.',
    'harvest',
    1,
    { coin: 25, seed: 4 },
  ],
  [
    'New roots',
    'Plant three seeds',
    'Select the hoe and use it on an empty field or on grass. Use it again to water. Rain and wells do the same job.',
    'plant',
    3,
    { seed: 8, wood: 6 },
  ],
  [
    'Timber country',
    'Gather 12 timber',
    'Use the axe on trees. Rocks yield stone, and the gold-flecked ones also hold copper.',
    'wood',
    12,
    { stone: 12, ore: 2 },
  ],
  [
    'A place of your own',
    'Build a cabin or lodge',
    'Choose a home from the hammer menu and place it in a clearing. The farmhouse belongs to you, too.',
    'house',
    1,
    { coin: 100, gun: 30 },
  ],
  [
    'On the road',
    'Drive 550 steps',
    'Take the red pickup down any road. Drive east across the river to find markets and a mechanic.',
    'distance',
    550,
    { coin: 55, fish: 2 },
  ],
  [
    'Open for business',
    'Sell goods for 60 crowns',
    'Use a red postbox or visit a market to sell produce. Local prices change at sunrise.',
    'sales',
    60,
    { heart: 3, ore: 4 },
  ],
  [
    'Something in the pines',
    'Defeat four drones',
    'Rogue survey drones guard radio towers. Pick the rifle and hold use to target the nearest drone, or aim with a tap.',
    'kills',
    4,
    { core: 2, gun: 40 },
  ],
  [
    'A voice on the air',
    'Restore a radio tower',
    'The towers are silent. Track one from the map, clear its guards and bring 2 flux crystals and 3 copper.',
    'relay',
    1,
    { coin: 200, ore: 5 },
  ],
  [
    'The old frequency',
    'Catch five trout',
    'Fish from any riverbank. Cast with the rod and use it again when the marker enters the green zone.',
    'fish',
    5,
    { core: 2, heart: 6 },
  ],
  [
    'A valley reborn',
    'Restore five towers',
    'Five strong signals will bring the weather service back. Each tower holds a piece of the last broadcast.',
    'relay',
    5,
    { coin: 600, ore: 16 },
  ],
  [
    'A new frontier',
    'Visit 12 settlements',
    'The voice on the radio is yours now. Bring the news to the far corners of the valley.',
    'visit',
    12,
    { coin: 900, core: 10 },
  ],
  [
    'The long way home',
    'Complete 10 contracts',
    'Choose jobs at any red postbox. Deliver the goods and help the towns rebuild their reserves.',
    'jobs',
    10,
    { coin: 1200, heart: 20 },
  ],
  [
    'The keeper',
    'Restore 16 radio towers',
    'Complete the valley network to recover the last recording and earn the Keeper’s badge.',
    'relay',
    16,
    { coin: 2400, core: 25 },
  ],
]
const records = [
  'A voice crackles through. “Pinewater, if you hear this, the bridge is still standing.”',
  '“The machines follow missing signals. Give them a beacon and they leave the farms alone.”',
  'A fiddle plays eight familiar notes. The melody your grandfather whistled while he planted.',
  '“I kept a chair by the stove. I knew you would find your way here.”',
  'Static falls away. Across the ridges, the weather stations come back online. You hear a chorus of voices.',
  '“Snow in the high country. Find the blue pines and follow the river.”',
  'A recipe for pumpkin soup, read slowly and twice.',
  '“Never sell your first pickup. Too many stories under the hood.”',
  'You hear the first market bell tolling across the water.',
  '“When the wind moves the wheat, it looks like a sea made of gold.”',
  'A child names every chicken in the valley.',
  'A freight driver radios home. The roads are clear to the east.',
  '“The old maps ran out long before the river did.”',
  'A chorus of crickets. Then the whistle of a distant train.',
  '“One more light and the whole valley will shine.”',
  'The last tape turns. “There you are, kid. The land is yours. Leave a light on for whoever comes next.”',
]
function mainQuest() {
  return (
    story[S.quests] || [
      'Keeper of Pinewater',
      'Restore ' + (20 + 5 * (S.quests - story.length)) + ' towers',
      'Continue the network beyond the old maps.',
      'relay',
      20 + 5 * (S.quests - story.length),
      { coin: 1000, core: 10 },
    ]
  )
}
function can(cost) {
  return Object.entries(cost).every(([k, n]) => (inv[k] || 0) >= n)
}
function add(bundle, m = 1) {
  for (let [k, n] of Object.entries(bundle)) inv[k] = (inv[k] || 0) + n * m
}
function reward(bundle) {
  add(bundle)
  return Object.entries(bundle)
    .map(([k, n]) => '+' + n + ' ' + goods[k])
    .join('  ·  ')
}
function spend(b) {
  if (!can(b)) {
    say(
      'Need ' +
        Object.entries(b)
          .filter(([k, n]) => n > inv[k])
          .map(([k, n]) => n - inv[k] + ' ' + goods[k])
          .join(', '),
    )
    sound('bad')
    return false
  }
  add(b, -1)
  return true
}
function inc(n, k = 1, xp = 0) {
  S.stats[n] = stat(n) + k
  let a = level()
  S.xp += xp
  if (level() !== a) {
    inv.coin += 25
    inv.heart++
    say('Level ' + level() + '  ·  +25 crowns and a meal')
    sound('win')
  }
}
function claim() {
  let q = mainQuest()
  if (stat(q[3]) < q[4]) return
  S.quests++
  say(reward(q[5]))
  inc('story', 1, 40)
  sound('win')
  save()
  openMenu('journal')
}
function save() {
  try {
    storeView()
    localStorage.setItem(SAVE, JSON.stringify(S))
    saveTimer = 0
    return true
  } catch {
    say('Storage unavailable. Export your save in Settings.')
    return false
  }
}
function eat() {
  if (S.hp >= 100 && S.en >= 99) {
    say('Already feeling great')
    return
  }
  if (!spend({ heart: 1 })) return
  S.hp = min(100, S.hp + 45)
  S.en = min(100, S.en + 70)
  say('Restored health and energy')
  sound('win')
}
function tickWorld(dt) {
  S.time += dt
  recharge(dt)
  const wasFestival = riverNight()
  S.clock += dt * 3
  if (!mode && !wasFestival && riverNight()) say('Riverlights at the farm bridge  ·  Open the almanac')
  if (weatherDay !== day()) {
    weatherDay = day()
    say(
      seasons[season()] +
        ' ' +
        dateInSeason() +
        '  ·  ' +
        (festivalDay()
          ? 'Riverlights at 7 PM'
          : raining()
            ? season() === 3
              ? 'Snow flurries'
              : 'Soft rain'
            : 'Clear skies'),
    )
    for (let k in S.removed) if (S.removed[k] < S.time) delete S.removed[k]
    if (weSeason !== season()) {
      weSeason = season()
      chunks.clear()
    }
  }
  ranchDay()
  let wells = S.built.filter((o) => o.k === 'well').concat([{ x: 141, y: -49 }]),
    sprinklers = S.built.filter((o) => o.k === 'sprinkler')
  for (let o of S.built)
    if (o.k === 'plot' && o.crop != null && o.grow < times[o.crop]) {
      if (
        !o.wet &&
        (raining() || wells.some((a) => dist(o, a) <= 110) || sprinklers.some((a) => dist(o, a) <= 30))
      )
        o.wet = 1
      o.grow += dt * (o.wet ? 1 : 0.41) * growth(o.crop)
    }
}
let weSeason = season()
function sleep(h) {
  let t = h ? 180 : (1860 - (S.clock % 1440)) % 1440 || 1440
  morningNote = ''
  tickWorld(t / 3)
  S.hp = S.en = 100
  magic().mana = maxMana()
  closeMenu()
  say(morningNote || (h ? 'Well rested' : 'A new morning in the valley'))
  save()
  sound('win')
}
function hit(n) {
  if (damage > 0) return
  damage = 1.3
  S.hp -= max(1, round(n * (1 - 0.17 * up('armor')) * (currentCar() ? 0.55 : 1)))
  sound('bad')
  if (S.hp <= 0) {
    stopPath()
    S.hp = 100
    S.en = 100
    S.driving = -1
    velocity = 0
    Object.assign(p, S.spawn)
    let loss = min(50, inv.coin)
    inv.coin -= loss
    rounds = []
    damage = 4
    loadScene()
    nudgeToFreeGround()
    say('Rescued at home  ·  −' + loss + ' crowns')
    save()
  }
}
function burst(x, y, col, n = 9) {
  for (let i = 0; i < n; i++)
    particles.push({
      x,
      y,
      dx: Math.random() * 52 - 26,
      dy: -Math.random() * 38 - 4,
      t: 0.22 + Math.random() * 0.47,
      col,
    })
}
function label(x, y, str, col = white) {
  particles.push({ x, y, dx: 0, dy: -18, t: 1.45, str, col })
}
function farm(o) {
  if (o.crop != null) {
    let k = crops[o.crop]
    if (o.grow >= times[o.crop]) {
      harvestMagic(o)
    } else if (!o.wet) {
      o.wet = 1
      sound('water')
      burst(o.x, o.y, '#91fbff')
      say('Watered  ·  ' + goods[k])
    } else say(goods[k] + '  ·  ' + ceil((times[o.crop] - o.grow) / growth(o.crop)) + 's left')
  } else if (spend({ seed: 1 })) {
    o.crop = S.seedType
    o.sown = stat('plant') + 1
    o.grow = 0
    inc('plant', 1, 4)
    burst(o.x, o.y, woods[2])
    sound('pluck')
    label(o.x, o.y - 10, goods[crops[o.crop]])
  }
}
function chop(o) {
  let stump = o.k === 'stump',
    tree = o.k === 'tree' || stump,
    a = tree ? 'wood' : 'stone'
  if (S.en < 2) {
    say('Rest or eat a meal from the bag')
    return
  }
  S.en -= 2
  flash = 0.25
  wait = 0.32
  o.hits = (o.hits || 0) + 1
  o.shake = 0.19
  let n = 2 + up('tools')
  inv[a] += n
  inc(a, n, 3)
  label(o.x, o.y - 17, '+' + n + ' ' + goods[a])
  burst(o.x, o.y - 8, tree ? woods[3] : steel)
  sound('chop')
  if (!tree && (o.v % 3 === 2 || Math.random() < 0.33)) {
    inv.ore++
    label(o.x, o.y - 30, '+ Copper', gold)
  }
  if (stump && o.hits >= 2) {
    // Cleared until the tree grows back.
    S.removed[o.tree + '~'] = S.removed[o.tree]
    inc('stumps', 1, 4)
    burst(o.x, o.y - 3, woods[4], 14)
    say('Stump cleared')
    loadScene()
  } else if (!stump && o.hits >= 3) {
    o.hits = 0
    S.removed[o.id] = S.time + 810
    loadScene()
  }
}
function getIn(o) {
  stopPath()
  steering = 0
  S.driving = S.cars.indexOf(o)
  heading = o.a
  pitch = -0.086
  drivingLook = 0
  p.x = o.x
  p.y = o.y
  velocity = 0
  slot = 0
  ghost = null
  inc('drives')
  updateBar()
  sound('motor')
  say(
    classic
      ? isTouch()
        ? 'Steer with the stick · Tap Exit to park'
        : 'WASD or arrows to drive · E to park'
      : isTouch()
        ? 'Stick up to drive · Down to reverse'
        : 'W / S drive & reverse · A / D steer · E park',
  )
}
function getOut() {
  let o = currentCar()
  for (let r of [23, 42, 65, 90])
    for (let i = 0; i < 12; i++) {
      let x = p.x + sin((i * PI) / 6) * r,
        y = p.y + cos((i * PI) / 6) * r
      if (!blocked(x, y, 5) && !roomAt(x, y) && !roomAt((x + p.x) / 2, (y + p.y) / 2)) {
        p.x = x
        p.y = y
        heading = atan2(o.y - y, o.x - x)
        pitch = -0.12
        drivingLook = 0
        S.driving = -1
        if (classic) faceClassic(heading)
        velocity = 0
        updateBar()
        sound('chop')
        save()
        return
      }
    }
  say('Park in an open area')
}
function getTarget(x = p.x, y = p.y, kind = '', maxD = 34) {
  let best = null,
    d = maxD
  for (let o of objects) {
    if (
      ['drone', 'signpost'].includes(o.k) ||
      (kind === 'axe' && !['tree', 'rock', 'bush', 'stump'].includes(o.k)) ||
      (kind === 'farm' && o.k !== 'plot') ||
      (kind === 'salvage' && !S.built.includes(o))
    )
      continue
    let v = near(o, x, y)
    if (o.k === 'plot') v *= 0.8
    if (o.k === 'pet') v += 8
    if (kind === 'farm' && o.crop != null && o.grow < times[o.crop] && o.wet) v += 9
    if (v < d) {
      best = o
      d = v
    }
  }
  return best
}
let target = null
const homeKinds = ['home', 'cabin', 'lodge']
function interact(o) {
  if (currentCar()) {
    getOut()
    return
  }
  if (!o) {
    say(isTouch() ? 'Tap an object or move closer' : 'Use WASD to move or click an object')
    return
  }
  if (o.k === 'station') {
    operate(o)
    return
  }
  if (isRoom(o)) {
    walkBuilding(o)
    return
  }
  target = o
  if (near(o, p.x, p.y) > 57) {
    say('Move closer')
    return
  }
  wait = 0.22
  switch (o.k) {
    case 'car':
      getIn(o)
      break
    case 'bench':
      openMenu('craft')
      break
    case 'box': {
      let r = rng(hash(o.x, o.y, floor(S.time / 1000)) * 1e9),
        loot = { coin: 15 + floor(r() * 48), gun: 8 + floor(r() * 12), seed: 3 + floor(r() * 5) }
      loot[pick(r, ['ore', 'core', 'heart'])] = 1 + floor(r() * 3)
      say(reward(loot))
      S.removed[o.id] = S.time + 1500
      inc('loot', 1, 16)
      sound('win')
      burst(o.x, o.y, gold)
      loadScene()
      break
    }
    case 'bush':
      inv.heart++
      label(o.x, o.y, '+ Trail meal')
      inc('berries', 1, 4)
      S.removed[o.id] = S.time + 260
      loadScene()
      sound('pluck')
      break
    case 'rock':
    case 'tree':
    case 'stump':
      chop(o)
      break
    case 'pet':
      petDog()
      break
    case 'animal':
      if (roomAt(o.x, o.y) !== insideBuilding()) return say('Meet the animal on the same side of the door')
      tendAnimal(o)
      break
    case 'bin':
      openMenu('ship')
      break
    case 'silo':
      say('Silo  ·  ' + inv.hay + ' hay stored  ·  +4 every morning outside winter')
      break
    case 'sprinkler':
      say('Sprinkler  ·  Waters the eight fields around it')
      break
    case 'plot':
      farm(o)
      break
    case 'trader':
      openMenu('talk')
      break
    case 'mail':
    case 'shop':
      openMenu('market')
      break
    case 'garage':
      openMenu('garage')
      break
    case 'mill':
    case 'fire':
    case 'barn':
      openMenu('kitchen')
      break
    case 'well':
      S.en = 100
      say('Refreshed  ·  Energy restored')
      sound('water')
      break
    case 'coop':
      if (o.collected >= day()) say('More eggs tomorrow')
      else {
        inv.egg += 3
        o.collected = day()
        say('Collected three fresh eggs')
        sound('pluck')
        inc('eggs', 3, 12)
      }
      break
    case 'tower':
      openMenu('relay')
      break
    case 'sign':
      openMenu('map')
      break
    case 'lamp':
      say('Lights up at dusk')
      break
    case 'fence':
      say('Use the hammer to remove your fences')
      break
  }
}
function restoreTower() {
  if (S.relays[target.id]) return
  if (objects.some((o) => o.k === 'drone' && dist({ x: o.ax, y: o.ay }, target) < 110)) {
    say('Defeat the tower guards first')
    return
  }
  if (!spend({ core: 2, ore: 3 })) return
  S.relays[target.id] = stat('relay') + 1
  inc('relay', 1, 120)
  inv.coin += 175
  sound('win')
  say('Signal restored  ·  +175 crowns')
  save()
  openMenu('relay')
}
function getPoint() {
  let aimed = !classic && aimAtGround()
  let r = ghost ? (classic ? 68 : clamp(aimed ? dist(aimed, p) : 105, 28, 142)) : 23
  let u =
    mouse && dist(mouse, p) < (ghost ? 159 : 57) ? mouse : Pt(p.x + cos(heading) * r, p.y + sin(heading) * r)
  return { x: grid(u.x), y: grid(u.y - 10) + 10 }
}
function placeOK(o) {
  let [w, h] = bounds(o)
  if (o.k === 'plot') {
    w = 8
    h = 5
  }
  if (dist(o, p) > 159 || (abs(p.x - o.x) < w + 6 && p.y <= o.y + 5 && p.y > o.y - h - 6)) return false
  for (let x = -w; x <= w; x += max(1, min(8, w)))
    for (let y = 0; y >= -h; y -= 6) {
      let tr = terrain(x + o.x, y + o.y)
      if (tr.bank < 6 || tr.path < -1) return false
    }
  if (isRoom(o) && terrain(o.x, o.y + 11).water) return false
  return !objects.some((a) => {
    if (a.k === 'pet' || a.k === 'animal') return false
    if (blocksDoor(o, a) || blocksDoor(a, o)) return true
    let [u, v] = bounds(a)
    if (a.k === 'plot') {
      u = 8
      v = 5
    }
    return (
      abs(a.x - o.x) < u + w + (a.k === 'fence' && o.k === 'fence' ? 0 : 2) &&
      o.y - h < a.y + 5 &&
      o.y > a.y - v - 5 &&
      // Buildings clear stumps beneath them. Fields need the stump removed first.
      (a.k !== 'stump' || o.k === 'plot')
    )
  })
}
function place(pos, k) {
  if (k === 'salvage') {
    let o = getTarget(pos.x, pos.y, 'salvage', 22)
    if (!o || dist(o, p) > 170) {
      say('Select a nearby structure you built')
      return
    }
    target = o
    openMenu('remove')
    return
  }
  let o = { ...pos, k }
  if (!placeOK(o)) {
    say('Choose open grass away from roads and water')
    return
  }
  if (k === 'plot' && !ghost && !inv.seed) {
    say('Get seeds from a red mailbox')
    return
  }
  if (ghost && !spend(plans[k][1])) return
  o.id = id(o.x, o.y) + k
  S.built.push(o)
  inc('build', 1, 9)
  if (homeKinds.includes(k)) inc('house')
  if (!ghost && k === 'plot') farm(o)
  else if (!['plot', 'fence', 'lamp', 'sprinkler'].includes(k)) {
    ghost = null
    slot = 0
    updateBar()
    say(plans[k][0] + ' built')
  } else if (!can(plans[k][1])) {
    ghost = null
    slot = 0
    updateBar()
  }
  loadScene()
  sound('chop')
  burst(o.x, o.y, woods[4])
  save()
}
function shoot(pt) {
  if (!inv.gun) {
    wait = 0.5
    say('Out of rounds  ·  Find a chest or visit the mailbox')
    return
  }
  let enemy = objects
    .filter(
      (o) =>
        o.k === 'drone' && dist(p, o) < 215 && (classic || cos(atan2(o.y - p.y, o.x - p.x) - heading) > 0.87),
    )
    .sort((a, b) => dist(p, a) - dist(p, b))[0]
  let angle = pt ? atan2(pt.y - p.y + 12, pt.x - p.x) : enemy ? atan2(enemy.y - p.y, enemy.x - p.x) : heading
  if (classic) {
    heading = angle
    faceClassic(angle)
    dir = 1
  }
  let kind = S.gunType || 0
  wait = [0.27, 0.59, 0.145][kind]
  flash = 0.17
  inv.gun--
  for (let z of kind === 1 ? [-0.25, -0.12, 0, 0.12, 0.25] : [0])
    rounds.push({
      x: p.x + cos(angle) * 9,
      y: p.y - 12 + sin(angle) * 9,
      dx: cos(angle + z) * 310,
      dy: sin(angle + z) * 310,
      life: kind === 1 ? 0.36 : 1.05,
    })
  sound('shot')
}
function catchFish() {
  if (!fishing) {
    let d = abs(p.x - river(p.y, round((p.x - 194) / GRID))) - width(p.y)
    if (d > 54) {
      say('Stand on a bridge or close to a riverbank')
      return
    }
    fishing = { t: 0, m: 0.26 + Math.random() * 0.48, loc: 0 }
    sound('water')
    updateBar()
  } else {
    let win = abs(fishing.loc - fishing.m) < fishingWindow()
    if (win) {
      let n = 1 + floor(Math.random() * (1 + up('angler')))
      inc('fish', n, 16)
      inv.fish += n
      let extra = Math.random() < 0.15 + up('angler') * 0.1 ? reward({ core: 1 }) : ''
      let fish = catchSpecies()
      say(fish + '  ·  +' + n + ' trout ' + extra)
      sound('win')
    } else {
      say('It got away!')
      sound('water')
    }
    fishing = null
    updateBar()
  }
}
function useTool(pt = null, explicit = false) {
  if (mode || wait > 0) return
  S.tutorial = false
  wait = 0.18
  if (currentCar()) {
    getOut()
    return
  }
  if (explicit) stopPath()
  if (!explicit && slot === 6) return cast(magic().spell)
  if (classic && pt && insideBuilding()) return useRoomPoint(insideBuilding(), pt)
  if (ghost && !explicit) {
    if (pt && dist(pt, p) > 155) {
      say('Move closer to build here')
      return
    }
    place(getPoint(), ghost)
    return
  }
  if (!explicit && slot === 2) {
    shoot(pt)
    return
  }
  if (!explicit && slot === 5) {
    catchFish()
    return
  }
  if (classic && pt) return useClassicPoint(pt)
  if (pt) {
    let o = getTarget(pt.x, pt.y, '', 14)
    walkTo(pt, o)
    return
  }
  let o = focused()
  if (!explicit && slot === 1) {
    let a = ['tree', 'rock', 'bush', 'stump'].includes(o?.k) ? o : getTarget(p.x, p.y, 'axe', 29)
    if (a) interact(a)
    else {
      flash = 0.22
      sound('chop')
      say('Stand near a tree or rock')
    }
    return
  }
  if (!explicit && slot === 3) {
    let a = o?.k === 'plot' ? o : getTarget(p.x, p.y, 'farm', 22)
    if (a) interact(a)
    else place(getPoint(), 'plot')
    return
  }
  interact(o)
}
function simulate(dt) {
  elapsed += dt
  wait -= dt
  damage -= dt
  flash -= dt
  cool -= dt
  saveTimer += dt
  if (saveTimer > 9) save()
  updateLook(dt)
  let side = stickX + Number(!!keys.d) - Number(!!keys.a)
  let forward = -stickY + Number(!!keys.w) - Number(!!keys.s)
  if (currentCar() || classic) {
    side += Number(!!keys.arrowright) - Number(!!keys.arrowleft)
    forward += Number(!!keys.arrowup) - Number(!!keys.arrowdown)
  }
  let dx = classic ? side : forward * cos(heading) - side * sin(heading),
    dy = classic ? -forward : forward * sin(heading) + side * cos(heading),
    n = hypot(dx, dy)
  if (n > 0.09 && (path.length || pathView)) stopPath()
  let byClick = path.length > 0
  if (byClick) {
    while (path.length && dist(p, path[0]) < 2.5) path.shift()
    if (path.length) {
      let b = path[0],
        d = dist(p, b)
      n = min(1, d / (70 * dt * (1 + 0.15 * up('boots'))))
      dx = ((b.x - p.x) * n) / d
      dy = ((b.y - p.y) * n) / d
    } else if (destination) {
      let obj = destination
      stopPath()
      interact(obj)
      if (mode) return
    }
  }
  if (n > 1) {
    dx /= n
    dy /= n
  }
  let car = currentCar(),
    x0 = p.x,
    y0 = p.y
  moving = n > 0.09
  if (moving) {
    walking += dt * (classic ? 11 : 10)
    if (classic && !car) {
      heading = atan2(dy, dx)
      faceClassic(heading)
      if (!pathView) pitch = -0.12
    }
    if (!hold && (!classic || isTouch())) mouse = null
  }
  if (car) {
    let road = terrain(p.x, p.y).path < 1
    if (classic) {
      const speed =
        (road ? 188 : car.model === 2 ? 164 : 110) * (1 + up('engine') * 0.16) * (car.model === 1 ? 1.24 : 1)
      velocity += ((moving ? speed * min(n, 1) : 0) - velocity) * min(1, dt * (moving ? 3 : 7))
      if (moving) {
        let angle = atan2(dy, dx) - car.a
        car.a += clamp(atan2(sin(angle), cos(angle)), -dt * 8, dt * 8)
      }
      steering = 0
    } else {
      let speed =
        (road ? 171 : car.model === 2 ? 149 : 92) * (1 + up('engine') * 0.16) * (car.model === 1 ? 1.24 : 1)
      let goal = clamp(forward, -0.51, 1) * speed
      velocity += (goal - velocity) * min(1, dt * (goal * velocity < 0 ? 6 : forward ? 2.45 : 4.5))
      if (abs(velocity) < 0.12) velocity = 0
      steering += (clamp(side, -1, 1) * 0.8 - steering) * min(1, dt * 10)
      car.a += clamp(side, -1, 1) * dt * (abs(velocity) > 95 ? 1.45 : 1.98) * (velocity < 0 ? -1 : 1)
    }
    heading = car.a + drivingLook
    let mx = cos(car.a) * velocity * dt,
      my = sin(car.a) * velocity * dt
    let roadCenter = roadY(p.x, round(p.y / GRID)),
      along = roadX(p.y, round(p.x / GRID))
    if (
      (classic ? abs(dy) < 0.08 && abs(dx) > 0.7 : abs(side) < 0.09 && abs(sin(car.a)) < 0.09) &&
      abs(p.y - roadCenter) < 32
    )
      my += (roadCenter - p.y) * min(1, dt * 3)
    if (
      (classic ? abs(dx) < 0.08 && abs(dy) > 0.7 : abs(side) < 0.09 && abs(cos(car.a)) < 0.09) &&
      abs(p.x - along) < 29
    )
      mx += (along - p.x) * min(1, dt * 3)
    tryMove(p, mx, my, 10, car)
    car.x = p.x
    car.y = p.y
    inc('distance', hypot(p.x - x0, p.y - y0))
    if (hypot(p.x - x0, p.y - y0) < 0.001) velocity = 0
  } else if (moving) {
    let sprint = !byClick && (keys.shift || (joyId != null && n > 0.94)) && S.en > 3
    let speed = (classic ? (sprint ? 103 : 70) : sprint ? 75 : byClick ? 70 : 44) * (1 + 0.15 * up('boots'))
    if (!byClick && insideBuilding()) speed = min(speed, 27)
    if (sprint) S.en -= dt * 3.6
    tryMove(p, dx * dt * speed, dy * dt * speed)
    inc('walk', hypot(p.x - x0, p.y - y0))
  }
  if (byClick && moving && x0 === p.x && y0 === p.y) stopPath()
  if (!moving || car || (!keys.shift && joyId == null)) S.en = min(100, S.en + dt * (moving ? 1 : 5))
  if (trail < elapsed && moving) {
    trail = elapsed + (car ? 0.09 : 0.25)
    if (terrain(p.x, p.y).path < 0) burst(p.x, p.y - 1, '#ffe1a4', car ? 4 : 1)
  }
  if (moving && fishing) {
    fishing = null
    updateBar()
  }
  if (fishing) {
    fishing.t += dt
    fishing.loc = 0.5 - 0.5 * cos(fishing.t * 3.4)
  }
  if (hold && [1, 2, 3].includes(slot) && !car && !ghost && wait <= 0) useTool(autoAim ? null : mouse)
  if (!S.tutorial || moving || S.time > 3) tickWorld(dt)
  if (moving) S.tutorial = false
  loadScene()
  let a = region(p.x, p.y)
  if (dist(p, a) < 165 && !S.visited[id(a.i, a.j)]) {
    S.visited[id(a.i, a.j)] = a
    inc('visit', 1, a.i || a.j ? 35 : 0)
    if (a.i || a.j) {
      say(a.name + ' discovered')
      sound('win')
    }
  }
  updateRoute()
  if (S.way?.neighbor != null) {
    let o = objects.find((a) => a.k === 'trader' && a.v === S.way.neighbor && dist(a, S.way) < 410)
    if (o) {
      S.way.x = o.x
      S.way.y = o.y
    }
  }
  if (S.way && dist(p, S.way) < 40) {
    say('Reached ' + S.way.name)
    S.way = null
  }
  let sheltered = insideBuilding()
  for (let o of objects) {
    if (o.k === 'trader') stroll(o, dt)
    if (o.shake) o.shake -= dt
    if (o.k !== 'drone') continue
    let d = dist(p, o),
      alert = !sheltered && d < 155 && hypot(o.ax - p.x, o.ay - p.y) > 0 && dist(p, region(p.x, p.y)) > 166
    let gx = alert ? p.x : o.ax + sin(elapsed * 0.7 + o.ax) * 28,
      gy = alert ? p.y : o.ay + cos(elapsed + o.ay) * 23
    let a = atan2(gy - o.y, gx - o.x)
    if (!alert || d > (o.rank === 1 ? 42 : 70)) {
      let v = alert ? [27, 43, 19][o.rank] : 15
      o.x += cos(a) * dt * v
      o.y += sin(a) * dt * v
    }
    o.delay -= dt
    if (alert && d < 132 && o.delay < 0) {
      o.delay = [2.1, 1.6, 2.5][o.rank]
      for (let z of o.rank === 2 ? [-0.29, 0, 0.29] : [0])
        rounds.push({ x: o.x, y: o.y - 15, dx: cos(a + z) * 77, dy: sin(a + z) * 77, hostile: true, life: 2 })
      sound('zap')
    }
  }
  for (let r of rounds) {
    r.life -= dt
    r.x += r.dx * dt
    r.y += r.dy * dt
    if (roomAt(r.x, r.y + 12) && r.hostile) {
      r.life = 0
      continue
    }
    if (r.hostile) {
      if (hypot(p.x - r.x, p.y - 10 - r.y) < 12) {
        hit(12)
        r.life = 0
      }
    } else
      for (let o of objects)
        if (o.k === 'drone' && o.hp > 0 && hypot(o.x - r.x, o.y - 15 - r.y) < 17) {
          o.hp -= 1 + up('rifle')
          r.life = 0
          burst(o.x, o.y - 8, gold, 6)
          o.shake = 0.2
          if (o.hp <= 0) {
            bots.delete(o.id)
            S.removed[o.id] = S.time + 630
            inc('kills', 1, 23)
            inv.core++
            inv.coin += 9
            label(o.x, o.y - 23, '+1 Flux crystal', '#8ffff0')
            sound('win')
            burst(o.x, o.y, '#7bfcff', 20)
          }
          break
        }
  }
  rounds = rounds.filter((r) => r.life > 0)
  for (let v of particles) {
    v.t -= dt
    v.x += v.dx * dt
    v.y += v.dy * dt
    if (!v.str) v.dy += dt * 84
  }
  particles = particles.filter((v) => v.t > 0)
  tendPets(dt, car)
  audioFrame(dt)
}
let dog = { k: 'pet', x: -34, y: 35, face: 1, a: 0 }

// Short click-to-walk routes avoid obstacles without interrupting manual controls.
let path = [],
  destination = null
function stopPath() {
  pathView = null
  path = []
  destination = null
}
function walkTo(pt, o) {
  stopPath()
  if (o && near(o, p.x, p.y) < 43) {
    interact(o)
    return
  }
  let range = o?.k === 'trader' ? 34 : o ? 21 : 7
  let distance = (a) => (o ? near(o, a.x, a.y) : dist(a, pt))
  const steps = pathFrom(p, distance, range)
  if (!steps) {
    say('Try an open path or use a bridge')
    return
  }
  path = steps
  destination = o || null
}
function pathFrom(start, distance, range) {
  let visited = new Set(),
    q = [{ x: start.x, y: start.y, g: 0, score: 0 }]
  for (let i = 0; i < 950 && q.length; i++) {
    let a = q.pop(),
      k = id(a.x, a.y)
    if (visited.has(k)) continue
    visited.add(k)
    if (distance(a) <= range) {
      let steps = []
      while (a.prev) {
        steps.unshift(a)
        a = a.prev
      }
      return steps
    }
    for (let [dx, dy] of [
      [-8, 0],
      [8, 0],
      [0, -8],
      [0, 8],
      [-8, -8],
      [-8, 8],
      [8, -8],
      [8, 8],
    ]) {
      let x = a.x + dx,
        y = a.y + dy
      if (visited.has(id(x, y)) || blocked(x, y) || blocked(a.x + dx / 2, a.y + dy / 2)) continue
      let b = { x, y, g: a.g + (dx && dy ? 11.32 : 8), prev: a }
      b.score = b.g + distance(b) * 1.38
      let l = 0,
        r = q.length
      while (l < r) {
        let j = (l + r) >> 1
        if (q[j].score > b.score) l = j + 1
        else r = j
      }
      q.splice(l, 0, b)
    }
  }
  return null
}
