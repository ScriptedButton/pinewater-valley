// Every harvest yields food plus a cutting. Trading or upgrading a cutting
// never takes produce that was saved for cooking or a town contract.
const ranks = [
  [0, 'Apprentice'],
  [32, 'Hedge mage'],
  [90, 'Spellweaver'],
  [175, 'Stargazer'],
  [300, 'Enchanter'],
  [500, 'Archmage'],
]
const grades = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Astral']
const gradeColors = ['#e4dac6', '#97ee89', '#69d5ff', '#cf9dff', '#ffce56', '#ff91ab', '#8cfff0']
const gradeName = (n) => grades[n] || 'Astral +' + (n - 6)
const gradeColor = (n) => gradeColors[min(n, 6)]
const cropName = (i) => goods[crops[i]]
const pairKey = (a, b) => min(a, b) * 4 + max(a, b)
const grafts = {
  1: 'Sunspindle',
  2: 'Lanternheart',
  3: 'Foxfire',
  6: 'Harvest moon',
  7: 'Amber quill',
  11: 'Coachroot',
}
const branches = ['Bounty', 'Bloom', 'Prism']
const stars = ['The Lantern', 'The Kite', 'The Heron', 'The Spindle', 'The Crown', 'The North Wind']
function newMagic() {
  return {
    xp: 0,
    mana: 60,
    dust: 0,
    spell: 0,
    wand: 0,
    kettle: 0,
    well: 0,
    crops: crops.map(() => ({ levels: [0, 0, 0], cuttings: {}, best: -1, roots: 0, count: 0 })),
    sky: 0,
    path: [],
    bonds: {},
    stock: Array(6).fill(0),
    friends: {},
    lesson: 0,
  }
}
function magic() {
  return (S.magic ||= newMagic())
}
function validMagic(m) {
  if (m === undefined) return true // worlds from before the grimoire
  const nat = (n) => Number.isSafeInteger(n) && n >= 0
  const list = (a, n, f) => Array.isArray(a) && a.length === n && a.every(f)
  const book = (x) => x && typeof x === 'object' && !Array.isArray(x)
  return (
    book(m) &&
    [m.xp, m.dust, m.spell, m.wand, m.kettle, m.well, m.sky, m.lesson].every(nat) &&
    Math.max(m.wand, m.kettle, m.well) <= 5 &&
    m.spell < spells.length &&
    m.lesson <= lessons.length &&
    Number.isFinite(m.mana) &&
    m.mana >= 0 &&
    list(m.stock, brews.length, nat) &&
    list(
      m.crops,
      4,
      (q) =>
        book(q) &&
        list(q.levels, 3, nat) &&
        nat(q.count) &&
        nat(q.roots) &&
        Number.isSafeInteger(q.best) &&
        q.best >= -1 &&
        book(q.cuttings) &&
        Object.entries(q.cuttings).every(([g, n]) => /^\d+$/.test(g) && nat(+g) && nat(n)),
    ) &&
    Array.isArray(m.path) &&
    m.path.length < 4 &&
    new Set(m.path).size === m.path.length &&
    m.path.every((i) => nat(i) && i < 4) &&
    book(m.bonds) &&
    Object.values(m.bonds).every(nat) &&
    book(m.friends) &&
    Object.values(m.friends).every(
      (f) =>
        book(f) &&
        [f.trust, f.asked, f.attempts, f.sales, f.talk, f.lines].every(nat) &&
        Number.isFinite(f.until) &&
        (f.effect === -1 || (nat(f.effect) && f.effect < brews.length)),
    )
  )
}
const wizardRank = () => ranks.filter(([xp]) => magic().xp >= xp).length
const maxMana = () => 60 + 10 * (wizardRank() - 1) + 15 * magic().well
function study(xp, dust = 0) {
  let m = magic(),
    old = wizardRank()
  m.xp += xp
  m.dust += dust
  if (wizardRank() > old) {
    m.mana = maxMana()
    sound('win')
    say('Wizard rank ' + wizardRank() + '  ·  ' + ranks[wizardRank() - 1][1] + '  ·  New magic!')
  }
}
function growth(i) {
  return (
    (1 + 0.24 * up('farm')) *
    (season() === 0 ? 1.12 : season() === 3 ? 0.85 : 1) *
    (1 + 0.15 * magic().crops[i].levels[1])
  )
}
function neighbours(o) {
  let best = 0,
    partner = -1
  for (let a of S.built) {
    if (a.k !== 'plot' || a.crop == null || a.crop === o.crop || dist(o, a) > 21) continue
    let power = magic().bonds[pairKey(o.crop, a.crop)] || 0
    if (partner < 0 || power > best) {
      best = power
      partner = a.crop
    }
  }
  return { partner, best }
}
function baseGrade(i) {
  let [bounty, speed, prism] = magic().crops[i].levels
  return floor(prism / 3) + floor((bounty + speed + prism) / 12)
}
function cuttingInfo(o) {
  let i = o.crop,
    q = magic().crops[i],
    { partner, best } = neighbours(o)
  let grade = baseGrade(i) + (o.charm || 0) + (best ? 1 + floor(best / 4) : 0)
  let luck =
    0.18 + (o.wet ? 0.18 : 0) + (partner >= 0 ? 0.16 : 0) + (q.levels[2] % 3) * 0.13 + (raining() ? 0.08 : 0)
  let roll = hash(round(o.x), round(o.y), 7001 + (o.sown || 0) * 7 + i)
  // A single seeded roll, with progressively smaller tails for exceptional crops.
  for (let j = 0; j < 5 && roll < luck; j++) {
    grade++
    luck *= 0.24
  }
  return { grade: max(grade, o.echo || 0), best, partner }
}
function addCutting(i, g, n = 1) {
  let q = magic().crops[i]
  q.cuttings[g] = (q.cuttings[g] || 0) + n
  q.best = max(g, q.best)
}
function harvestMagic(o, quiet = false, info = cuttingInfo(o), granted = false) {
  if (onlineFarm && !granted) {
    const plot = { ...o }
    onlineFarm.rewards.set(id(o.x, o.y), () => harvestMagic(plot, quiet, info, true))
    o.crop = null
    o.grow = o.wet = 0
    delete o.sown
    delete o.echo
    delete o.charm
    return info.grade
  }
  let n = (S.built.some((a) => a.k === 'barn' && dist(a, o) < 180) ? 2 : 1) * (1 + floor(level() / 6))
  let i = o.crop,
    k = crops[i],
    q = magic().crops[i],
    { grade: g, best, partner } = info
  n += q.levels[0] + q.roots + floor(g / 3)
  inv[k] += n
  q.count++
  inv.seed += Math.random() < (keepsake(5) ? 0.65 : 0.4) ? 1 : 0
  addCutting(i, g)
  let dust = 1 + g + best + floor(q.levels[1] / 3)
  let name = best ? grafts[pairKey(i, partner)] : cropName(i)
  if (!quiet) {
    label(o.x, o.y - 18, '+' + n + ' ' + cropName(i), gradeColor(g))
    say(gradeName(g) + ' ' + name + ' cutting  ·  +' + dust + ' stardust')
    sound(g >= 3 ? 'win' : 'pluck')
  }
  study(2 + min(g, 6), dust)
  inc('harvest', 1, 7)
  o.crop = null
  o.grow = 0
  o.wet = 0
  delete o.charm
  delete o.echo
  delete o.sown
  burst(o.x, o.y - 7, gradeColor(g), quiet ? 3 : 10)
  return g
}
function nextBranch(i, j) {
  let lv = magic().crops[i].levels[j]
  return { dust: 3 + lv * 3, crowns: 6 + lv * 5 }
}
function payMagic({ dust, crowns }) {
  if (magic().dust < dust || inv.coin < crowns) return false
  magic().dust -= dust
  inv.coin -= crowns
  return true
}
function improveCrop(i, j) {
  if (!payMagic(nextBranch(i, j))) return false
  magic().crops[i].levels[j]++
  study(6)
  inc('cultivation', 1, 5)
  sound('win')
  return true
}
const cuttingWorth = (i, g) => prices[i] * (g + 1) * (g + 1)
function useCutting(i, g, fuse) {
  let q = magic().crops[i],
    n = fuse ? 3 : 1
  if (!(q.cuttings[g] >= n)) return false
  q.cuttings[g] -= n
  if (fuse) {
    addCutting(i, g + 1)
    study(5)
    say('Grown into ' + gradeName(g + 1) + ' ' + cropName(i))
  } else {
    let pay = cuttingWorth(i, g)
    inv.coin += pay
    inc('sales', pay, 2)
    say('+' + pay + ' crowns')
  }
  sound('pluck')
  return true
}
// Players draw the chain themselves. The first star crowns a crop, and
// every consecutive pair becomes a permanent companion planting.
function starNeed(i) {
  let sky = magic().sky
  return 1 + floor(sky / 2) + ((i + floor(hash(sky, 40, 92) * 4)) % 4 < 1 + (sky % 2) ? 1 : 0)
}
const gradesHeld = (i) =>
  Object.keys(magic().crops[i].cuttings)
    .map(Number)
    .filter((g) => magic().crops[i].cuttings[g] > 0)
    .sort((a, b) => a - b)
const starCost = (i) => gradesHeld(i).find((g) => g >= starNeed(i))
function lightStar(i, g) {
  let m = magic()
  if (wizardRank() < 4 || m.path.includes(i) || g == null || starCost(i) !== g) return false
  m.crops[i].cuttings[g]--
  m.path.push(i)
  if (m.path.length === 4) {
    let root = m.path[0]
    m.crops[root].roots++
    for (let j = 1; j < 4; j++) {
      let k = pairKey(m.path[j - 1], m.path[j])
      m.bonds[k] = (m.bonds[k] || 0) + 1
    }
    m.sky++
    m.path = []
    let pay = 120 + 40 * m.sky
    inv.coin += pay
    study(50, 18 + 4 * m.sky)
    inc('skies', 1, 100)
    say(cropName(root) + ' crowned!  ·  +' + pay + ' crowns  ·  Three grafts strengthened')
    sound('win')
  } else sound('magic')
  return true
}
const spells = [
  ['Springtide', 1, 14, 'Water growing crops nearby and advance growth by 45 seconds.', '#79eaff'],
  [
    'Moonkiss',
    1,
    20,
    'Raise the rarity of the nearest unblessed crops by one tier, even when ripe.',
    '#e4a5ff',
  ],
  ['Hearthstep', 2, 24, 'Return to your home from anywhere on foot. Finish deliveries first.', '#ffad60'],
  [
    'Seedfall',
    3,
    18,
    'Sow empty plots nearby with your selected crop and water them. Uses one seed per plot.',
    '#a9f682',
  ],
  [
    'Reaping wind',
    4,
    28,
    'Harvest a whole patch at once. All companion bonuses count before the first plant is picked.',
    '#ffdf68',
  ],
  [
    'Starburst',
    5,
    48,
    'Ripen growing crops instantly and bless them by two tiers. Replaces Moonkiss.',
    '#99fff0',
  ],
  [
    'Mirrorbloom',
    6,
    55,
    'Copy the best natural or blessed ripe grade nearby to weaker ripe crops of other species. Copies cannot be a source.',
    '#ff98d7',
  ],
]
function spellLimit(i) {
  return (
    [25, 3, 1, 12, 12, 4, 3][i] + magic().wand * [5, 1, 0, 3, 3, 1, 1][i] + (i === 1 && keepsake(0) ? 2 : 0)
  )
}
function spellTargets(i) {
  let eligible = S.built
    .filter((o) => {
      if (o.k !== 'plot' || dist(p, o) > 105 + 10 * magic().wand) return false
      if (i === 3) return o.crop == null
      if (o.crop == null) return false
      if (i === 1) return !o.charm && !o.echo
      return i === 4 || i === 6 ? o.grow >= times[o.crop] : o.grow < times[o.crop]
    })
    .sort((a, b) => dist(a, p) - dist(b, p))
  if (i === 6) return eligible
  return eligible.slice(0, i === 3 ? min(inv.seed, spellLimit(i)) : spellLimit(i))
}
function cast(i) {
  let m = magic(),
    s = spells[i]
  if (!s || wizardRank() < s[1]) return false
  let fail = (msg) => {
    say(msg)
    return false
  }
  if (currentCar()) return fail('Park before casting')
  if (m.mana < s[2]) return fail('Need ' + s[2] + ' mana  ·  Rest or let it recharge')
  if (i === 2 && S.route) return fail('Finish the delivery before using Hearthstep')
  if (i !== 2 && insideBuilding()) return fail('Step outside to enchant the fields')
  let plots = i === 2 ? [] : spellTargets(i),
    mirrorGrade = 0
  if (i === 6) {
    let choices = plots.map((o) => ({ o, grade: cuttingInfo(o).grade }))
    let donor = choices.filter((x) => !x.o.echo).sort((a, b) => b.grade - a.grade)[0]
    mirrorGrade = donor?.grade || 0
    plots = choices
      .filter((x) => x.grade < mirrorGrade && x.o.crop !== donor.o.crop)
      .slice(0, spellLimit(i))
      .map((x) => x.o)
    if (!plots.length) return fail('Find two different ripe crops of unequal rarity')
  }
  if (i !== 2 && !plots.length)
    return fail(
      [
        'Find growing crops',
        'Find unblessed crops',
        '',
        inv.seed ? 'Find empty plots' : 'Find a seed seller',
        'Find ripe crops',
        'Find growing crops',
      ][i] + ' nearby',
    )
  stopPath()
  ghost = null
  fishing = null
  hold = false
  S.tutorial = false
  if (mode) closeMenu()
  m.spell = i
  m.mana -= s[2]
  if (slot === 4) slot = 0
  let message = s[0]
  if (i === 2) {
    Object.assign(p, S.spawn)
    rounds = []
    damage = 2
    loadScene()
    nudgeToFreeGround()
  } else {
    let qualities = i === 4 ? plots.map(cuttingInfo) : [],
      top = 0
    for (let [j, o] of plots.entries()) {
      if (i === 0) {
        o.wet = 1
        if (onlineFarm) o.boost = true
        o.grow += 45 + 10 * m.wand
      }
      if (i === 1) o.charm = 1
      if (i === 3) {
        inv.seed--
        o.crop = S.seedType
        o.sown = stat('plant') + 1
        o.grow = 0
        o.wet = 1
        inc('plant', 1, 4)
      }
      if (i === 4) top = max(top, harvestMagic(o, true, qualities[j]))
      if (i === 6) o.echo = mirrorGrade
      if (i === 5) {
        o.grow = times[o.crop]
        o.charm = 2
      }
      burst(o.x, o.y, s[4], 6)
    }
    message += '  ·  ' + plots.length + ' plots' + (i === 4 ? '  ·  Best ' + gradeName(top) : '')
  }
  flash = 0.26
  wait = 0.22
  burst(p.x, p.y, s[4], 18)
  inc('spells', 1, 4)
  say(message)
  study(8)
  sound('magic')
  updateBar()
  save()
  return true
}
const arcaneTools = [
  ['wand', 'Rowan wand', '+10 reach and more plots per field spell. Springtide adds 10 seconds.'],
  ['well', 'Mana crystal', '+15 maximum mana and faster regeneration.'],
  ['kettle', 'Copper cauldron', 'Earn 15% more per potion and extend its effect by 5 seconds.'],
]
function arcaneCost(key) {
  let lv = magic()[key]
  return { dust: 6 + lv * 8, crowns: 25 + lv * 30 }
}
function improveTool(i) {
  let key = arcaneTools[i][0],
    m = magic()
  if (m[key] >= 5 || !payMagic(arcaneCost(key))) return false
  m[key]++
  if (key === 'well') m.mana = maxMana()
  study(8)
  sound('win')
  return true
}
function recharge(dt) {
  if (keepsake(3) && (localHour() >= 19 || localHour() < 6)) dt *= 2
  let m = magic()
  m.mana = min(maxMana(), m.mana + dt * (0.64 + 0.16 * m.well))
}
