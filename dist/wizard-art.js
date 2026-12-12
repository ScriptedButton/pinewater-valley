// Native, low-resolution art for the field grimoire.
const amethyst = '#bb87ff',
  rune = '#96fff7'
function glint(x, y, col = white) {
  box(x - 2, y, 5, 1, col)
  box(x, y - 2, 1, 5, col)
  box(x, y, 1, 1, white)
}
icon('grimoire', () => {
  border(2, 4, 18, 19, '#582f71')
  border(3, 3, 17, 17, '#ffe399')
  border(2, 1, 18, 17, '#ae81ed')
  box(4, 3, 14, 13, '#663fa9')
  box(5, 2, 1, 15, '#cf93ff')
  for (let y of [3, 13]) box(2, y, 4, 2, gold)
  oval(12, 9, 4, 5, '#392663')
  oval(12, 9, 3, 4, gold)
  oval(12, 9, 2, 3, '#58e5eb')
  box(11, 7, 2, 2, white)
  box(14, 18, 3, 5, '#df4968')
  glint(19, 4)
  glint(20, 12, rune)
})
icon('mana', () => {
  for (let i = -8; i <= 8; i++) {
    let w = 7 - floor(abs(i) * 0.75)
    box(12 - w, 12 + i, w * 2 + 1, 1, ink)
    box(13 - w, 12 + i, 2 * w - 1, 1, i < 0 ? '#ab7af4' : '#8a55da')
  }
  glint(11, 9)
})
for (let [i, b] of brews.entries())
  icon('bottle' + i, () => {
    const col = b[7]
    border(9, 1, 7, 7, '#b05f37')
    box(10, 2, 5, 2, '#f4b25d')
    border(8, 5, 9, 6, '#b0e6fd')
    oval(12, 15, 8, 7, ink)
    oval(12, 15, 7, 6, '#b8dcff')
    box(9, 7, 7, 5, '#757eaa')
    oval(12, 15, 6, 5, '#414265')
    oval(12, 16, 6, 4, col)
    box(7, 13, 11, 3, col)
    box(8, 12, 9, 1, white)
    box(9, 11, 2, 5, white)
    box(13, 17, 2, 1, '#fff8d8')
    glint(19, 5, col)
  })
for (let [i, s] of spells.entries())
  icon('spell' + i, () => {
    let col = s[4]
    oval(12, 12, 10, 10, ink)
    oval(12, 12, 9, 9, col)
    oval(12, 12, 8, 8, '#43376d')
    if (i === 0) {
      for (let k of [7, 11, 15]) line(k + 1, 12, k - 1, 16, col, 2)
      oval(11, 9, 6, 2, white)
      oval(13, 7, 3, 2, white)
    }
    if (i === 1) {
      oval(11, 12, 6, 6, col)
      oval(14, 10, 5, 5, '#43376d')
      glint(15, 9)
    }
    if (i === 2) {
      border(7, 10, 10, 7, col)
      for (let j = 0; j < 6; j++) box(6 + j, 11 - j, 12 - j * 2, 1, white)
      box(11, 13, 2, 4, ink)
    }
    if (i === 3) {
      box(11, 11, 2, 7, white)
      oval(8, 10, 3, 2, col)
      oval(15, 8, 3, 3, col)
      line(7, 9, 11, 12, white)
      line(12, 12, 16, 8, white)
    }
    if (i === 4) {
      for (let j = 0; j < 3; j++) line(6 + j * 2, 10 + 3 * j, 14 + j, 9 + j * 3, col, 2)
      glint(16, 7)
    }
    if (i === 6) {
      oval(10, 12, 6, 6, col)
      oval(14, 11, 5, 6, '#43376d')
      glint(15, 12)
      glint(10, 6)
    }
    if (i === 5) {
      for (let j = 0; j < 8; j++) line(12, 12, 12 + 6 * cos((PI * j) / 4), 12 + 6 * sin((PI * j) / 4), col)
      glint(12, 12)
    }
  })
icon('wand', () => {
  handle(14, 6)
  oval(16, 6, 5, 5, ink)
  oval(16, 6, 4, 4, gold)
  oval(16, 6, 3, 3, amethyst)
  glint(16, 6)
  glint(6, 6, rune)
})
icon('cauldron', () => {
  oval(12, 15, 10, 7, ink)
  oval(12, 14, 9, 6, '#514776')
  border(2, 8, 20, 5, '#81efbe')
  box(5, 13, 2, 3, '#aab3e0')
  box(5, 20, 3, 3, ink)
  box(16, 20, 3, 3, ink)
  for (let [x, y] of [
    [7, 5],
    [12, 7],
    [15, 2],
  ])
    oval(x, y, 1, 1, rune)
  glint(18, 7)
})
sprite('nightSky', 260, 58, () => {
  const r = rng(2719)
  for (let j = 0; j < 6; j++)
    box(0, 10 * j, 260, 10, ['#221d4c', '#302864', '#493c86', '#7452a4', '#ae68aa', '#df86a0'][j])
  for (let j = 0; j < 105; j++) box(r() * 260, r() * 43, 1, 1, j % 2 ? white : '#b1a7ec')
  for (let [x, y] of [
    [129, 14],
    [179, 22],
    [195, 8],
    [245, 10],
    [111, 30],
    [63, 8],
  ])
    glint(x, y)
  oval(216, 21, 14, 14, '#a083ce')
  oval(216, 21, 13, 13, '#ffeca4')
  oval(216, 21, 11, 11, '#fff6c9')
  for (let j = 0; j < 2; j++)
    for (let x = 0; x < 260; x++) {
      let y = 42 + j * 7 + 5 * sin((x + j * 33) / 19) + 4 * sin(x / 12) + 3 * r()
      box(x, y, 1, 20, j ? '#292557' : '#584087')
    }
  for (let x = 0; x < 260; x += 4) {
    let h = 4 + floor(r() * 11)
    for (let j = 0; j < h; j++) box(x - floor(j / 3), 57 - h + j, floor(j / 3) * 2 + 1, 1, '#191b3c')
  }
  for (let [x, y, w] of [
    [187, 34, 11],
    [226, 21, 14],
    [205, 42, 13],
    [241, 35, 9],
  ]) {
    border(x, y, w, 44, '#3b2b60')
    box(x + 1, y, 2, 40, '#9b6699')
    for (let a = y + 4; a < 53; a += 8) box(x + floor(w / 2), a, 2, 4, '#ffd36a')
    for (let k = 0; k < w; k++) {
      let l = floor(k * 0.74)
      box(x + floor(w / 2) - l, y - w + k, l * 2 + 1, 1, '#201933')
      box(x + floor(w / 2) - l, y - w + k, 2, 1, '#e4a0b8')
    }
    box(x + floor(w / 2), y - w - 4, 1, 6, '#211e46')
    box(x + floor(w / 2) + 1, y - w - 4, 5, 2, '#ff7280')
  }
})
for (let [i, v] of villagers.entries())
  sprite('visitor' + i, 28, 36, () => {
    let coat = v[2],
      hair = ['#422b53', '#994624', '#533746', '#3c2b43', '#a96134', '#3c2439', '#312335', '#70334a'][i]
    let skin = ['#ffbd8e', '#df965f', '#ad6249', '#f9c08c', '#b56e46', '#f6a673', '#bd7753', '#f6b072'][i]
    for (let x of [8, 15]) {
      border(x, 27, 6, 9, '#46506c')
      box(x, 33, 6, 3, ink)
    }
    border(6, 18, 16, 13, coat)
    box(7, 27, 14, 2, '#583a46')
    box(12, 27, 4, 2, gold)
    for (let x of [4, 20]) {
      border(x, 20, 5, 9, coat)
      box(x + 1, 26, 3, 3, skin)
    }
    border(6, 8, 16, 14, hair)
    box(8, 13, 12, 8, skin)
    box(10, 20, 8, 2, skin)
    for (let x of [10, 17]) box(x, 15, 1, 3, ink)
    box(13, 19, 2, 1, ink)
    box(10, 22, 8, 2, white)
    if (i === 0) {
      for (let y = 0; y < 12; y++)
        box(14 - floor(y * 0.7), 1 + y, 2 + floor(y * 0.7) * 2, 1, y > 9 ? gold : '#6c43b4')
      border(2, 11, 24, 3, '#9661db')
      glint(15, 6)
    } else if (i % 2) {
      border(4, 10, 20, 4, coat)
      border(7, 6, 14, 6, coat)
      box(8, 10, 12, 2, gold)
    } else {
      box(5, 9, 3, 14, hair)
      box(20, 9, 3, 14, hair)
      glint(19, 10, gold)
    }
  })
sprite('frogForm', 24, 18, () => {
  oval(12, 12, 10, 5, ink)
  oval(12, 11, 9, 5, '#5db848')
  oval(12, 13, 6, 3, '#deef80')
  for (let x of [7, 17]) {
    oval(x, 6, 4, 5, ink)
    oval(x, 6, 3, 4, '#8eca55')
    oval(x, 5, 2, 2, white)
    box(x, 4, 2, 3, ink)
    box(x - 3, 16, 6, 2, '#94e058')
  }
  box(9, 10, 7, 1, ink)
  box(13, 11, 2, 2, '#f38a89')
})
sprite('snowForm', 26, 34, () => {
  oval(13, 25, 11, 9, ink)
  oval(13, 25, 10, 8, '#c0e9ff')
  oval(13, 12, 9, 9, ink)
  oval(13, 12, 8, 8, '#fff9e4')
  border(2, 5, 22, 4, ink)
  border(7, 0, 12, 7, '#3c4272')
  box(5, 18, 17, 3, '#e35256')
  for (let x of [10, 16]) box(x, 11, 2, 2, ink)
  box(12, 14, 7, 2, '#ff8331')
  box(13, 24, 2, 2, ink)
  box(13, 28, 2, 2, ink)
})
function visitorArt(o) {
  let e = effectOf(o)
  return e === 0 ? 'frogForm' : e === 5 ? 'snowForm' : 'visitor' + o.v
}
function lift(e) {
  return e === 0 ? abs(sin(elapsed * 4)) * 6 : e === 2 ? 11 + 3 * sin(elapsed * 3) : 0
}
function visitorTag(o) {
  let e = effectOf(o)
  return e >= 0
    ? brews[e][5]
    : villagers[o.v][0] +
        (birthday(o.v) ? ' ♥' : S.magic?.friends['neighbor' + o.v]?.asked === day() ? '' : '  !')
}
function drawVisitor(o) {
  let e = effectOf(o),
    x = o.x,
    y = o.y - lift(e) - visitorBob(o)
  oval(x, o.y, 9, 3, '#3527416b')
  draw(visitorArt(o), x, y, e === 4 ? 0.5 : 1)
  if (e === 1 && sin(elapsed * 4) > -0.45) {
    box(x - 5, y - 22, 11, 6, '#b6d549')
    for (let j = 0; j < 8; j++)
      box(x + j, y - 17 + ((j * 3 + elapsed * 28) % 20), 2, 3, j % 2 ? '#9ab643' : '#def455')
  }
  if (e === 3 || e === 5)
    for (let j = 0; j < 8; j++)
      glint(x + sin(j * 4 + elapsed) * 14, y - 38 + ((j * 19 + elapsed * 11) % 36), e === 3 ? gold : white)
}
function visitorModel(o) {
  let e = effectOf(o),
    t = elapsed,
    col = villagers[o.v][2]
  model(o.x, o.y, lift(e) + visitorBob(o), atan2(p.y - o.y, p.x - o.x) - PI / 2, o)
  if (e === 0) {
    cub(0, 0, 2, 11, 7, 6, '#6abc3e')
    cub(0, 3, 2, 8, 2, 3, '#d6ee6e')
    for (let s of [-1, 1]) {
      cub(s * 5, 0, 0, 4, 6, 3, '#4c9c40')
      cub(s * 3, 2, 7, 4, 3, 4, '#8ee444')
      cub(s * 3, 3.6, 8, 3, 1, 3, white)
      cub(s * 3, 4.2, 8.5, 1.6, 0.5, 2, ink)
      cub(s * 4, 3, 0, 3, 4, 1, '#99da46')
    }
    cub(0, 4, 5, 5, 0.5, 0.7, ink)
    cub(1, 4.5, 4, 1.4, 1.5, 1, '#ff94a0')
  } else if (e === 5) {
    cub(0, 0, 0, 12, 10, 11, '#c0e9ff')
    cub(0, 0, 11, 10, 9, 9, white)
    cub(0, 0, 10, 13, 11, 2, '#e35256')
    cub(0, 0, 20, 13, 11, 1.5, ink)
    cub(0, 0, 21, 8, 8, 4, iron)
    cub(0, 6, 14, 1, 5, 1, '#ff8324')
    for (let s of [-1, 1]) cub(s * 2, 4.6, 16, 1, 0.6, 1, ink)
  } else {
    person(0, 0, col, e === 4 ? 0.5 : 1, o.v, e === 1)
    if (e === 1 && sin(t * 4) > -0.45)
      for (let j = 0; j < 13; j++) {
        let l = (t * 1.6 + j / 13) % 1
        cub(sin(j) * 1.1, 3.5 + l * 6, 16 - l * l * 16, 1, 1, 1.6, j % 2 ? '#a9cd33' : '#dbed58')
      }
  }
  if (e === 3 || e === 5)
    for (let j = 0; j < 14; j++) {
      let u = t * 1.4 + j * 2.35
      cub(8 * sin(u), 8 * cos(u), 28 - ((t * 9 + j * 7) % 28), 1, 1, 1, e === 3 ? gold : white, 5)
    }
}
