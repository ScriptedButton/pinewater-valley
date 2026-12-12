// Pinewater Valley · sprite workshop. Coordinates are in native world pixels.
const $ = (q) => document.getElementById(q),
  PI = Math.PI,
  TAU = PI * 2,
  { abs, sin, cos, floor, ceil, round, sqrt, min, max, atan2, hypot } = Math,
  clamp = (n, a, b) => min(b, max(a, n)),
  pick = (r, l) => l[floor(r() * l.length)]
function rng(s) {
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function canvas(w, h) {
  let e = document.createElement('canvas')
  e.width = w
  e.height = h
  return e
}
let c,
  art = {}
function sprite(name, w, h, paint, x = 0, y = 0) {
  let a = canvas(w, h),
    p = c
  c = a.getContext('2d')
  c.imageSmoothingEnabled = false
  c.translate(x, y)
  paint()
  c = p
  art[name] = a
  return a
}
function box(x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(round(x), round(y), round(w), round(h))
}
function border(x, y, w, h, col, edge = '#292131', r = 1) {
  box(x, y, w, h, edge)
  box(x + r, y + r, w - 2 * r, h - 2 * r, col)
}
function line(x, y, X, Y, col, w = 1) {
  let n = ceil(max(abs(x - X), abs(y - Y), 1))
  for (let i = 0; i <= n; i++) box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, w, w, col)
}
function oval(x, y, w, h, col) {
  for (let i = -floor(h); i <= h; i++) {
    let u = round(w * sqrt(1 - (i * i) / (h + 0.3) ** 2))
    box(x - u, y + i, 2 * u + 1, 1, col)
  }
}
function draw(name, x, y, scale = 1) {
  let a = art[name]
  if (a)
    c.drawImage(
      a,
      round(x - (a.width * scale) / 2),
      round(y - a.height * scale),
      round(a.width * scale),
      round(a.height * scale),
    )
}
function tiles(str, p, x = 0, y = 0) {
  str.split('/').forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (p[v]) box(x + i, y + j, 1, 1, p[v])
    }),
  )
}
const ink = '#292235',
  white = '#fff3d2',
  gold = '#ffc340',
  moss = '#407845'
const woods = ['#392732', '#704032', '#a05a34', '#cf8341', '#f0b458'],
  stone = ['#393446', '#5b5660', '#7c7e82', '#a4a6a0', '#d9d4b8']
const leaves = [
  ['#163e37', '#1c573d', '#31743e', '#519242', '#81b83d', '#abcf46', '#e2e969'],
  ['#143938', '#174f41', '#206947', '#298349', '#479e46', '#80bf40', '#bfdb54'],
  ['#163841', '#185148', '#1d6751', '#26855e', '#41a95e', '#71c85b', '#a5db65'],
  ['#4a3334', '#854132', '#b95c29', '#da812a', '#f5a236', '#ffc945', '#ffea83'],
  ['#24394b', '#275269', '#387484', '#599896', '#93c4bd', '#c0e3dd', '#fffcf0'],
  ['#4e3433', '#793738', '#b44b38', '#dd5d37', '#ed813e', '#ffa84f', '#ffe785'],
]
function foliage(x, y, w, h, L, r, base = 0) {
  let m = round((w * h) / 6)
  oval(x, y, w, h, L[base])
  for (let i = 0; i < m; i++) {
    let t = r() * TAU,
      d = sqrt(r()),
      a = round(x + cos(t) * d * w),
      b = round(y + sin(t) * d * h),
      v = clamp(floor(2.3 - ((b - y) * 2) / h - (a - x) / w + r() * 1.7) + base, base, 5)
    if (i < m * 0.25) {
      v = max(base, v - 1)
      oval(a, b, 3 + r() * 2, 2 + r() * 2, L[v])
    } else {
      box(a, b, 2 + r() * 3, 2, L[v])
      box(a - 1, b + 1, 2, 2, L[v])
      if (r() < 0.6) box(a + 1, b - 1, 2, 1, L[v + 1])
    }
  }
}
function tree(n, j) {
  let r = rng(j * 23 + n * 90 + 59),
    L = leaves[n],
    pine = j >= 4
  sprite(
    'tree' + n + j,
    92,
    117,
    () => {
      let top = -(pine ? 66 : 47) - r() * 12
      for (let i = 0; i < 4; i++) {
        let s = i % 2 ? -1 : 1
        line(-2, -18 - i * 4, s * (12 + r() * 8) - 2, top + 5, woods[0], 5)
        line(-1, -19 - i * 4, s * 14, top + 5, woods[2], 2)
      }
      box(-6, top, 13, -top - 3, woods[0])
      box(-5, top, 10, -top - 4, woods[1])
      box(-5, top, 4, -top - 6, woods[2])
      for (let i = 0; i < 21; i++)
        box(-5 + r() * 9, -6 - r() * 22, 1, -3 - r() * 7, woods[1 + floor(r() * 3)])
      for (let i = -1; i < 2; i++) {
        line(i * 3 - 2, -13, i * 10 - 2, -5 + r() * 2, woods[0], 4)
        line(i * 3 - 1, -12, i * 10 - 1, -5, woods[2], 2)
      }
      if (pine) {
        for (let k = 0; k < 5; k++) {
          let y = -(29 + k * 13),
            w = 26 - k * 3
          for (let a = 0; a < 30; a++) {
            let u = w * (1 - a / 31) ** 1.6
            box(-u, y - a, 2 * u + 1, 1, L[1])
            box(-u, y - a, u * 0.93 + 1, 1, L[3])
          }
          for (let a = 0; a < 44; a++) {
            let s = r() < 0.5 ? -1 : 1,
              h = r() * 21,
              d = r() * w * (1 - h / 29),
              v = clamp(floor(1.2 + h / 10 + r() * 1.6 - s), 0, 5)
            line(s * d * 0.3, y - h - 6, s * d, y - h + d * 0.32, L[v], 2 + r() * 2)
            box(s * d, y - h + d * 0.32, 3, 1, L[v + 1])
          }
        }
      } else {
        for (let k = 0; k < 3; k++)
          for (let i = 0; i < 4 - k; i++) {
            let x = (i - (3 - k) / 2) * (14 + r() * 2),
              y = top + 18 - k * 15 - (18 - abs(x)) * 0.38 + r() * 7
            foliage(x, y, 12 + r() * 6, 11 + r() * 4, L, r, k === 2 ? 1 : 0)
          }
      }
    },
    46,
    117,
  )
}
for (let n = 0; n < leaves.length; n++) for (let j = 0; j < 6; j++) tree(n, j)
for (let i = 0; i < 9; i++) {
  let r = rng(71 + i)
  sprite('bush' + i, 38, 26, () => {
    foliage(18, 14, 13, 7, leaves[i % 3], r)
    if (i > 2)
      for (let t = 0; t < 9; t++) {
        let x = 7 + r() * 20,
          y = 10 + r() * 9
        oval(x, y, 1.6, 1.8, i < 6 ? '#9e2d43' : '#f1ad30')
        box(x - 1, y - 1, 2, 2, i < 6 ? '#f95643' : white)
      }
  })
  sprite('rock' + i, 36, 29, () => {
    for (let k = 0; k < 3; k++) {
      let a = k ? 8 + r() * 20 : 17,
        b = k ? 21 : 16,
        w = k ? 3 + r() * 6 : 8 + r() * 6,
        h = k ? 3 + r() * 4 : 7 + r() * 4
      oval(a, b, w + 1, h + 1, stone[0])
      oval(a, b, w, h, stone[1])
      oval(a - 1, b - 1, w - 1, h - 1, stone[2])
      oval(a - 2, b - h * 0.45, w * 0.75, h * 0.52, stone[3])
      box(a - w * 0.7, b - h + 1, w * 0.8, 2, stone[4])
      line(a + w * 0.6, b - h * 0.6, a + 1, b, stone[1])
      if (i % 3 === 2)
        for (let j = 0; j < 4; j++) box(a + r() * w - 3, b - r() * h + 2, 3, 3, j % 2 ? gold : '#e68336')
    }
  })
}
const hair = {
  x: ink,
  a: '#66372c',
  b: '#a2502d',
  c: '#d27c39',
  d: '#ffbe62',
  p: '#ffcb8b',
  s: '#d68557',
  w: '#fff6dc',
  g: '#344659',
  o: '#e54a26',
  y: '#ff9529',
  t: '#40718b',
  m: '#69b6c2',
  k: '#73352d',
  l: '#ffdc54',
}
const head =
  '.....xxxxxx..x../...xxbbbcccxxbx./..xbcccccbbbbax./.xabcddcbbbbbbx./.xabcbbaabccbbax/xabaaaapppaabbax/.xaaappppppppaax/.xaspxxppppxxpax/.xsppxgppppxgppx/..xsspppppppssx./...xpssppppspx../....xxssssssx.../......xxxxxx....'
sprite('face', 26, 26, () => {
  for (let i = 0; i < 26; i++) box(0, i, 26, 1, i < 13 ? '#8cd5d3' : i < 17 ? '#70b69e' : '#458176')
  c.translate(0, 0)
  border(3, 20, 20, 10, '#32485c', ink, 2)
  border(6, 18, 14, 6, '#eb5427', ink)
  box(9, 22, 7, 3, '#ffaa27')
  box(10, 25, 3, 1, '#eb602d')
  c.scale(1.35, 1.45)
  tiles(head, hair, 1, 2)
})
for (let d = 0; d < 3; d++)
  for (let t = 0; t < 4; t++)
    sprite('hero' + d + t, 28, 35, () => {
      let bob = t % 2,
        a = t === 1 ? 2 : t === 3 ? -2 : 0
      for (let i of [-1, 1]) {
        let x = 11 + i * 3 + (d === 1 ? a * i : 0),
          y = 26 + min(0, a * i)
        border(x, y, 6, 8, '#36506a')
        box(x + 1, y + 5, 4, 2, woods[2])
        box(x, y + 7, 6, 1, ink)
      }
      c.translate(0, -bob)
      border(8, 18, 12, 10, '#28526a')
      box(9, 21, 8, 3, '#418497')
      box(9, 25, 10, 2, woods[1])
      box(13, 25, 2, 2, gold)
      for (let i of [-1, 1]) {
        let x = 11 + i * 7 + (d === 1 ? -a * i : 0),
          y = 18 + (d === 1 ? 0 : (a * i) / 2)
        border(x, y, 6, 9, hair.t)
        box(x + 1, y + 2, 3, 2, hair.m)
        border(x, y + 6, 5, 5, hair.p)
      }
      if (d) {
        border(4, 17, 7, 11, woods[2])
        box(5, 18, 5, 3, woods[4])
        if (d === 2) {
          border(8, 19, 12, 10, woods[2])
          border(9, 20, 10, 5, woods[3])
          box(13, 23, 2, 2, gold)
        }
      }
      line(10, 18, 4 - a, 20, ink, 3)
      line(10, 18, 4 - a, 20, hair.o, 2)
      border(7, 15, 14, 6, hair.o)
      box(9, 18, 10, 2, hair.y)
      box(13, 20, 4, 2, hair.o)
      if (d === 2) {
        tiles(head.split('/').slice(0, 5).join('/'), hair, 6, 4)
        oval(14, 12, 7, 5, ink)
        oval(14, 11, 6, 5, hair.a)
        box(10, 8, 9, 4, hair.b)
      } else {
        tiles(head, hair, d === 1 ? 7 : 6, 4)
        if (d === 1) {
          box(8, 10, 9, 6, hair.a)
          box(12, 13, 4, 3, hair.s)
          box(12, 13, 3, 2, hair.p)
          box(18, 12, 2, 3, ink)
          box(21, 12, 2, 3, hair.p)
        }
      }
    })
function rails(x, y, w) {
  for (let k of [4, 11]) {
    border(x, y + k, w, 6, woods[2])
    box(x + 1, y + k + 1, w - 2, 1, woods[4])
    for (let a = 5; a < w; a += 12) box(x + a, y + k + 3, 4, 1, woods[1])
  }
  for (let i = 0; i <= w; i += 20) {
    border(x + i - 3, y, 7, 20, woods[2])
    box(x + i - 2, y + 2, 2, 16, woods[3])
    box(x + i - 2, y + 1, 5, 3, woods[4])
    box(x + i, y + 6, 2, 2, ink)
  }
}
sprite('fence', 28, 22, () => rails(4, 1, 20))
sprite('mail', 19, 26, () => {
  border(8, 7, 5, 19, woods[3])
  border(1, 5, 17, 11, '#b43b30')
  box(2, 6, 14, 3, '#ff6941')
  border(1, 6, 8, 10, '#673136')
  box(2, 8, 6, 2, ink)
  box(11, 1, 2, 10, ink)
  box(12, 0, 6, 4, '#fa492e')
})
sprite('sign', 30, 28, () => {
  border(12, 4, 6, 24, woods[2])
  border(1, 2, 28, 14, woods[3], ink, 2)
  box(4, 4, 23, 2, woods[4])
  for (let j = -3; j <= 3; j++) box(20 - abs(j), 9 + j, 2, 1, woods[0])
  box(9, 9, 11, 2, woods[0])
})
sprite('box', 25, 22, () => {
  border(1, 4, 23, 17, woods[2], ink, 2)
  border(0, 2, 25, 10, woods[3], ink, 2)
  box(3, 4, 19, 2, woods[4])
  for (let i of [4, 18]) border(i, 2, 3, 18, stone[3])
  border(10, 9, 5, 6, gold)
})
sprite('stump', 26, 15, () => {
  oval(13, 9, 11, 5, woods[0])
  box(4, 4, 18, 8, woods[1])
  for (let i = 0; i < 4; i++) box(5 + i * 5, 6, 2, 6, woods[2])
  oval(13, 5, 10, 4, woods[0])
  oval(13, 5, 8, 3, woods[4])
  oval(13, 5, 5, 2, woods[2])
  oval(13, 5, 3, 1, woods[3])
})

const roofs = [
  ['#5d2731', '#9f312c', '#c7442b', '#e95c31', '#ff8f45', '#ffc565'],
  ['#202c3c', '#25435a', '#335c70', '#49818b', '#7db2ae', '#add4c0'],
  ['#402d35', '#644039', '#996240', '#bb804b', '#dea45e', '#ffdb82'],
  ['#4d293d', '#872f45', '#ad3b4e', '#dc5051', '#ef7460', '#ffc382'],
]
function house(type, w, h, n) {
  let r = rng(52 + n),
    R = roofs[n],
    a = w / 2,
    roof = h - 49
  sprite(
    type,
    w + 30,
    h + 24,
    () => {
      let plaster = ['#ffd997', '#e3eed8', '#f9ca82', '#d34e36'][n],
        trim = n === 3 ? white : woods[2]
      border(1, -47, w - 2, 47, stone[1], ink, 2)
      for (let i = 3; i < w - 7; i += 8) border(i, -12, 9, 10, pick(r, stone.slice(1, 4)), stone[0])
      border(0, -56, w, 46, plaster, woods[0], 2)
      for (let j = 0; j < 6; j++) {
        box(2, -15 - j * 6, w - 4, 1, n === 3 ? R[1] : '#d69a66')
        box(2, -14 - j * 6, w - 4, 1, n === 3 ? R[4] : '#ffe6a4')
      }
      for (let i of [1, w - 7, a - 14, a + 10]) {
        border(i, -42, 6, 34, trim, woods[0])
        box(i + 1, -41, 1, 32, woods[4])
      }
      box(2, -43, w - 4, 9, '#49233268')
      border(-3, -47, w + 6, 9, woods[1])
      box(0, -45, w, 2, trim)
      for (let i = 0; i < w; i += 10) box(i, -41, 4, 5, woods[0])
      // Shingle courses and copper ridge
      for (let i = 0; i < roof; i++) {
        let off = round((12 * i) / roof)
        box(-7 + off, -43 - i, w + 14 - off * 2, 1, ink)
        if (i > 1 && i < roof - 1) box(-5 + off, -43 - i, w + 10 - off * 2, 1, R[1])
      }
      for (let j = 0; j < roof - 4; j += 5) {
        let d = ceil((j / roof) * 12) - 3
        for (let i = d + (j % 2) * -5; i < w - d; i += 10) {
          let x = max(d, i),
            l = min(i + 10, w - d) - x,
            v = 1 + floor(r() * 3)
          box(x, -50 - j, l, 6, R[0])
          box(x + 1, -50 - j, l - 1, 5, R[v])
          box(x + 1, -50 - j, l - 1, 2, R[min(4, v + 1)])
          box(x + 1, -46 - j, l - 2, 1, R[1])
        }
      }
      for (let i of [0, 1]) {
        let x = i ? w + 3 : -7
        line(x, -47, x + (i ? -12 : 12), -44 - roof, woods[0], 4)
        line(x + 1, -48, x + 1 + (i ? -12 : 12), -45 - roof, R[4], 2)
      }
      border(2, -48 - roof, w - 4, 7, R[2], woods[0], 2)
      box(4, -47 - roof, w - 8, 2, R[4])
      for (let i = 10; i < w - 6; i += 9) box(i, -46 - roof, 1, 4, R[1])
      let ch = w - 22
      border(ch, -61 - roof, 12, 28, '#935048', ink, 2)
      for (let k = 0; k < 6; k++) {
        box(ch + 2, -59 - roof + k * 4, 8, 1, '#682e32')
        box(ch + 3 + (k % 2) * 4, -58 - roof + k * 4, 4, 2, '#e08755')
      }
      border(ch - 2, -62 - roof, 16, 6, stone[2])
      box(ch, -61 - roof, 12, 2, stone[4])
      function windowPane(x, y, flowers) {
        border(x - 3, y - 2, 22, 20, trim, woods[0], 2)
        border(x - 1, y, 18, 17, '#ffb442', woods[0], 2)
        box(x + 1, y + 2, 14, 6, '#ffed85')
        for (let j = 0; j < 4; j++) box(x + 2 + j * 3, y + 2, 1, 5, white)
        box(x + 7, y, 2, 15, woods[1])
        box(x + 1, y + 7, 14, 2, woods[1])
        box(x - 4, y + 16, 24, 3, woods[0])
        if (flowers) {
          border(x - 3, y + 17, 22, 6, woods[2])
          for (let t = 0; t < 18; t++) {
            let u = x - 3 + r() * 22,
              v = y + 13 + r() * 4
            box(u, v, 3, 3, moss)
            if (t % 2) box(u + 1, v - 1, 2, 2, t % 3 ? '#ff4d33' : white)
          }
        }
      }
      if (w >= 72) for (let x of [w * 0.19 - 8, w * 0.81 - 8]) windowPane(round(x), -32, true)
      // Projecting gable
      if (w >= 66) {
        for (let i = 0; i < 26; i++) {
          box(a - i, -72 + i, i * 2 + 1, 1, woods[0])
          if (i > 4) box(a - i + 4, -72 + i, i * 2 - 7, 1, plaster)
        }
        for (let d of [-1, 1]) {
          line(a - 2, -73, a - 2 + d * 24, -48, woods[0], 6)
          line(a - 1, -74, a - 1 + d * 24, -49, R[3], 3)
          line(a, -75, a + d * 24, -50, R[5], 1)
        }
        border(a - 7, -62, 15, 16, woods[2], woods[0])
        border(a - 5, -60, 11, 12, '#ffca53')
        box(a, -60, 1, 11, woods[0])
        box(a - 5, -55, 10, 1, woods[0])
        box(a - 8, -48, 17, 3, woods[0])
      }
      border(a - 11, -35, 22, 30, woods[3], woods[0], 2)
      border(a - 8, -32, 16, 27, n === 3 ? R[1] : '#285457', woods[0])
      for (let j = 0; j < 3; j++) box(a - 6 + j * 4, -29, 1, 22, '#467068')
      border(a - 5, -29, 10, 10, '#ffce5d')
      box(a - 1, -29, 2, 10, woods[0])
      box(a - 5, -25, 10, 2, woods[0])
      box(a + 4, -16, 2, 2, gold)
      for (let i = 0; i < 3; i++) {
        border(a - 12 - i * 3, -9 + i * 3, 24 + i * 6, 4, woods[2])
        box(a - 10 - i * 3, -8 + i * 3, 20 + i * 6, 1, woods[4])
      }
      border(-7, -43, 10, 11, '#fda92d', woods[0], 2)
      box(-4, -40, 4, 5, '#ffff9b')
      if (type === 'shop' || type === 'garage') {
        for (let i = 0; i < 12; i++) {
          let x = (i * w) / 12
          box(x, -44, w / 12 + 1, 11, i % 2 ? white : R[3])
          oval(x + w / 24, -34, w / 24, 3, i % 2 ? '#edd4a9' : R[2])
        }
        border(a - 22, -64, 44, 17, '#372536', '#e6a760', 2)
        c.fillStyle = white
        c.font = '13px Jersey'
        c.textAlign = 'center'
        c.fillText(type === 'shop' ? 'MARKET' : 'GARAGE', a, -52)
      }
    },
    15,
    h + 24,
  )
}
function houses() {
  house('home', 98, 81, 0)
  house('cabin', 74, 76, 1)
  house('lodge', 104, 83, 2)
  house('barn', 90, 80, 3)
  house('shop', 100, 80, 1)
  house('garage', 100, 80, 0)
}
houses()
sprite('mill', 56, 97, () => {
  for (let i = 0; i < 76; i++) {
    let w = 12 + floor(i / 7)
    box(28 - w, 21 + i, 2 * w, 1, woods[0])
    box(30 - w, 21 + i, 2 * w - 4, 1, i % 8 ? '#f5d499' : '#d69d70')
    box(21 + w, 21 + i, 5, 1, '#bc8a63')
  }
  for (let i = 0; i < 24; i++) {
    box(28 - i, 3 + i, i * 2 + 1, 2, ink)
    if (i > 2) box(30 - i, 3 + i, i * 2 - 3, 1, roofs[0][2 + (i % 6 > 2 ? 1 : 0)])
  }
  border(3, 27, 50, 5, woods[2])
  border(17, 71, 21, 26, woods[1])
  border(22, 48, 12, 15, gold, woods[0], 2)
  box(27, 48, 2, 15, ink)
  box(22, 54, 11, 2, ink)
})
sprite('sail', 98, 98, () => {
  c.translate(49, 49)
  for (let i = 0; i < 4; i++) {
    border(-2, -48, 5, 49, woods[3])
    border(2, -47, 9, 34, '#fff3c4', woods[1])
    for (let j = 0; j < 4; j++) box(2, -44 + 8 * j, 8, 2, woods[3])
    c.rotate(PI / 2)
  }
  oval(0, 0, 6, 6, ink)
  oval(0, 0, 4, 4, woods[2])
  oval(-1, -1, 2, 2, gold)
})
const vehicles = [
  ['#71242c', '#b02928', '#e8442b', '#ff7144', '#ffbf71'],
  ['#163446', '#175775', '#228aa5', '#4bc0c7', '#a8f4dc'],
  ['#633232', '#bb6021', '#f99729', '#ffbe42', '#ffe28a'],
]
for (let i = 0; i < 3; i++)
  for (let a = 0; a < 2; a++) {
    let V = vehicles[i]
    sprite('car' + i + a, 74, 40, () => {
      let glass = '#203850',
        rim = '#bec2b9'
      if (!a) {
        border(3, 13, 67, 21, V[1], ink, 2)
        border(1, 15, 71, 16, V[2], ink, 2)
        border(3, 10, 25, 9, V[2], ink, 2)
        box(5, 12, 21, 4, V[0])
        box(5, 17, 22, 2, V[3])
        if (i === 0) {
          border(7, 7, 12, 9, woods[2])
          box(9, 9, 8, 2, woods[4])
          border(17, 8, 7, 8, woods[3])
        }
        let k = i === 0 ? 26 : 12
        for (let j = 0; j < 15; j++) {
          let x = k + ceil((14 - j) * 0.26),
            w = 45 + round(j * 0.7) - x
          box(x, 2 + j, w, 1, ink)
          if (j > 1) box(x + 2, 2 + j, w - 4, 1, V[3])
        }
        border(k + 2, 1, 44 - k, 5, V[3])
        box(k + 4, 2, 40 - k, 1, V[4])
        border(k + 3, 6, 39 - k, 11, glass)
        box(k + 5, 7, 36 - k, 3, '#46718a')
        line(k + 9, 7, k + 5, 11, '#87bec4', 2)
        if (i !== 0) box(24, 6, 3, 11, ink)
        for (let j = 0; j < 10; j++) box(44 + j * 0.6, 7 + j, 3, 1, j < 6 ? '#74c4cd' : glass)
        box(28, 17, 21, 13, V[0])
        box(29, 17, 19, 12, V[2])
        box(30, 17, 16, 3, V[3])
        box(31, 20, 5, 2, ink)
        box(29, 27, 19, 1, V[1])
        border(44, 13, 7, 5, V[0])
        border(51, 15, 18, 6, V[3])
        box(52, 17, 15, 1, V[4])
        box(51, 20, 17, 3, V[2])
        border(65, 20, 6, 6, '#fff7aa')
        box(3, 21, 3, 5, '#ff9d2a')
        box(5, 28, 61, 2, V[0])
        for (let q of [0, 64]) border(q, 27, 10, 6, rim)
        for (let x of [16, 56]) {
          oval(x, 31, 10, 9, ink)
          oval(x, 31, 7, 7, '#3b3841')
          oval(x, 31, 5, 5, '#151d2a')
          oval(x, 31, 4, 4, rim)
          oval(x, 31, 2, 2, '#606279')
          box(x - 2, 28, 3, 1, white)
          for (let j = -8; j < 9; j++) box(x + j, 20 + j * j * 0.07, 2, 2, V[3])
        }
      } else {
        border(18, 9, 38, 29, V[1], ink, 2)
        for (let j of [18, 49]) border(j, 29, 7, 11, ink)
        border(21, 2, 32, 16, V[3], ink, 2)
        border(23, 6, 28, 11, glass)
        box(24, 7, 25, 3, '#59959f')
        for (let j of [14, 53]) border(j, 11, 7, 6, V[1])
        border(20, 17, 34, 14, V[2])
        box(22, 19, 30, 2, V[3])
        border(19, 25, 36, 9, V[0])
        for (let j of [20, 47]) border(j, 26, 7, 6, '#fff5a6')
        border(18, 32, 38, 5, rim)
      }
    })
  }
sprite('back', 40, 44, () => {
  border(3, 1, 34, 41, vehicles[0][1], ink, 2)
  border(5, 6, 30, 11, '#254352')
  border(6, 20, 28, 13, woods[1], ink, 2)
  for (let i of [3, 31]) border(i, 32, 6, 7, '#ff862b')
  border(2, 37, 36, 5, stone[3])
  box(15, 38, 10, 3, gold)
})

function icon(n, f) {
  sprite(n, 24, 24, f)
}
const steel = '#9fb7c4',
  shadow = '#546885'
function handle(a = 16, b = 7) {
  line(1, 18, a, b, ink, 5)
  line(2, 19, a, b, woods[2], 3)
  line(2, 19, a, b, woods[4], 1)
}
icon('axe', () => {
  handle(17, 2)
  line(9, 4, 18, 13, ink, 5)
  line(10, 3, 18, 11, ink, 5)
  line(10, 4, 18, 12, steel, 3)
  line(14, 7, 17, 10, shadow, 5)
  line(12, 4, 20, 12, white)
  for (let j = 0; j < 7; j++) line(17 - j, 12 - j * 0.5, 14 - j, 18 - j, ink, 3)
  for (let j = 0; j < 6; j++) line(17 - j, 12 - j * 0.5, 14 - j, 17 - j, steel, 2)
  line(8, 12, 14, 18, white, 2)
  border(11, 6, 5, 6, woods[2])
  box(12, 7, 2, 2, woods[4])
})
icon('build', () => {
  handle(13, 7)
  line(8, 2, 17, 11, ink, 6)
  line(6, 4, 15, 13, ink, 6)
  line(8, 3, 17, 12, steel, 4)
  line(7, 5, 16, 14, shadow, 4)
  line(9, 3, 17, 11, white, 2)
  line(15, 16, 20, 11, ink, 3)
  line(15, 16, 19, 12, white, 2)
  border(10, 7, 5, 5, woods[3])
})
icon('gun', () => {
  line(2, 17, 11, 8, ink, 5)
  line(1, 16, 5, 20, ink, 3)
  line(2, 17, 12, 7, woods[2], 3)
  line(3, 17, 12, 8, woods[4], 1)
  line(10, 10, 19, 1, ink, 4)
  line(10, 11, 20, 1, steel, 2)
  line(8, 9, 15, 2, ink, 3)
  line(8, 9, 15, 2, shadow, 1)
  line(8, 14, 15, 7, ink, 3)
  line(9, 14, 15, 8, woods[3], 2)
  line(12, 13, 14, 16, ink, 3)
})
icon('hoe', () => {
  handle(18, 2)
  line(9, 3, 17, 11, ink, 5)
  line(10, 4, 17, 11, steel, 3)
  line(11, 4, 18, 11, white)
  line(18, 10, 13, 16, ink, 5)
  line(19, 11, 14, 17, steel, 3)
  line(21, 12, 16, 18, white)
  border(12, 6, 5, 5, woods[3])
})
icon('rod', () => {
  line(17, 3, 20, 16, '#c6e6dc')
  line(2, 19, 15, 2, ink, 3)
  line(3, 19, 16, 2, '#ffba4c')
  line(15, 2, 18, 2, woods[4])
  line(1, 18, 5, 13, ink, 5)
  line(2, 19, 6, 14, woods[2], 3)
  border(7, 15, 5, 5, steel)
  border(18, 15, 5, 6, '#ed4931')
  box(19, 16, 3, 2, white)
})
icon('hand', () => {
  tiles(
    '.......xx........../......xwwx.xxx...../..xx..xwwxxwwwx.xx./.xwwx.xwwxxwpwxxwwx/.xwwpxxwwxxwpwxwpwx/.xpwpwxwwpxwpwwppx./..xpwwpwwpwwppwwpx./...xpwwwpwwpwwppx../xx.xpwwwwwwpwwpx.../xwxxpwwwwwwwwppx.../.xwwwwwwwwwwpppx.../.xpwwwwwwwwpppsx.../..xpwwwwwwpppsx..../...xppwwppppssx..../....xpppppsssx...../.....xxssssxx....../.....xzzzzzzx....../.....xyyyyyyx....../......xxxxxx.......',
    { x: ink, w: '#fff6dc', p: '#f9d59c', s: '#c99368', z: woods[2], y: gold },
    2,
    2,
  )
})
icon('bag', () => {
  border(8, 1, 9, 8, woods[1])
  border(10, 3, 5, 5, ink)
  border(1, 10, 22, 11, woods[2], ink, 2)
  border(4, 5, 16, 18, woods[2], ink, 2)
  border(3, 4, 18, 9, woods[3])
  box(5, 5, 14, 2, woods[4])
  border(6, 14, 12, 7, woods[3])
  for (let x of [7, 15]) border(x, 10, 3, 5, gold)
  box(8, 15, 8, 1, woods[4])
})
icon('book', () => {
  border(3, 4, 17, 19, white, ink, 2)
  border(3, 2, 17, 17, '#a54e33', ink, 2)
  box(5, 4, 2, 13, '#ffb642')
  box(8, 4, 10, 2, woods[3])
  box(10, 8, 6, 4, gold)
  box(14, 18, 3, 5, '#ec4831')
})
icon('map', () => {
  for (let i = 0; i < 20; i++) {
    let y = 4 + round(sin(i * 0.52) * 2)
    box(2 + i, y, 1, 16, ink)
    box(i + 2, y + 1, 1, 14, i < 7 || i >= 14 ? '#f7de9b' : '#d2a968')
    box(i + 2, y + 6 + cos(i * 0.5) * 3, 1, 3, '#589eac')
  }
  line(11, 7, 15, 11, '#c34329', 2)
  line(15, 7, 11, 11, '#c34329', 2)
})
icon('coin', () => {
  oval(12, 12, 10, 10, ink)
  oval(12, 12, 9, 9, '#dc7a28')
  oval(11, 11, 8, 8, '#ffdf4b')
  oval(11, 11, 6, 6, '#cf7232')
  oval(12, 12, 5, 5, '#ffba23')
  box(10, 8, 3, 8, '#fff89e')
  box(6, 5, 5, 2, white)
})
icon('heart', () => {
  c.scale(2, 2)
  tiles(
    '..xxx..xxx../.xrrrxxrrrx./xrwwrrrrrrrx/xrwrrrrrrrrx/xrrrrrrrrrsx/xrrrrrrrrssx/.xrrrrrrssx./..xrrrrssx../...xrrssx.../....xssx..../.....xx.....',
    { x: ink, r: '#ff524c', s: '#b52b40', w: '#ffccaf' },
    0,
    1,
  )
})
icon('bolt', () => {
  for (let i = 0; i < 21; i++) {
    let x = 14 - round(i * 0.8) + (i > 10 ? 6 : 0),
      w = round(i > 10 ? 23 - i : 4 + i * 0.6)
    box(x - 1, i + 1, w + 1, 2, ink)
  }
  for (let i = 1; i < 20; i++) {
    let x = 14 - round(i * 0.8) + (i > 10 ? 6 : 0),
      w = round(i > 10 ? 23 - i : 4 + i * 0.6)
    box(x, i + 1, w - 1, 1, '#ffc627')
    box(x, i + 1, 2, 1, '#fff07c')
  }
})
icon('sun', () => {
  for (let j = 0; j < 8; j++) {
    let t = (j * PI) / 4
    line(11 + cos(t) * 8, 11 + sin(t) * 8, 11 + cos(t) * 10, 11 + sin(t) * 10, gold, 2)
  }
  oval(12, 12, 6, 6, '#ff9626')
  oval(11, 11, 5, 5, '#ffdf4a')
  box(9, 8, 4, 2, '#fff595')
})
icon('moon', () => {
  oval(12, 12, 9, 9, white)
  c.globalCompositeOperation = 'destination-out'
  oval(16, 8, 8, 8, ink)
  c.globalCompositeOperation = 'source-over'
  box(17, 5, 2, 4, gold)
  box(16, 6, 4, 2, gold)
})
icon('rain', () => {
  for (let i = 0; i < 3; i++) {
    oval(6 + i * 6, 10 - (i % 2) * 4, 5, 4, '#c1dde6')
    line(6 + i * 6, 16, 4 + i * 6, 21, '#60b1ed', 2)
  }
})
icon('wood', () => {
  for (let i = 0; i < 3; i++) {
    line(1 + i * 4, 11 + i * 3, 11 + i * 4, 3 + i * 3, ink, 6)
    line(2 + i * 4, 12 + i * 3, 12 + i * 4, 4 + i * 3, woods[2], 4)
    oval(4 + i * 4, 14 + i * 3, 3, 3, ink)
    oval(4 + i * 4, 14 + i * 3, 2, 2, woods[4])
  }
})
icon('ore', () => {
  for (let i = 0; i < 4; i++) {
    let x = 6 + i * 4,
      y = i % 2 ? 14 : 8
    oval(x, y, 5, 7, ink)
    oval(x, y, 4, 6, '#bc632c')
    box(x - 3, y - 3, 5, 5, gold)
    box(x - 2, y - 4, 3, 2, white)
  }
})
icon('fish', () => {
  oval(11, 13, 8, 5, ink)
  oval(11, 13, 7, 4, '#41acbe')
  box(6, 14, 10, 2, white)
  box(6, 11, 2, 2, ink)
  line(16, 12, 20, 8, steel, 3)
  line(16, 12, 20, 16, steel, 3)
  box(10, 7, 5, 2, '#d55635')
})
icon('seed', () => {
  border(5, 3, 14, 18, '#ffe0a4')
  box(6, 4, 12, 4, '#d06439')
  line(11, 16, 11, 11, moss, 2)
  oval(14, 11, 2, 2, moss)
  box(8, 11, 3, 2, '#7cad38')
})
icon('core', () => {
  for (let i = 0; i < 20; i++) {
    let w = round((10 - abs(i - 10)) * 0.8)
    box(12 - w, 2 + i, w * 2 + 1, 1, '#214562')
    if (w >= 2) box(13 - w, 2 + i, w * 2 - 1, 1, i < 11 ? '#68ffff' : '#16aabe')
  }
  box(10, 8, 3, 6, white)
})
icon('egg', () => {
  oval(12, 12, 7, 10, ink)
  oval(12, 12, 6, 9, '#ebb779')
  oval(11, 11, 5, 7, white)
})
for (let i = 0; i < 4; i++)
  for (let a = 0; a < 3; a++)
    sprite('crop' + i + a, 20, 24, () => {
      let r = rng(1001 + i)
      if (i === 1) {
        for (let j = 0; j < 9; j++) {
          let x = 2 + j * 2,
            y = 14 - a * 5 + r() * 5
          line(x, 22, x - 1, y, a === 2 ? '#d88627' : moss, 2)
          if (a === 2) {
            line(x, y + 6, x - 2, y - 1, '#ffbf25', 2)
            line(x, y + 4, x - 2, y - 2, '#fff090')
            box(x, y, 2, 2, '#ffef85')
          }
        }
      } else {
        for (let j = 0; j < 8; j++) {
          let x = round(9 + sin(j * 4) * (3 + a * 2)),
            y = round(19 - r() * (4 + a * 5))
          line(9, 21, x, y, '#275031', 2)
          oval(x, y, 3, 2, '#1d522b')
          oval(x - 1, y - 1, 2, 1, '#619825')
          box(x - 2, y - 2, 3, 1, '#b1d537')
        }
        if (a === 2) {
          if (i === 2) {
            oval(10, 16, 9, 7, '#873624')
            for (let j = 0; j < 3; j++) {
              oval(5 + j * 5, 16, 3, 6, '#d7641a')
              oval(5 + j * 5, 15, 2, 5, '#ff9221')
              box(4 + j * 5, 12, 2, 3, '#ffcc34')
            }
            box(9, 7, 3, 4, moss)
          } else
            for (let j = 0; j < (i === 0 ? 4 : 2); j++) {
              let x = 5 + (j % 2) * 8,
                y = 17 - floor(j / 2) * 8 - (j % 2)
              oval(x, y, 3, 3, i ? '#b44e1d' : '#9b1f29')
              oval(x, y - 1, 2, 2, i ? '#ff8e21' : '#fc4025')
              box(x - 1, y - 2, 2, 1, i ? '#ffdd55' : '#ffb459')
              box(x - 1, y - 4, 3, 2, moss)
            }
        }
      }
    })
;['tomato', 'wheat', 'pumpkin', 'carrot'].forEach((n, i) => (art[n] = art['crop' + i + '2']))
art.stone = art.rock1
sprite('hen', 18, 16, () => {
  tiles(
    '..........rr.r../.........rrrrr../.........xwwwx../.........xwwkx../..x.....xwwwwyy./.xwx..xxwwwwx.../.xwwxxwwwwrx..../.xwwwwwwwwrx..../..xwsswwwwx...../..xwwssswwx...../...xwwwwwx....../....xxxxx......./.....y..y......./.....yy.yy......',
    { r: '#d23824', w: white, s: '#d9b688', x: '#683c2b', k: ink, y: '#f39b29' },
    0,
    1,
  )
})
sprite('dog', 25, 21, () => {
  tiles(
    '............xx....xx..../............xbxxxbbx..../x..........xbyyyybyx..../xbx........xyyyyyyyyx.../xbyxxxxxxxxxyxwwyxwyx.../.xyyyyyyyyyyywwwwwwxxx../..xyyybyyyyyywwwwwxxwx../..xyybbbyyyyyywwwwwwx.../..xyybbbyyyrrrrrrxxx..../..xyyyyyyyyyyywwwx....../..xyyyyyyyyyyywwx......./..xbyywwwwwwwyyx......../..xxyyxxxxxxxyyx......../...xyx.......xyx......../...xwx.......xwwx......./...xxx.......xxxx.......',
    { x: ink, b: woods[2], y: '#e69440', r: '#ec3c26', w: white },
    0,
    4,
  )
})
sprite('cow', 32, 24, () => {
  const hide = '#fff6e6',
    spot = '#3e3241',
    pink = '#f4a7b4'
  for (let x of [5, 9, 19, 23]) {
    border(x, 15, 4, 9, hide)
    box(x, 22, 4, 2, ink)
  }
  line(3, 8, 1, 15, ink, 2)
  box(0, 14, 3, 3, spot)
  border(2, 6, 24, 12, hide)
  box(6, 8, 6, 5, spot)
  box(15, 7, 5, 4, spot)
  box(18, 12, 4, 3, spot)
  box(3, 9, 2, 4, spot)
  box(3, 15, 22, 2, '#e3d2bd')
  border(11, 16, 5, 3, pink)
  border(23, 3, 8, 10, hide)
  border(26, 9, 6, 5, pink)
  box(28, 11, 1, 1, ink)
  box(30, 11, 1, 1, ink)
  box(27, 6, 2, 2, ink)
  box(22, 4, 2, 3, spot)
  for (let x of [24, 28]) box(x, 0, 1, 3, '#efe1b8')
})
sprite('sheep', 30, 22, () => {
  const wool = '#f7f1e2',
    shade = '#d9d0bd',
    face = '#3d3340'
  for (let x of [6, 10, 17, 21]) border(x, 14, 3, 8, face)
  oval(14, 10, 12, 7, ink)
  oval(14, 10, 11, 6, wool)
  for (let [x, y] of [
    [7, 8],
    [12, 6],
    [18, 6],
    [9, 13],
    [16, 13],
    [21, 11],
  ]) {
    oval(x, y, 3, 2, shade)
    oval(x - 1, y - 1, 2, 1, '#ffffff')
  }
  border(22, 6, 7, 9, face)
  box(21, 7, 2, 2, face)
  box(25, 9, 2, 1, white)
  oval(24, 5, 3, 2, '#ffffff')
})
icon('milk', () => {
  border(8, 3, 8, 4, '#d4ecf2')
  box(7, 1, 10, 3, '#4a86b0')
  border(5, 6, 14, 17, '#f4fbff')
  box(6, 12, 12, 6, '#5aa0c8')
  box(8, 14, 8, 2, white)
  box(7, 7, 2, 4, '#ffffff')
})
icon('wool', () => {
  oval(12, 13, 9, 8, ink)
  oval(12, 13, 8, 7, '#f6eedc')
  for (let i = 0; i < 4; i++) line(6 + i * 3, 8 + i, 9 + i * 3, 19, '#d8ccb3')
  oval(9, 10, 3, 2, '#ffffff')
  line(19, 16, 23, 21, '#d8ccb3')
})
icon('hay', () => {
  for (let i = 0; i < 5; i++) line(4 + i * 4, 9, 3 + i * 4, 3 + (i % 2) * 3, '#f2cb57', 2)
  border(2, 8, 20, 13, '#e2b13a', woods[1])
  for (let i = 0; i < 6; i++) line(4 + i * 3, 9, 3 + i * 3, 19, i % 2 ? '#f7d36a' : '#c58c25')
  for (let x of [7, 15]) box(x, 8, 2, 13, woods[1])
})
sprite('bin', 28, 24, () => {
  border(2, 9, 24, 15, woods[2])
  for (let x = 5; x < 25; x += 5) box(x, 10, 1, 13, woods[1])
  box(3, 12, 22, 1, woods[3])
  border(1, 4, 26, 7, woods[3])
  box(2, 5, 24, 2, woods[4])
  border(11, 14, 6, 5, gold)
  box(13, 16, 2, 1, ink)
})
sprite('silo', 36, 66, () => {
  const body = ['#8f9aa0', '#b7c0bf', '#d9ddd2', '#f1efe2']
  for (let x = 4; x < 32; x++) box(x, 18, 1, 46, body[clamp(floor(3.4 - abs(x - 14) / 5), 0, 3)])
  for (let x of [3, 32]) box(x, 18, 1, 46, ink)
  for (let y of [28, 44]) {
    box(4, y, 28, 3, roofs[0][2])
    box(4, y, 28, 1, roofs[0][4])
  }
  for (let i = 0; i < 15; i++) {
    let w = round(15 * sqrt(1 - ((14 - i) / 15) ** 2))
    box(17 - w, 4 + i, 2 * w + 2, 1, ink)
    if (w > 1) box(18 - w, 4 + i, 2 * w, 1, roofs[0][i % 4 ? 2 : 1])
  }
  box(16, 1, 3, 4, ink)
  border(13, 50, 10, 14, woods[1])
  box(15, 52, 6, 2, woods[3])
  box(4, 63, 28, 3, stone[1])
})
sprite('sprinkler', 14, 14, () => {
  oval(7, 11, 5, 2, stone[1])
  border(5, 5, 4, 7, steel)
  border(2, 3, 10, 3, gold)
  box(6, 0, 2, 3, '#7fd8ff')
})
sprite('drone', 32, 26, () => {
  for (let i of [0, 20]) {
    border(i, 7, 12, 7, '#627388')
    box(i + 3, 13, 6, 4, '#d14f24')
    box(i + 4, 14, 4, 2, gold)
  }
  border(6, 4, 20, 17, '#384157', ink, 2)
  border(8, 2, 16, 8, '#7e8a93')
  box(10, 3, 11, 2, '#b7bec0')
  border(8, 9, 16, 7, '#901c3c', ink, 2)
  box(12, 11, 8, 3, '#ff5738')
  box(14, 11, 4, 2, '#ffdd77')
  box(11, 18, 10, 2, ink)
})
sprite('tower', 48, 95, () => {
  border(1, 80, 46, 14, stone[2], ink, 2)
  for (let i = 0; i < 4; i++) {
    let w = i * 3 + 4,
      y = 28 + i * 14
    line(23 - w, y, 22 + w, y + 13, stone[0], 3)
    line(23 + w, y, 22 - w, y + 13, stone[0], 3)
  }
  for (let i of [-1, 1]) {
    line(22 + i * 4, 20, 22 + i * 17, 83, ink, 5)
    line(23 + i * 4, 20, 23 + i * 17, 83, steel, 2)
  }
  border(15, 9, 18, 20, stone[2], ink, 2)
  border(21, 0, 6, 14, '#ed553a')
  border(7, 68, 34, 22, '#465160', ink, 2)
  border(10, 72, 16, 10, '#6abdb4')
  box(30, 73, 7, 2, white)
})
sprite('well', 36, 40, () => {
  border(2, 22, 32, 18, stone[2], ink, 2)
  oval(18, 23, 15, 5, stone[0])
  oval(18, 22, 13, 4, '#5bbfcb')
  for (let i of [4, 28]) border(i, 7, 5, 20, woods[2])
  for (let i = 0; i < 10; i++) box(10 - i, i + 1, 16 + 2 * i, 2, i % 3 ? roofs[0][3] : roofs[0][1])
})
sprite('fire', 27, 28, () => {
  for (let i = 0; i < 9; i++) oval(13 + cos(i * 0.7) * 10, 21 + sin(i * 0.7) * 4, 3, 2, stone[i % 3])
  oval(13, 17, 7, 7, '#f14f1a')
  line(8, 9, 13, 17, '#ff9521', 4)
  line(16, 6, 13, 16, '#ff9521', 4)
  oval(14, 18, 4, 5, '#ffdb36')
  box(12, 16, 4, 6, white)
})
sprite('lamp', 12, 38, () => {
  border(4, 8, 5, 30, woods[2])
  border(0, 3, 12, 13, gold, ink, 2)
  box(4, 6, 4, 7, white)
  box(2, 1, 8, 3, ink)
})
sprite('coop', 44, 43, () => {
  border(4, 15, 36, 27, woods[3], ink, 2)
  border(15, 24, 12, 17, woods[0])
  for (let i = 0; i < 14; i++) box(13 - i, 2 + i, 18 + 2 * i, 3, i % 3 === 1 ? roofs[0][3] : roofs[0][1])
  draw('hen', 33, 37)
})
sprite('bench', 38, 21, () => {
  for (let i of [4, 29]) border(i, 3, 5, 18, woods[2])
  border(0, 3, 38, 11, woods[2], ink, 2)
  box(2, 5, 34, 3, woods[4])
  draw('build', 15, 13, 0.6)
})
