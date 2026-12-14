// Side activities and home improvements
const arms = [
  ['Ranger rifle', 'A balanced all-rounder. Your first companion in the wild.', {}],
  [
    'Comet scattergun',
    'Five sparks in a short arc. Good for crowded towers.',
    { coin: 260, core: 3, ore: 5 },
  ],
  ['Prism carbine', 'Fast, bright pulses for the quick blue scouts.', { coin: 540, core: 7, ore: 6 }],
]
const fishNames = [
  ['Brook trout', 'Sunspot trout', 'Lantern trout', 'Verdant king'],
  ['Amber trout', 'Goldstripe trout', 'Moon barbel', 'Citrine king'],
  ['Glacier trout', 'Snowfin trout', 'Ghost trout', 'Ice queen'],
  ['Rust trout', 'Painted trout', 'Blood moon trout', 'Copper king'],
  ['Fir trout', 'Forest trout', 'Midnight trout', 'Emerald queen'],
]
const conditions = ['Day or night', 'Daylight', 'Night', 'Rare · any time']
function catchSpecies(b, z) {
  let name = fishNames[b][z],
    k = b * 4 + z
  S.catchLog ||= {}
  let first = !S.catchLog[k]
  S.catchLog[k] = (S.catchLog[k] || 0) + 1
  if (first) {
    inv.coin += 35
    inc('species', 1, 20)
    label(p.x, p.y - 31, 'New catch  +35', gold)
  }
  if (z === 3) {
    inv.coin += 100
    label(p.x, p.y - 45, 'Rare  +100', gold)
  }
  return name
}
function routeOffers() {
  let a = region(p.x, p.y)
  return [1, 2, 4].map((range, k) => {
    let d = (day() + k + a.i + a.j + 1228800) % 4,
      u = [1, 0, -1, 0][d],
      v = [0, 1, 0, -1][d]
    let i = a.i + range * u,
      j = a.j + range * v
    return {
      i,
      j,
      x: i * GRID,
      y: j * GRID,
      name: town(i, j),
      duration: [50, 65, 89][k],
      pay: [85, 170, 350][k],
      steps: range * GRID,
      direction: ['east', 'south', 'west', 'north'][d],
    }
  })
}
function startRoute(i) {
  if (S.route) return
  S.route = routeOffers()[i]
  S.route.end = S.time + S.route.duration
  S.way = { ...S.route }
  closeMenu()
  say('Drive to ' + S.route.name + ' before the clock runs out!')
}
function updateRoute() {
  if (!S.route) return
  let a = S.route,
    remain = ceil(a.end - S.time)
  if (remain <= 0) {
    S.route = null
    S.way = null
    say('Delivery expired  ·  Try another run at a mailbox')
    sound('bad')
  } else if (currentCar() && dist(p, a) < 100) {
    S.route = null
    S.way = null
    let bonus = max(0, remain * 2)
    inv.coin += a.pay + bonus
    inc('routes', 1, 65)
    say('Delivery complete  ·  +' + (a.pay + bonus) + ' crowns')
    sound('win')
    save()
  }
}
function routeMenu() {
  if (S.route)
    return card(
      'Delivery to ' + S.route.name,
      ceil(S.route.end - S.time) + 's left. Cross the town center in a vehicle. Faster deliveries pay extra.',
      btn('routepin', 'Mark destination', 'primary') + btn('abandon', 'Abandon run'),
    )
  let h = card(
    'Pinewater Express',
    'Drive through the target town before time runs out. The timer starts when you accept. Fast travel is unavailable while carrying a parcel.',
  )
  return (
    h +
    routeOffers()
      .map((o, i) =>
        row(
          ['box', 'car10', 'car20'][i],
          o.name,
          o.steps + ' steps ' + o.direction + ' · ' + o.duration + 's · ' + o.pay + ' crowns',
          btn('route:' + i, 'Accept', 'primary'),
        ),
      )
      .join('')
  )
}
const furniture = [
  ['wood', 'Oak flooring', 'Oak planks and cedar paneling.', { wood: 30, coin: 85 }],
  ['wheat', 'Woven rug', 'Adds a patterned rug in red and gold.', { wheat: 8, coin: 50 }],
  ['lamp', 'Hearth', 'A warm fire and a stone chimney.', { stone: 26, ore: 4, coin: 55 }],
  ['bush4', 'Window garden', 'A bright collection of wild berries.', { tomato: 5, carrot: 6, coin: 70 }],
  ['fish', 'Fishing trophy', 'A wall mount for a prize catch.', { fish: 7, coin: 90 }],
  ['core', 'Radio console', 'Tune in to broadcasts from home.', { core: 6, ore: 8, coin: 250 }],
]
function decor() {
  S.decor ||= {}
  return (S.decor[target.id] ||= [])
}
function extraMenu(m) {
  if (m === 'gear') {
    return (
      card(
        'Your collection',
        'Select a style for drone encounters. All three use the rounds in your bag. Tap the rifle slot twice to come back here.',
      ) +
      arms
        .map(([n, d, b], i) =>
          row(
            'gun',
            n,
            d + (!i || S.badges['gun' + i] ? '' : cost(b)),
            btn(
              'arm:' + i,
              (S.gunType || 0) === i ? 'Equipped' : !i || S.badges['gun' + i] ? 'Equip' : 'Unlock',
              'primary',
            ),
          ),
        )
        .join('')
    )
  }
  if (m === 'collection') {
    return (
      card(
        'River almanac',
        Object.keys(S.catchLog || {}).length +
          ' / 20 varieties found. Each first catch earns 35 crowns. All varieties can be cooked or sold as trout. Rain increases rare catches.',
      ) +
      fishNames
        .map(
          (l, b) =>
            '<h2>' +
            districts[b] +
            '</h2>' +
            l
              .map((n, i) =>
                row(
                  S.catchLog?.[b * 4 + i] ? 'trout' + (b * 4 + i) : 'fish',
                  S.catchLog?.[b * 4 + i] ? n : 'Unknown',
                  conditions[i] +
                    ' · ' +
                    (S.catchLog?.[b * 4 + i] || 0) +
                    ' caught' +
                    (Number.isFinite(S.fishBest?.[b * 4 + i])
                      ? ' · Best ' + S.fishBest[b * 4 + i] + ' cm'
                      : ''),
                ),
              )
              .join(''),
        )
        .join('')
    )
  }
  if (m === 'routes') return routeMenu()
  if (m === 'decor')
    return (
      '<p>Close the menu to see your new furnishings in this room.</p>' +
      furniture
        .map(([ic, n, d, b], i) =>
          row(
            ic,
            n,
            d + (decor().includes(i) ? '' : cost(b)),
            decor().includes(i) ? '<strong>Installed</strong>' : btn('furnish:' + i, 'Add'),
          ),
        )
        .join('') +
      btn('home', 'Back home')
    )
  return ''
}
function extraAction(k, v, i) {
  if (k === 'arm') {
    if (i && !S.badges['gun' + i] && !spend(arms[i][2])) return true
    S.badges['gun' + i] = true
    S.gunType = i
    slot = 2
    fishing = null
    ghost = null
    closeMenu()
    say(arms[i][0] + ' equipped')
    return true
  }
  if (k === 'route') {
    startRoute(i)
    return true
  }
  if (k === 'routepin') {
    setWay(S.route.x, S.route.y, S.route.name)
    return true
  }
  if (k === 'abandon') {
    S.route = null
    S.way = null
    say('Parcel returned')
  }
  if (k === 'furnish' && !decor().includes(i) && spend(furniture[i][3])) {
    decor().push(i)
    inc('furniture', 1, 35)
    sound('win')
    openMenu('decor')
    save()
    return true
  }
  return false
}
