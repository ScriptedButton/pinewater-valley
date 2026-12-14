// Each cast offers two visible targets. Roll the rare slot once per cast.
// Calm time, run time, seconds of reeling needed, vertical travel.
const swimming = [
  [2.2, 0.85, 3.7, 8],
  [1.45, 0.76, 4.3, 15],
  [1.95, 1.12, 4.7, 22],
  [1.3, 0.95, 5.4, 26],
]
function catchFish() {
  if (fishing) return
  if (abs(p.x - river(p.y, round((p.x - 194) / GRID))) - width(p.y) > 54 || insideBuilding()) {
    say('Stand on a bridge or close to a riverbank')
    return
  }
  stopPath()
  if (typeof release === 'function') release()
  // Closing the panel cannot reroll a school. It changes with time or a catch.
  const school = floor(S.time / 30),
    spot = region(p.x, p.y).b + 5 * stat('fish')
  const rare = hash(spot, school, 443) < 0.05 + up('angler') * 0.025 + (raining() ? 0.08 : 0)
  const targets = [0, rare ? 3 : night > 0.5 ? 2 : 1]
  if (hash(spot, school, 444) < 0.5) targets.reverse()
  fishing = {
    b: region(p.x, p.y).b,
    targets,
    depth: 0,
    phase: 'choose',
    t: 0,
    held: false,
    progress: 0,
    strain: 0,
    running: false,
    clock: 0,
    slack: 0,
  }
  sound('water')
  updateBar()
}
function finishCast() {
  fishing = null
  updateBar()
}
function changeDepth(key) {
  let f = fishing
  if (f?.phase !== 'choose') return
  f.depth = key === 'arrowup' ? 0 : key === 'arrowdown' ? 1 : 1 - f.depth
  sound('water')
}
function reelDown() {
  let f = fishing
  if (!f || mode) return
  if (f.phase === 'landed' || f.phase === 'lost') {
    finishCast()
    catchFish()
    return
  }
  if (f.phase === 'choose') {
    f.phase = 'bite'
    f.clock = 0.78
    f.startX = fishPosition(f, f.depth).x
    sound('water')
  }
  f.held = true
}
function advanceFishing(dt) {
  let f = fishing
  f.t += dt
  if (f.phase !== 'bite' && f.phase !== 'fight') return
  let z = f.targets[f.depth],
    [calm, run, effort] = swimming[z]
  f.clock -= dt
  if (f.phase === 'bite') {
    if (f.clock <= 0) {
      f.phase = 'fight'
      f.clock = calm
      sound('pluck')
    }
    return
  }
  if (f.clock <= 0) {
    f.running = !f.running
    f.clock = (f.running ? run : calm) * (0.86 + Math.random() * 0.28)
    if (f.running) sound('water')
  }
  // Releasing through a run gives up a little distance but unloads the rod.
  const strength = fishingWindow() / 0.106
  f.strain = clamp(f.strain + dt * (f.held ? (f.running ? 1.23 : 0.31 + z * 0.042) / strength : -1.08), 0, 1)
  f.slack = f.held ? 0 : f.slack + (f.running ? 0 : dt)
  if (f.strain >= 1 || f.slack > 5) {
    f.phase = 'lost'
    f.result =
      f.strain >= 1 ? 'Line snapped! Release sooner on runs.' : 'Hook slipped! Reel during calm water.'
    sound('bad')
    return
  }
  f.progress = clamp(
    f.progress + dt * (f.running ? -0.047 : f.held ? 1 / effort : f.slack > 1 ? -0.065 : 0),
    0,
    1,
  )
  if (f.progress < 1) return
  f.phase = 'landed'
  const k = f.b * 4 + z,
    first = !S.catchLog?.[k]
  f.size = round(18 + z * 11 + Math.random() * (21 + 6 * z))
  if (!S.fishBest || typeof S.fishBest !== 'object') S.fishBest = {}
  const best = S.fishBest[k] || 0
  S.fishBest[k] = max(best, f.size)
  let n = 1 + floor(Math.random() * (1 + up('angler')))
  inc('fish', n, 16)
  inv.fish += n
  catchSpecies(f.b, z)
  let coins = (first ? 35 : 0) + (z === 3 ? 100 : 0)
  f.result = [
    first ? 'New species' : f.size > best ? 'Personal best' : 'Landed',
    '+' + n + ' trout',
    coins ? '+' + coins + ' crowns' : '',
    Math.random() < 0.15 + up('angler') * 0.1 ? reward({ core: 1 }) : '',
  ]
    .filter(Boolean)
    .join(' · ')
  sound('win')
  save()
}
function fishPosition(f, d) {
  return { x: 202 + sin(f.t * 1.45 + d * 4) * 30, y: 65 + d * 42 + sin(f.t * 2 + d) * 4 }
}

// District colors, then markings by species. These same sprites go in the log.
const scalesByRiver = [
  ['#46a590', '#ff9344', '#665fc6', '#51cf77'],
  ['#e5823b', '#f4bd34', '#5769a7', '#ff9c24'],
  ['#56b5e4', '#89dfd9', '#a4a2e6', '#5bdafe'],
  ['#cc5b42', '#ee7393', '#923669', '#ee8247'],
  ['#57976d', '#94cb4c', '#414580', '#1ed8a4'],
]
function troutArt(b, z, beat) {
  let key = 'trout' + (4 * b + z) + (beat ? 'kick' : '')
  sprite(key, 44, 26, () => {
    let hue = scalesByRiver[b][z],
      fin = z === 2 ? '#9befff' : z === 3 ? '#ffd453' : '#ff8962',
      edge = '#101f3b'
    // forked tail and dorsal
    for (let i = 0; i < 10; i++) {
      let h = 2 + floor(i * 0.62),
        cy = 14 + (beat ? 1 : -1) * floor(i * 0.31)
      box(32 + i, cy - h, 1, 2 * h + 1, edge)
      if (i < 9) box(32 + i, cy - h + 1, 1, 2 * h - 1, fin)
      if (i > 4) box(32 + i, cy - 1, 1, 3, hue)
    }
    for (let i = 0; i < 11; i++) line(14 + i, 9, 18 + i, 3 + floor(i / 3), i === 0 || i === 10 ? edge : fin)
    oval(18, 14, 16, 8, edge)
    oval(18, 14, 15, 7, hue)
    oval(17, 17, 13, 4, '#ffdb94')
    oval(16, 18, 11, 2, '#fff6d4')
    box(10, 8, 14, 1, '#ffffffa0')
    for (let i = 0; i < 4; i++) {
      let x = 15 + i * 4
      if (z === 1) line(x, 9, x + 2, 14, white, 2)
      else if (z === 2) box(x, 12 + sin(i * 3.6) * 2, 2, 2, fin)
      else {
        box(x, 10 + (i % 2), 2, 2, edge)
        box(x + 1, 14, 2, 1, z === 3 ? gold : '#ee5144')
      }
    }
    if (z === 3) {
      border(6, 3, 10, 4, gold, edge)
      for (let i = 0; i < 3; i++) box(6 + i * 4, 1, 2, 4, gold)
      box(10, 4, 2, 2, '#e45356')
    }
    oval(9, 13, 3, 3, white)
    oval(8, 13, 2, 2, edge)
    box(7, 12, 1, 1, 'white')
    box(3, 16, 4, 1, edge)
    line(13, 13, 14, 16, edge)
    oval(19, beat ? 18 : 16, 4, 2, edge)
    oval(19, beat ? 18 : 16, 3, 1, fin)
  })
}
for (let b = 0; b < 5; b++) for (let z = 0; z < 4; z++) for (let a = 0; a < 2; a++) troutArt(b, z, a)
function riverShoals() {
  const i = round((p.x - 194) / GRID)
  for (let j = floor(camY / 64); j <= (camY + worldH) / 64 + 1; j++) {
    let t = elapsed * 0.62 + j * 11,
      y = j * 64 + sin(t) * 18,
      x = river(y, i) + sin(t * 0.72) * 12
    if (x < camX - 15 || x > camX + worldW + 15 || abs(y - roadY(x, round(y / GRID))) < 33) continue
    c.save()
    c.translate(round(x), round(y))
    c.scale(cos(t * 0.72) > 0 ? -1 : 1, 1)
    c.globalAlpha = 0.8
    oval(1, 2, 8, 3, '#145476')
    draw('trout' + (4 * region(x, y).b + (j & 1)) + (sin(t * 12) > 0 ? 'kick' : ''), 0, 5, 0.41)
    box(4, -5, 5, 1, '#b4fff7')
    c.restore()
  }
}

// 288 × 144 river cross-section. Seeded scenery never consumes gameplay RNG.
function drawPool(f) {
  let t = f.t,
    dark = night > 0.5,
    r = rng(171 + f.b)
  box(0, 0, 288, 40, dark ? '#343660' : raining() ? '#7999ad' : '#82d5e8')
  oval(212, 14, 10, 10, dark ? '#fff6cb' : '#fff4ae')
  for (let i = 0; i < 30; i++) box(r() * 288, r() * 22, dark ? 1 : 5 + r() * 22, dark ? 1 : 2, '#fffede87')
  for (let layer = 0; layer < 2; layer++) {
    let col = (dark ? ['#354675', '#223059'] : ['#69a4b8', '#398899'])[layer]
    for (let x = 0; x < 288; x++) {
      let y = round(18 + layer * 10 + 6 * sin(x * 0.055 + layer * 2) + 3 * sin(x * 0.15) + r() * 2)
      box(x, y, 1, 40 - y, col)
    }
  }
  for (let i = 0; i < 80; i++) {
    let x = r() * 288,
      h = 4 + r() * 13 + 8 * cos(x * 0.045)
    for (let j = 0; j < h; j++) {
      let w = floor(((j % 6) + j) * 0.21)
      box(x - w, 37 - h + j, 2 * w + 1, 1, dark ? '#122746' : i % 2 ? '#195164' : '#246863')
    }
  }
  for (let y = 36; y < 144; y += 3) {
    let a = (144 - y) / 108
    box(
      0,
      y,
      288,
      3,
      'rgb(' +
        round(12 + 9 * a) +
        ',' +
        round(40 + a * (dark ? 70 : 145)) +
        ',' +
        round(74 + a * (dark ? 70 : 116)) +
        ')',
    )
    for (let j = 0; j < 5; j++) box(r() * 288 + sin(t + y) * 3, y, r() * 17, 1, '#beffff10')
  }
  for (let i = 0; i < 8; i++) {
    let x = round(r() * 310 + sin(t + i) * 6)
    for (let y = 38; y < 133; y++) box(x - y * 0.46, y, i % 2 ? 5 : 16, 1, '#aafff112')
  }
  for (let i = 0; i < 75; i++)
    box((r() * 288 + t * 4) % 288, 37 + r() * 5, 2 + r() * 15, 1, i % 3 ? '#acfff385' : '#eefff9')
  if (raining())
    for (let i = 0; i < 42; i++) {
      let x = r() * 288,
        y = (r() * 40 + t * 67) % 40
      line(x, y, x - 1, y + 4, '#ddffffa0')
    }
  for (let i = 0; i < 65; i++) {
    let x = r() * 288,
      y = 143 - r() * 8 - 14 * (abs(x - 144) / 144) ** 5
    oval(x, y, 12, 8, '#102442')
    oval(x, y - 2, 9, 5, '#28516a')
    oval(x - 2, y - 5, 6, 2, '#447689')
  }
  for (let i = 0; i < 56; i++) {
    let x = r() * 288,
      h = r() * 15 + 30 * (abs(x - 144) / 144) ** 4
    for (let y = 0; y < h; y++)
      box(x + sin(y * 0.28 + t + i) * y * 0.14, 143 - y, 2, 1, i % 2 ? '#15897b' : '#0b4855')
  }
  for (let i = 0; i < 30; i++) {
    let x = r() * 288 + sin(i + t) * 3,
      y = 135 - ((r() * 95 + t * 8) % 94)
    if (i % 4) box(x, y, 1, 1, '#edffffaa')
    else border(x, y, 3, 3, '#146387', '#9af2ed')
  }
  for (let i = 0; i < 6; i++) {
    let x = 288 - ((t * 11 + i * 11) % 300),
      y = 83 + sin(i * 4 + t) * 6
    oval(x, y, 4, 2, '#155673')
    box(x + 4, y - 2, 2, 5, '#155673')
  }
  for (let x of [7, 36]) {
    border(x, 26, 8, 63, '#713e38', ink)
    box(x + 1, 28, 2, 58, '#aa6141')
    box(x, 40, 8, 49, '#06476d88')
  }
  for (let i = 0; i < 5; i++) border(i * 10, 30, 11, 6, '#e8a856', ink)
  line(28, 30, 62, 8, ink, 3)
  line(28, 30, 62, 8, '#ffc968')
  line(63, 9, 84, 13, '#ffd696', 2)
}
function paintFishing() {
  let f = fishing,
    d = f.depth,
    z = f.targets[d],
    fight = f.phase === 'fight',
    choose = f.phase === 'choose',
    won = f.phase === 'landed',
    lost = f.phase === 'lost',
    over = won || lost
  let soon = fight && !f.running && f.clock < 0.32
  let warning = fight && (soon || f.running || f.strain > 0.72),
    t = f.t
  let x = 142,
    y = 65 + d * 42
  if (fight) {
    x = 142 - 105 * f.progress + sin(t * 6) * (f.running ? 11 : 3)
    y += (83 - y) * min(1, f.progress * 3) + sin(t * (3 + z * 0.45)) * swimming[z][3] * min(1, f.progress * 5)
  }
  let old = c
  try {
    c = $('pool').getContext('2d')
    c.imageSmoothingEnabled = false
    drawPool(f)
    if (!over) {
      let col = warning ? '#ff794b' : '#fff9c9'
      line(84, 13, x, 38, col)
      line(x, 38, x, y, col)
      border(x - 3, 33 + sin(t * 6), 7, 10, '#fff8de', ink)
      box(x - 2, 34 + sin(t * 6), 5, 4, '#ff5144')
      oval(x, y, 4, 4, ink)
      oval(x, y, 3, 3, gold)
      box(x - 1, y - 2, 2, 2, white)
      if (choose) {
        for (let i = 0; i < 2; i++) line(x - 16, y, x - 22, y + (i ? 5 : -5), white, 2)
      }
    }
    for (let j = 0; j < 2; j++) {
      let a = f.targets[j],
        pos = fishPosition(f, j),
        s = a === 3 ? 1.34 : 1.1
      if (j !== d && !choose) {
        if (f.phase !== 'bite') continue
        pos.x += (0.78 - f.clock) * 205
      }
      if (j === d && !choose) {
        if (f.phase === 'bite') pos.x = x + 21 * s + ((f.startX - x - 21 * s) * f.clock) / 0.78
        else pos.x = won ? 144 : lost ? 340 : x + 21 * s
        pos.y = y
        if (won) {
          pos.y = 85 + sin(t * 3) * 3
          s = 2.6
        }
      }
      let key = 'trout' + (f.b * 4 + a) + (sin(t * (f.running ? 24 : 9)) > 0 ? 'kick' : '')
      let X = pos.x,
        Y = pos.y

      oval(X, Y + 11 * s, 18 * s, 2, '#07254066')
      if (a === 3 || won)
        for (let i = 0; i < 8; i++) {
          let u = X + cos(i * 2 + t) * 28 * s,
            v = Y + sin(i * 2 + t) * 15 * s
          box(u - 1, v, 3, 1, white)
          box(u, v - 1, 1, 3, gold)
        }
      draw(key, X, Y + 13 * s, s)
      if (j === d && fight && (soon || f.running)) {
        border(X - 2, Y - 26, 6, 10, gold, ink)
        border(X - 2, Y - 15, 6, 5, gold, ink)
        for (let i = 0; i < 6; i++)
          box(X + 24 + ((t * 66 + i * 6) % 35), Y + sin(i * 5) * 10, 7, 1, '#ffffffbc')
      }
    }
  } finally {
    c = old
  }
  setText(
    'fishName',
    (z === 3 ? '★ ' : '') +
      fishNames[f.b][z] +
      (won ? ' · ' + f.size + ' cm' : choose ? (d ? ' · Deep' : ' · Shallow') : ''),
  )
  setText(
    'fishCue',
    over
      ? f.result
      : choose
        ? 'Choose a depth, then hold to hook'
        : f.phase === 'bite'
          ? 'Taking the bait…'
          : f.running
            ? 'Fish running! Let go'
            : soon
              ? 'Run coming! Let go'
              : warning
                ? 'High tension! Let go'
                : f.slack > 2
                  ? 'Reel now! Hook slipping'
                  : f.held
                    ? 'Reeling · Release when the fish runs'
                    : 'Hold to reel',
  )
  $('strain').style.width = round(f.strain * 100) + '%'
  $('strain').style.background = warning ? '#ff7659' : f.strain > 0.48 ? '#ffca58' : '#59dda2'
  $('fishCue').style.color = warning ? '#ffae80' : ''
  $('fishMeter').hidden = over
  setText('lineOut', ((1 - f.progress) * 12).toFixed(1) + ' m')
  $('depth').hidden = !choose
  setText('depth', d ? '↑ Shallow' : '↓ Deep')
  setText(
    'wind',
    over
      ? 'Cast again'
      : warning
        ? 'Release'
        : (choose ? 'Hold to hook' : 'Hold to reel') + (isTouch() ? '' : ' · Space'),
  )
  $('wind').classList.toggle('danger', warning)
}
