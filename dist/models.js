// Volumetric pixel-art models. Width and depth are centered on x,y;
// z is the bottom of the part. Timber, brick and leaf textures use world units.
const darkWood = '#543039',
  beam = '#80422f',
  board = '#bd713e',
  cedar = '#e49c53',
  cream = '#ffdfa0',
  iron = '#394152',
  brass = '#ffba3f',
  pine = '#2d7154',
  shale = '#757987',
  glass = '#50acc0',
  linen = '#ffedbb'
function plank(x, y, z, w, d, h, t = board) {
  cub(x, y, z, w, d, h, t, 1)
}
function lantern(x, y, z) {
  warmLight(x, y, z + 2, 9)
  cub(x, y, z, 3.2, 3.2, 5, iron)
  cub(x, y, z + 0.7, 3.6, 3.6, 3.4, '#ffbd36', 5)
  cub(x, y, z + 1.1, 3.7, 3.7, 2.3, '#fff7a2', 5)
  cub(x, y, z + 4.8, 1.6, 1.6, 1.4, iron)
}
function flower(x, y, z, col, s = 1) {
  cub(x, y, z, 0.45 * s, 0.45 * s, 3.1 * s, '#46883b')
  cub(x - 0.5 * s, y, z + s, 1.8 * s, 0.7 * s, 0.68 * s, '#75b639')
  cub(x, y, z + 2.8 * s, 2.05 * s, 1.2 * s, 0.9 * s, col)
  cub(x, y, z + 3.2 * s, 1.1 * s, 1.3 * s, 0.8 * s, '#ffdc44')
}
function pot(x, y, z, n) {
  cub(x, y, z, 4, 4, 3, '#c44d31')
  cub(x, y, z + 2, 5, 5, 1.3, '#f67a40')
  flower(x, y, z + 3, n ? white : '#ff4e32', 1.7)
}
function signText(text, x, y, z, maxWidth, bg = darkWood) {
  let a = wordMaps[text]
  if (!a) {
    let b = canvas(100, 16),
      g = b.getContext('2d')
    g.font = '14px Jersey'
    g.fillStyle = 'white'
    g.fillText(text, 0, 12)
    let w = ceil(g.measureText(text).width)
    a = wordMaps[text] = { w, data: g.getImageData(0, 0, w, 16).data }
  }
  let u = min(1, maxWidth / (a.w + 4))
  cub(x, y, z - 1, (a.w + 5) * u, 1.4, 14 * u, brass)
  cub(x, y + 0.5, z - 1 + u, (a.w + 3) * u, 1, 12 * u, bg)
  if (hypot(x + originX - eyeX, y + originY - eyeY) > 180) return
  for (let j = 1; j <= 12; j++) {
    let first = -1
    for (let i = 0; i <= a.w; i++) {
      if (i < a.w && a.data[(j * a.w + i) * 4 + 3] > 95) {
        if (first === -1) first = i
      } else if (first >= 0) {
        cub(
          x + ((i + first - a.w) / 2) * u,
          y + 1.1,
          z + (11 - j) * u,
          (i - first) * u,
          0.4,
          u + 0.01,
          linen,
          5,
        )
        first = -1
      }
    }
  }
}
const wordMaps = {}
function cottage(o, range) {
  const [w, h] = bounds(o),
    k = o.k,
    mill = k === 'mill',
    mini = k === 'tower' || k === 'coop',
    barn = k === 'barn',
    shop = k === 'shop',
    garage = k === 'garage',
    style = shop || k === 'cabin',
    tall = mill ? 59 : mini ? 25 : barn ? 39 : 32
  const wall = barn
    ? '#d74431'
    : k === 'tower'
      ? '#80a6ae'
      : k === 'garage'
        ? '#8fbbbd'
        : style
          ? '#ffe0a2'
          : k === 'lodge'
            ? '#cc8b4c'
            : '#ffe5b2'
  const roof = style
    ? ['#285267', '#38657b', '#3d7988', '#68abb2']
    : k === 'lodge'
      ? ['#693b2d', '#8b5536', '#bb7643', '#df9650']
      : ['#953029', '#bd3928', '#dc4d2b', '#f87539']
  const dw = doorWidth(o),
    ww = w > 35 ? 9 : 0
  cub(0, -h / 2, -0.5, w * 2, h, 1.25, '#ae6642', 1)
  // Front timber frame with open window and door apertures.
  cub(0, -h + 0.9, 0, w * 2, 1.8, tall, wall, 3)
  for (let s of [-1, 1]) {
    cub(s * (w - 1), -h / 2, 0, 2, h, tall, wall, 3)
    plank(s * (w - 1), -h + 2, 0, 3, 3, tall, darkWood)
    let section = w - dw,
      m = (w + dw) / 2
    if (ww) {
      let t = (section - 2 * ww) / 2
      for (let i of [-1, 1]) cub(s * (m + i * (ww + t / 2)), -1, 0, t, 2, tall, wall, 3)
      cub(s * m, -1, 0, ww * 2, 2, 10, wall, 3)
      cub(s * m, -1, 24, ww * 2, 2, tall - 24, wall, 3)
      // Clear divided windows, flower boxes and shutters
      for (let i of [-1, 1]) {
        plank(s * m + ww * i, -0.8, 9, 1.8, 3.4, 16, beam)
        cub(s * m + i * (ww + 3), 0.6, 10, 4.4, 1.4, 14, style ? '#50764b' : '#277c75', 3)
        plank(s * m, 0, i === 1 ? 24 : 9, 21, 4, 1.6, darkWood)
      }
      plank(s * m, -0.7, 10, 1, 2, 14, board)
      plank(s * m, -0.7, 17, 18, 2, 0.9, board)
      if (!garage && !barn) {
        plank(s * m, 2, 6, 21, 4, 4, board)
        plank(s * m, 2, 9, 22, 4.5, 1, cedar)
        for (let j = -2; j <= 2; j++)
          flower(s * m + j * 3.5, 2, 10, j % 2 ? '#ff3c25' : white, 1 + (j % 2) * 0.2)
      }
    } else cub(s * m, -1, 0, section, 2, tall, wall, 3)
    for (let a of [dw + 1, w - 1]) plank(s * a, 0, 0, 2.6, 4, tall + 1, darkWood)
    cub(s * m, 0, 0, section, 3, 4.2, '#88808a', 4)
    plank(s * m, 0.3, tall - 4, section, 3, 2, beam)
    if (range < 175) {
      for (let j = 0; j < 3; j++) plank(s * (w + 0.1), -h * 0.5, 5 + j * 10, 1, h, 1.5, beam)
    }
  }
  cub(0, -1, 24, dw * 2, 2, tall - 24, wall, 3)
  plank(0, 0, 24, dw * 2 + 4, 3.5, 2.3, darkWood)
  plank(0, -h * 0.5, tall - 1, w * 2 + 3, h + 4, 2.6, beam)
  plank(0, 2, 0, dw * 2 + 3, 7, 0.72, cedar)
  if (!doorOpen(o)) {
    let col = barn ? '#883531' : garage ? '#364759' : '#216861'
    cub(0, -1, 0, dw * 2, 1.95, 24, col, 1)
    for (let i = -dw + 2; i < dw; i += 3.5) cub(i, 0.05, 1, 0.5, 0.2, 22, '#1c4141')
    for (let a of [2, 11, 22]) plank(0, 0.3, a, dw * 2, 1.2, 1.5, beam)
    if (!barn && !garage) {
      cub(0, 0.35, 14, 10, 1, 7, brass, 5)
      cub(0, 0.4, 14, 1, 1.3, 7, beam)
      cub(0, 0.4, 17, 10, 1.3, 1, beam)
    }
    cub(dw - 2, 1, 9, 1.7, 2, 1.7, brass)
  } else {
    cub(dw + 1, -dw, 1, 1.5, dw * 2, 23, '#216861', 3)
    cub(dw - 0.5, -dw * 2 + 1, 10, 2, 2, 1.5, gold)
  }
  lantern(-dw - 2.7, 2, 18)
  // Layered pitched roofs, ridge tiles and dormer.
  if (k === 'tower') {
    cub(0, -h * 0.5, tall, w * 2 + 5, h + 5, 3, iron, 4)
    for (let t = 0; t < 13; t++) {
      let a = 13 - t * 0.83,
        z = tall + 3 + t * 6
      for (let s of [-1, 1]) {
        cub(s * a, -h / 2, z, 2.5, 3, 7, t % 4 < 2 ? '#d74428' : linen)
        cub(s * a * 0.43, -h * 0.5, z + 1, 2, 2, 6, iron)
      }
      if (t % 2 === 0) cub(0, -h / 2, z, a * 2, 2, 1.5, iron)
    }
    cub(0, -h / 2, 103, 2, 2, 16, iron)
    cub(0, -h / 2, 118, 5, 5, 4, S.relays[o.id] ? '#4fffe7' : sin(elapsed * 5) > 0 ? '#ff433c' : '#8d2f39', 5)
  } else if (mill) {
    for (let i = 0; i < 10; i++)
      cub(0, -h / 2, tall + i * 2, 50 - i * 4, 43 - i * 3.5, 2.4, roof[1 + (i % 2)], 4)
    for (let i of [30, 47]) {
      plank(0, -h * 0.5, i, 2 * w + 2, h + 2, 2.5, beam)
      cub(0, 0.6, i + 4, 7, 1, 9, '#553231', 1)
      cub(0, 1, i + 5, 5, 1, 6, gold, 5)
    }
    for (let i = 0; i < 4; i++) {
      let a = elapsed * 0.31 + (i * PI) / 2
      for (let j = 2; j < 44; j += 2) {
        let u = cos(a) * j,
          v = sin(a) * j
        cub(u, 6, 52 + v, 2.8, 2, 2.8, darkWood)
        if (j >= 12) {
          let col = j % 10 === 2 ? board : linen
          cub(
            u - 4.2 * sin(a),
            6,
            52 + v + 4.2 * cos(a),
            j % 10 === 2 ? 6 : 7,
            1.5,
            j % 10 === 2 ? 6 : 7,
            col,
          )
          cub(u - 7.5 * sin(a), 6.5, 52 + v + 7.5 * cos(a), 2, 1, 2, board)
        }
      }
    }
    cub(0, 4, 49, 9, 9, 9, beam)
    cub(0, 9, 51, 5, 2, 5, brass)
  } else {
    let n = mini ? 5 : 10
    for (let j = 0; j < n; j++) {
      let zz = tall + j * 2.15,
        dep = (h + 12) * (1 - j / n)
      cub(0, -h / 2, zz, w * 2 + 9, dep, 2.4, roof[1 + (j % 2)], 4)
      cub(0, -h / 2 + dep / 2, zz + 0.91, w * 2 + 9, 0.7, 1.15, roof[3], 1)
      for (let s of [-1, 1]) plank(s * (w + 4), -h / 2, zz, 1.8, dep + 1, 2.55, roof[0])
    }
    cub(0, -h / 2, tall + n * 2.15, w * 2 + 12, 5, 2.4, roof[3], 1)
    if (!mini) {
      for (let j = 0; j < 7; j++) {
        let z = tall + j * 2.5,
          w2 = 16 - j * 2.25
        cub(0, -6, z, w2 * 2, 21, 2.6, wall, 3)
        for (let s of [-1, 1]) {
          cub(s * w2, -6, z, 4.8, 24, 2.7, roof[2], 1)
          plank(s * w2, 6, z, 4.8, 2, 2.7, darkWood)
        }
      }
      plank(0, 5, tall - 2, 35, 3, 3, beam)
      cub(0, 5, tall + 1, 12, 1, 10, beam)
      cub(0, 5.65, tall + 1, 9, 1, 8, '#ffc448', 5)
      cub(0, 6, tall + 1, 1, 1.1, 8, beam)
      cub(0, 6, tall + 5, 9, 1.1, 1, beam)
      if (!shop && !garage && !barn) {
        cub(w * 0.61, -h * 0.6, tall + 12, 9, 9, 19, '#aa4d37', 4)
        cub(w * 0.61, -h * 0.6, tall + 30, 11, 11, 3, shale)
        for (let q = 0; q < 4; q++) {
          let f = (elapsed * 0.32 + q * 0.25) % 1,
            sz = 3 + f * 4
          cub(w * 0.61 + f * f * 19, -h * 0.6 + f * 3, tall + 34 + f * 21, sz, sz, sz, '#e0e1d5')
        }
      }
    }
  }
  if (shop || garage || barn) {
    for (let j = 0; j < 14; j++)
      cub((j - 6.5) * 5, 4.5, 26, 5, 12, 2, j % 2 ? linen : shop ? '#d34a30' : '#378999')
    signText(shop ? 'MARKET' : garage ? 'GARAGE' : 'BARN', 0, 8, 32, 50)
  }
  if (range < 133) furnish(o, w, h, tall)
}
function furnish(o, w, h, tall) {
  let dec = S.decor?.[o.id] || []
  groupLight = 0.87
  let home = homeKinds.includes(o.k)
  for (let j = 0; j < h - 2; j += 5) {
    let shade = (j / 5) % 2
    plank(
      0,
      -h + 2 + min(h - 4, j + 2),
      0.6,
      2 * w - 3,
      4.93,
      0.4,
      dec.includes(0) ? (shade ? cedar : board) : shade ? '#a8623b' : '#b26b43',
    )
  }
  for (let s of [-1, 1]) plank((w - 2.5) * s, -h + 2, 0, 3, 3, 31, beam)
  if (!['coop', 'tower'].includes(o.k)) {
    for (let j = -w + 6; j < w; j += 17) plank(j, -h / 2, tall - 3, 2, h, 2.5, darkWood)
    plank(0, -h * 0.46, tall - 3, 1.2, 1.2, 3, darkWood)
    lantern(0, -h * 0.46, tall - 8)
  }
  // Each workshop has its own architecture and working surfaces.
  if (o.k === 'garage') {
    cub(0, -h / 2, 1, w * 2 - 5, h - 3, 0.1, '#717581', 4)
    for (let i of [-1, 1]) {
      cub(i * 15, -17, 1.12, 1, 31, 0.07, brass)
      cub(i * 30, -h + 2, 12, 29, 1.5, 15, iron)
      for (let j = -2; j <= 2; j++) {
        let x = i * 30 + j * 5
        cub(x, -h + 3, 15, 1.2, 1, 7, steel)
        cub(x, -h + 3, 21, 2.8, 1, 1.7, j % 2 ? brass : '#c33529')
        cub(x, -h + 3, 14, 2, 1, 3, shale)
      }
    }
    signText('MOTOR', 0, -h + 2, 18, 22, '#962f27')
  } else if (o.k === 'shop') {
    for (let i of [-1, 1]) {
      let x = i * 25
      plank(x, -h + 2.7, 12, 18, 4, 1.2, beam)
      for (let j = -2; j <= 2; j++) {
        cub(x + j * 3, -h + 3, 13, 2.25, 2.8, 3 + (j % 2 === 0), j % 2 ? pine : '#dc5231')
        cub(x + j * 3, -h + 3, 16 + (j % 2 === 0), 1.6, 1.6, 1, brass)
      }
    }
    cub(0, -11, 1, 30, 16, 0.21, '#a03430', 1)
    for (let i of [-1, 1]) cub(13 * i, -11, 1.19, 1, 16, 0.1, brass)
    signText('FRESH', 0, -h + 2, 21, 21, '#256053')
  } else if (o.k === 'barn') {
    for (let i = -3; i < 4; i++) plank(12 * i, -h + 2.3, 0, 1.3, 1.3, tall - 2, beam)
    for (let j of [16, 27]) plank(0, -h + 3, j, 2 * w - 6, 2, 2, board)
    for (let i of [-1, 1])
      for (let j = 0; j < 6; j++) plank(i * (11 + j * 4), -h + 3.5, 17 + j * 1.7, 5, 2, 2, cedar)
  } else if (o.k === 'mill') {
    for (let j of [-1, 1]) {
      plank(14 * j, -h + 2, 1, 3, 4, 29, beam)
      for (let i = 0; i < 3; i++) cub(13 * j, -h + 4, 1 + i * 5, 8, 5, 4.8, linen, 1)
      for (let i = 0; i < 3; i++) cub(13 * j, -h + 4, 2 + i * 5, 8.2, 5.1, 1, board)
    }
  } else if (o.k === 'tower') {
    cub(0, -h + 2.3, 14, 26, 1, 8, iron)
    for (let i = -5; i <= 5; i++) {
      cub(
        i * 2,
        -h + 3,
        16,
        0.7,
        0.8,
        1.4 + sin(i * 1.45 + elapsed * 2),
        S.relays[o.id] ? '#4fffe7' : '#ffa653',
        5,
      )
    }
  } else if (o.k === 'coop') {
    for (let j = 0; j < 5; j++) plank(0, -h + 2, 1 + j * 4.4, w * 2 - 4, 1.5, 4.3, j % 2 ? board : cedar)
    plank(0, -h + 4, 6, 16, 4, 1.5, beam)
    model(o.x, o.y - h + 4, 7.5, 1.56, fixtures(o)[0])
    chickenModel()
    model(o.x, o.y, 0, 0, o)
    groupLight = 0.87
  }
  if (home) {
    // A shelf of well-read field guides by the bed.
    plank(-w + 2.6, -h + 15, 17, 4, 21, 1, beam)
    for (let j = 0; j < 9; j++) {
      cub(-w + 2.6, -h + 7 + j * 1.9, 18, 3.6, 1.65, 4 + (j % 3), [pine, brass, '#a33421', glass][j % 4])
      cub(-w + 4.46, -h + 7 + j * 1.9, 19, 0.25, 1.4, 0.46, cream)
    }
    let rug = dec.includes(1) ? '#c84235' : '#317578'
    cub(0, -h * 0.48, 1, 34, 14, 0.25, rug)
    for (let j of [-6, 6]) cub(0, -h * 0.48 + j, 1.22, 33, 1, 0.13, cream)
    for (let j = -2; j <= 2; j++)
      cub(j * 6, -h * 0.48, 1.25, 3, 3, 0.2, dec.includes(1) ? gold : '#5aa896', 0, 0.785)
    plank(0, -h + 2, 13, 24, 1.8, 13, darkWood)
    cub(0, -h + 3, 14, 21, 1, 10, '#77bac9')
    cub(-6, -h + 3.4, 19, 3, 1, 3, cream)
    for (let j = -4; j <= 4; j++)
      cub(j * 2.2, -h + 3.5, 14, 2.35, 1, 3 + 3 * abs(cos(j * 0.8)), j < 1 ? pine : '#528766')
    if (dec.includes(2)) {
      cub(w * 0.45, -h + 4, 1, 17, 6, 29, shale, 4)
      cub(w * 0.45, -h + 7, 1, 11, 1, 10, ink)
      flame(w * 0.45, -h + 8, 2)
    }
    if (dec.includes(3)) for (let i = -1; i <= 1; i++) pot(-w + 6, -9 + i * 4, 1, i)
    if (dec.includes(4)) {
      plank(-w * 0.49, -h + 3, 15, 17, 2, 10, beam)
      cub(-w * 0.49, -h + 4, 18, 10, 1.5, 4, glass)
      cub(-w * 0.49 + 6, -h + 4, 17, 3, 1.5, 6, steel)
    }
  }
  for (let a of fixtures(o)) {
    objectID = sequence.push(a) - 1
    let x = a.x - o.x,
      y = a.y - o.y
    switch (a.kind) {
      case 'bed':
        plank(x, y, 1, 15, 24, 4, beam)
        plank(x, y - 11, 4, 15, 2.2, 9, board)
        cub(x, y, 5, 14, 22, 3, linen)
        cub(x, y + 4, 7, 14, 15, 2, '#cc4933', 1)
        cub(x, y - 2, 8.2, 14, 2, 1, brass)
        cub(x, y - 8, 8, 11, 4, 2, white)
        break
      case 'stove':
        cub(x, y, 1, 12, 12, 10, iron, 4)
        cub(x, y, 11, 13, 13, 1.5, stone[3])
        cub(x, y + 6.2, 3, 8, 1, 4, '#ed7524', 5)
        cub(x, y - 3, 12, 3, 3, 19, iron)
        cub(x, y + 1.5, 12, 6, 6, 3, '#414455')
        cub(x, y + 1.5, 15, 5, 5, 1, '#ec8235')
        break
      case 'millstone':
        plank(x, y, 1, 18, 11, 7, beam)
        cub(x, y, 8, 16, 13, 4, shale, 4)
        cub(x, y, 12, 12, 9, 3, steel)
        plank(x, y, 15, 4, 4, 44, beam)
        break
      case 'wheels':
        for (let j = 0; j < 4; j++) {
          cub(x, y, j * 5 + 1, 12, 12, 4.7, ink)
          cub(x, y, j * 5 + 1, 10, 10, 4.65, iron, 1, 0.78)
        }
        cub(x, y, 21, 7, 7, 1, steel)
        break
      case 'tools':
        cub(x, y, 1, 18, 11, 12, '#bf3522')
        for (let i = 0; i < 4; i++) cub(x, y + 5.6, 3 + i * 2.7, 14, 1, 0.8, steel)
        cub(x, y, 13, 19, 11, 1, iron)
        lantern(x + 5, y, 14)
        break
      case 'shelf':
        for (let j = 0; j < 4; j++) {
          plank(x, y, 1 + j * 6, 8, a.h * 2, 1, beam)
          for (let k = -2; k <= 2; k++) {
            cub(x, y + k * 6, 2 + j * 6, 3, 3, 4, ['#b8402a', cream, pine, glass, gold][(k + j + 2) % 5])
            cub(x, y + k * 6, 5 + j * 6, 3, 3, 1, white)
          }
        }
        break
      case 'counter':
        plank(x, y, 1, a.w * 2, 9, 10, board)
        plank(x, y, 11, a.w * 2 + 1, 10, 1, cedar)
        person(x, y - 7)
        lantern(x + 14, y, 12)
        pot(x - 15, y, 12)
        break
      case 'hay':
        for (let j = 0; j < 3; j++) {
          cub(x, y, 1 + j * 6, 16, 17, 5.9, '#f4b031', 3)
          for (let i of [-1, 1]) cub(x + i * 5, y, 1 + j * 6, 1, 17.3, 6, beam)
        }
        break
      case 'nest':
        plank(x, y, 1, 8, 11, 4, board)
        cub(x, y, 5, 8, 11, 1, '#f8c449')
        for (let i = 0; i < 3; i++) cub(x + (i % 2) * 2 - 1, y + 3 * i - 3, 6, 2.1, 2.1, 3, white)
        break
      case 'radio':
        radioDesk(x, y)
        break
      default:
        for (let s of [-1, 1]) plank(x + s * (a.w - 2), y, 1, 2, a.h * 1.6, 7, beam)
        plank(x, y, 8, a.w * 2, a.h * 2, 1.7, board)
        pot(x - a.w * 0.52, y, 10)
        lantern(x + a.w * 0.54, y, 10)
        if (dec.includes(5) && a.kind === 'desk') radioDesk(x, y, 9, 0.44)
    }
  }
  groupLight = 1
}
function radioDesk(x, y, z = 1, s = 1) {
  cub(x, y, z, 21 * s, 5 * s, 14 * s, iron, 4)
  cub(x, y + 2.6 * s, z + 6 * s, 16 * s, s, 7 * s, '#196060')
  for (let i = -3; i < 4; i++)
    cub(x + i * 2 * s, y + 3.1 * s, z + 7 * s, s, s, (2 + sin(i + elapsed * 3)) * s, '#96ffb6', 5)
  for (let i = -2; i < 3; i++)
    cub(x + i * 3 * s, y + 2.8 * s, z + 3 * s, 1.7 * s, s, s, i % 2 ? gold : '#f75634', 5)
}

function plantTree(o, range) {
  let v = o.v % 10,
    n = floor(o.v / 10),
    r = rng((o.x * 429 + o.y * 67) | 0)
  if (season() === 2 && n < 3) n = o.v % 2 ? 3 : 5
  if (season() === 3) n = 4
  let L = leaves[n] || leaves[1],
    t = 43 + r() * 25,
    cone = v > 3,
    far = range > 254
  plank(0, 0, 0, 8, 8, t * 0.8, beam)
  if (!far) {
    plank(-1, 0, 1, 7, 9, t * 0.65, '#80492e')
    for (let i = 0; i < 4; i++) {
      let a = i * 1.57
      plank(5 * cos(a), 5 * sin(a), 0, 5, 5, 3 + r() * 5, darkWood)
      cub(6 * cos(a), 6 * sin(a), t * 0.52 + i * 3, 13, 4, 4, beam, 1, a)
    }
  }
  if (cone) {
    let levels = far ? 5 : 9
    for (let j = 0; j < levels; j++) {
      let h = j / levels,
        w = 37 * (1 - h) + 5
      cub(0, 0, t * 0.32 + h * t, w, w, t / levels + 3, L[2 + floor(h * 3)], 2, (j % 2) * 0.54)
      if (!far)
        cub(-1, 1, t * 0.32 + h * t + t / levels - 1, w - 2, w - 2, 4, L[3 + floor(h * 2)], 2, (j % 2) * 0.54)
    }
  } else {
    cub(0, 0, t * 0.48, 32, 32, t * 0.45, L[1], 2, 0.2)
    let m = far ? 7 : range < 160 ? 26 : 14
    for (let i = 0; i < m; i++) {
      let a = 2.4 * i,
        b = (i % 7) / 7,
        j = (1 - b * 0.72) * (12 + r() * 12),
        w = 12 + r() * 13,
        x = j * cos(a),
        y = j * sin(a)
      let shade = clamp(round(2.8 + 1.8 * b + 0.39 * sin(a) - 0.85 * cos(a) + r() - 0.5), 1, 5)
      cub(x, y, t * 0.46 + b * t * 0.58, w, w * 0.91, 10 + r() * 10, L[shade], 2, (i % 3) * 0.36)
    }
    cub(-4, 3, t * 0.97, 21, 16, 10, L[5], 2, 0.3)
  }
}
function berry(o, range) {
  let r = rng(7 + o.x - o.y)
  for (let i = 0; i < 7; i++)
    cub(r() * 17 - 9, r() * 8 - 4, 0.1, 7 + r() * 4, 7, 4 + r() * 8, leaves[o.v % 3][(i % 3) + 2], 2, 0.4 * i)
  if (o.v > 2 && range < 190)
    for (let i = 0; i < 8; i++)
      cub(r() * 17 - 8, r() * 8, 7 + r() * 4, 1.6, 1.8, 1.9, o.v > 5 ? white : '#f43921')
}
function garden(o, distance) {
  cub(0, 0, 0, 19.85, 19.85, 0.84, o.wet ? '#724029' : '#9e6033', 6)
  for (let j = -1; j <= 1; j++) cub(j * 6, 0, 0.84, 4.6, 19, 0.84, o.wet ? '#925032' : '#bf7848', 1)
  if (o.crop == null) return
  if (o.charm || o.echo) {
    for (let j = 0; j < 3; j++) {
      let u = elapsed * 2 + j * 2.09
      cub(
        6 * cos(u),
        6 * sin(u),
        13 + 3 * sin(2 * u),
        1.15,
        1.15,
        1.9,
        o.echo ? '#ff98d7' : o.charm === 2 ? rune : amethyst,
        5,
      )
    }
  }
  let a = o.grow >= times[o.crop] ? 2 : o.grow > times[o.crop] / 2 ? 1 : 0,
    r = rng(o.x + o.y)
  if (o.crop === 1) {
    for (let i = 0; i < (distance < 160 ? 23 : 13); i++) {
      let x = r() * 16 - 8,
        y = r() * 16 - 8,
        h = 2 + a * 5 + r() * 4
      cub(x, y, 1, 1.2, 1.2, h, a === 2 ? '#e79e22' : moss, 1)
      cub(x + sin(elapsed * 2 + x) * 0.5, y, h, 1.9, 1.8, 4, a === 2 ? '#ffdb50' : '#b1e44b', 2)
    }
  } else {
    for (let i = 0; i < 4; i++) {
      let x = -4 + (i % 2) * 8,
        y = -4 + floor(i / 2) * 8
      let h = 3 + a * (o.crop === 0 ? 3 : 1.3)
      cub(x, y, 1, 2, 2, h, '#347135')
      for (let j = 0; j < 3; j++)
        cub(
          x + sin(j * 2) * 1.85,
          y + cos(j * 2) * 2,
          h - j + 1,
          4,
          4,
          2.8,
          ['#9ccb38', '#4da939', '#267633'][j],
          2,
          j,
        )
      if (a === 2) {
        if (o.crop === 2) {
          cub(x, y, 1.5, 6, 7, 5, '#f57918', 0, 0.22)
          cub(x, y, 1.5, 7, 5, 5, '#f59019')
          cub(x, y, 6, 2, 2, 2, pine)
        } else if (o.crop === 3) cub(x, y + 1, 2, 3, 3, 3.8, '#ff7627')
        else
          for (let j = 0; j < 3; j++)
            cub(x + 3 * cos(j * 2), y + 3 * sin(j * 2), h - 4 + j, 3.1, 3, 3, '#ff3b21')
      }
    }
  }
}
function flame(x, y, z) {
  warmLight(x, y, z + 4, 15 + 2 * sin(elapsed * 8))
  for (let j = 0; j < 6; j++) {
    let d = (j * 0.29 + elapsed * 1.25) % 1,
      h = 6 * d + 1
    cub(
      x + sin(j * 7) * 3,
      y + cos(j * 7) * 2,
      z + h,
      4 - d * 3,
      4 - d * 3,
      9 - h * 0.75,
      d < 0.5 ? '#ffde45' : '#ff7819',
      5,
      j,
    )
  }
  cub(x, y, z, 4, 4, 5, '#fff288', 5)
}
function person(x = 0, y = 0, coat = '#356389', scale = 1, type = -1, sick = false) {
  function part(a, b, z, w, d, h, col) {
    cub(x + (a - x) * scale, y + (b - y) * scale, z * scale, w * scale, d * scale, h * scale, col)
  }
  let skin = sick
    ? '#bddd53'
    : ['#ffbd8e', '#df965f', '#ad6249', '#f9c08c', '#b56e46', '#f6a673', '#bd7753', '#f6b072'][type] ||
      '#ffb978'
  if (type === 0) {
    for (let i = 0; i < 5; i++)
      part(x + i * 0.46, y, 24 + i * 1.7, 8 - i * 1.45, 8 - i * 1.45, 1.8, i === 1 ? gold : coat)
  }
  for (let i of [-1, 1]) {
    part(x + i * 1.86, y, 0, 3, 3, 8, '#304562')
    part(x + i * 1.86, y + 0.6, 0, 3.4, 4.4, 2, darkWood)
    part(x + i * 4.5, y, 9, 2.3, 3.5, 5, coat)
    part(x + i * 4.5, y, 7, 2, 3, 2, skin)
  }
  part(x, y, 7, 7, 4.4, 8, coat)
  part(x, y, 14, 8, 5, 2, '#e44921')
  part(x, y, 16, 6.8, 6, 6, skin)
  part(x, y, 21, 7.4, 6.7, 2.5, beam)
  part(x, y + 0.7, 23, 8, 9, 1.3, type === 0 ? coat : brass)
  part(x, y, 24, 7, 6, 2, type >= 0 ? coat : board)
  for (let i of [-1, 1]) part(x + i * 1.7, y + 3.1, 18, 1, 0.5, 1.6, ink)
}
// Farm animals face +x. Walking swings the legs, petting wags and hops.
function dogModel(s = {}) {
  let happy = s.happy > 0,
    t = s.walking ? sin(elapsed * 11) : 0,
    sit = !s.walking && !happy && (s.idle || 0) > 2.5,
    wag = sin(elapsed * (happy ? 26 : s.walking ? 9 : 5)) * (happy ? 1.6 : 1),
    col = '#ed973e'
  for (let k of [-1, 1]) {
    cub(3.25 + 0.45 * t * k, k * 2, 0, 2, 1.6, 3.6, white)
    if (sit) cub(-3, k * 2.2, 0, 3.6, 1.6, 1.6, white)
    else cub(-3.25 - 0.45 * t * k, k * 2, 0, 2, 1.6, 3.6, white)
  }
  cub(2.5, 0, 2.2, 5, 5, 5, col)
  cub(-2.5, 0, sit ? 0.8 : 2.2, 5, 5, 5, col)
  cub(3, 0, 2.1, 3.3, 5.1, 5.1, white)
  cub(3.8, 0, 4, 1.4, 5.4, 4.7, '#d03925')
  let z = sit ? 0.8 : happy ? 0.5 : 0
  cub(5, 0, 5.5 + z, 5.7, 6, 5.6, col)
  cub(7, 0, 5 + z, 4, 3.8, 3, white)
  cub(8.8, 0, 7 + z, 1.5, 2, 1.35, ink)
  if (happy) cub(8.4, 0, 4.4 + z, 1.4, 1.6, 1.3, '#ff6f86')
  for (let k of [-1, 1]) {
    cub(7.8, 1.75 * k, 8 + z, 0.6, 0.9, happy ? 0.4 : 1.3, ink)
    cub(4.7, 2 * k, 10.4 + z, 2.3, 1.7, happy ? 2.4 : 3.2, board)
  }
  cub(-5, wag, sit ? 3 : 5.7, 2.5, 1.7, 3.8, col)
  cub(-5, wag, sit ? 5.3 : 8, 2.6, 1.7, 1.9, white)
}
function cowModel(s) {
  let t = s.walking ? sin(elapsed * 6) : 0,
    hide = '#fff4e2',
    spot = '#3e3241'
  for (let k of [-1, 1])
    for (let j of [-1, 1]) {
      cub(6.5 * j + 0.8 * t * j * k, 3 * k, 0, 2.6, 2.6, 7, hide)
      cub(6.5 * j + 0.8 * t * j * k, 3 * k, 0, 2.7, 2.7, 1.2, ink)
    }
  cub(0, 0, 6, 19, 9, 8, hide)
  for (let k of [-1, 1]) {
    cub(-3, 4.6 * k, 8, 6, 0.4, 4.5, spot)
    cub(4.5, 4.6 * k, 10, 4, 0.4, 3, spot)
  }
  cub(-1, 0, 14, 6, 6, 0.3, spot)
  cub(-2.5, 0, 4.6, 4, 4, 1.6, '#f4a7b4')
  cub(11, 0, 9, 5, 6, 6, hide)
  cub(13.8, 0, 9, 2, 5, 3.2, '#f4b5bd')
  cub(10.4, 0, 15, 2, 5, 1, spot)
  for (let k of [-1, 1]) {
    cub(12.4, 2.4 * k, 12.4, 0.6, 0.6, 1.2, ink)
    cub(10.5, 2.4 * k, 15, 1, 1, 2.2, '#efe1b8')
    cub(10, 4 * k, 12.6, 1, 2.2, 1.2, spot)
  }
  cub(-10, sin(elapsed * 2.4) * 0.8, 6.5, 0.8, 0.8, 6.5, ink)
}
function sheepModel(o, s) {
  let t = s.walking ? sin(elapsed * 8) : 0,
    face = '#3d3340',
    fluff = o.ready ? 1 : 0.82
  for (let k of [-1, 1]) for (let j of [-1, 1]) cub(4.5 * j + 0.6 * t * j * k, 2.6 * k, 0, 1.8, 1.8, 5, face)
  cub(0, 0, 4.5, 14 * fluff, 10 * fluff, 8 * fluff, '#f4eedc', 2)
  cub(-0.5, 0, 4.5 + 7 * fluff, 11 * fluff, 8 * fluff, 3, '#fffaf0', 2)
  cub(8, 0, 7, 4.5, 5, 5, face)
  cub(7.4, 0, 11.6, 3.4, 4, 1.6, '#fffaf0', 2)
  for (let k of [-1, 1]) {
    cub(7.5, 3.3 * k, 10, 1, 2.4, 1, face)
    cub(10.3, 1.5 * k, 9.4, 0.4, 0.7, 0.8, white)
  }
}
const creatureHeight = (o) => (o.k === 'pet' ? 12 : o.kind === 'cow' ? 16 : o.kind === 'sheep' ? 13 : 9)
function creature(o) {
  let s = pose(o),
    a = s.a ?? atan2(p.y - o.y, p.x - o.x),
    hop = s.happy > 0 ? abs(sin(elapsed * 12)) * (o.kind === 'cow' ? 0.8 : 2) : 0,
    [w, d] = o.k === 'pet' ? [14, 7] : o.kind === 'cow' ? [24, 11] : o.kind === 'sheep' ? [17, 10] : [6, 5]
  contactShadow(o.x + 1, o.y - 1, w, d, a)
  model(o.x, o.y, hop + (s.walking ? abs(sin(elapsed * 8)) * 0.25 : 0), a, o)
  if (o.k === 'pet') dogModel(s)
  else if (o.kind === 'cow') cowModel(s)
  else if (o.kind === 'sheep') sheepModel(o, s)
  else chickenModel()
  if (s.happy > 0) {
    // A small floating heart.
    let z = creatureHeight(o) + (1.7 - s.happy) * 7
    model(o.x, o.y, z, heading + PI / 2)
    for (let k of [-1, 1]) cub(k * 0.9, 0, 1, 1.8, 0.6, 1.8, '#ff6b8a', 5)
    cub(0, 0, 0, 1.6, 0.6, 1.4, '#ff6b8a', 5)
  }
}
function chickenModel() {
  for (let j of [-1, 1]) cub(0, j, 0, 0.6, 0.7, 2.7, brass)
  cub(0, 0, 2, 5.5, 4, 4.5, linen)
  cub(-2.9, 0, 4.7, 2, 3, 2.6, white)
  cub(2, 0, 5, 3.3, 3.3, 3.2, white)
  cub(2, 0, 8, 2, 1, 1.6, '#e82d20')
  cub(3.6, 0, 5.7, 1.8, 1.6, 1, brass)
  for (let j of [-1, 1]) cub(2.65, 1.65 * j, 6.8, 0.74, 0.5, 0.74, ink)
}
function rotor(o) {
  let col = o.rank === 1 ? '#63ccff' : o.rank === 2 ? gold : '#ff4031'
  cub(0, 0, 0, 11, 10, 7, iron, 4)
  cub(4, 0, 2, 4, 8, 3, col, 5)
  cub(5, 0, 3, 3, 3, 1, white, 5)
  for (let j of [-1, 1]) {
    cub(0, j * 8, 2, 6, 7, 3, shale)
    cub(0, j * 10, 2, 5, 5, 6, iron)
    cub(0, j * 10, 8, 14, 1.3, 0.8, steel, 0, elapsed * 27)
    cub(0, j * 10, 1, 3, 3, 2, col, 5)
  }
  if (o.rank === 2) {
    cub(0, 0, 7, 8, 8, 2, brass)
    cub(0, 0, 9, 4, 4, 3, gold)
  }
}
function vehicle(o) {
  let v = vehicles[o.model],
    pickup = !o.model,
    black = '#292735'
  cub(0, 0, 3, 49, 18, 5, v[1], 1)
  cub(0, 0, 6, 50, 19, 5, v[2])
  cub(0, 0, 10, 51, 19.6, 2, v[3])
  cub(15, 0, 11, 17, 19, 2, v[2])
  cub(-16, 0, 12, 16, 15, 1, pickup ? '#613737' : v[2])
  if (pickup) {
    for (let s of [-1, 1]) cub(-16, s * 8.8, 12, 18, 1.6, 2.6, v[2])
    cub(-17, 1, 12, 9, 9, 4, board, 1)
  }
  cub(pickup ? 0 : -5, 0, 11, pickup ? 16 : 28, 18, 9, '#233f56')
  for (let s of [-1, 1]) {
    cub(pickup ? 0 : -5, s * 9, 13, pickup ? 13 : 25, 0.6, 6, '#598d9f')
    cub(pickup ? 0 : -5, s * 9.2, 17, pickup ? 13 : 25, 0.48, 1.4, '#8ac7ce')
    cub(7, s * 8.5, 12, 2, 2, 9, v[2])
    cub(-7, s * 8.9, 12, 2, 2, 8, v[2])
    cub(7, s * 10, 13, 2, 3, 2, iron)
    cub(-4, s * 10, 9, 3.4, 0.55, 1, iron)
    cub(24, s * 6.4, 7, 3, 4.4, 3.4, '#ffec9e', 5)
    cub(-25, s * 7.7, 7, 1.8, 3.4, 4, '#ff4626', 5)
    cub(25 * s, 0, 3.8, 3, 20.6, 2.4, steel)
    for (let j of [-1, 1]) {
      let x = 16 * j,
        y = 9 * s
      cub(x, y, 1, 10, 4, 8, black)
      cub(x, y, 0, 7.4, 4.15, 10, black)
      cub(x, 10 * s, 2.5, 5.7, 3, 5.5, steel)
      cub(x, 11.6 * s, 3.7, 3, 1, 3, iron)
      cub(x, y, 10, 12, 4, 1, v[3])
    }
  }
  cub(8, 0, 13, 0.8, 15, 5.8, '#6ab1bf')
  cub(8.7, 0, 17, 0.7, 15, 1.4, '#9ed8df')
  cub(pickup ? 0 : -5, 0, 19, pickup ? 18 : 29, 19, 2, v[2])
  cub(pickup ? 0 : -5, 0, 21, pickup ? 17 : 28, 18, 0.53, v[3])
  cub(25, 0, 6, 2, 8, 4, ink)
  for (let j of [7, 9]) cub(26, 0, j, 0.7, 8, 0.5, steel)
}
function detail(o, r) {
  let k = o.k,
    v = o.v
  switch (k) {
    case 'car':
      vehicle(o)
      break
    case 'fence':
      for (let i of [-10, 10]) {
        plank(i, 0, 0, 3, 3, 14, board)
        plank(i, 0, 13, 3.5, 3.5, 1.4, cedar)
      }
      for (let j of [4, 10]) plank(0, 0, j, 20, 2.4, 2.7, board)
      break
    case 'well':
      for (let j of [-1, 1]) {
        cub(0, 5 * j, 0, 25, 4, 8, shale, 4)
        cub(10 * j, 0, 0, 5, 9, 8, '#9395a0', 4)
        plank(11 * j, 0, 7, 2, 3, 15, beam)
      }
      cub(0, 0, 6, 18, 10, 1, glass)
      for (let i = 0; i < 5; i++) cub(0, 0, 21 + 1.4 * i, 30, 20 - 3 * i, 1.7, '#ce492c', 4)
      plank(0, 0, 15, 22, 2, 2, board)
      cub(0, 0, 9, 0.5, 0.5, 6, cream)
      cub(0, 0, 8, 4, 5, 3, iron)
      break
    case 'lamp':
      plank(0, 0, 0, 2.3, 2.3, 25, beam)
      lantern(0, 0, 25)
      break
    case 'mail':
      plank(0, 0, 0, 2, 2.5, 11, board)
      cub(0, 0, 10, 7, 7, 5, '#ca3021')
      cub(0, 0, 15, 6, 7, 1, '#ec4620')
      cub(0, 3.55, 11, 5, 0.45, 2, ink)
      cub(0, 3.94, 12, 4, 0.45, 0.52, white)
      cub(3, 1, 12, 0.75, 0.75, 8, ink)
      cub(4.6, 1, 18, 4, 0.7, 2.4, '#f23c25')
      break
    case 'sign':
      plank(0, 0, 0, 2, 2, 15, beam)
      plank(0, 0, 10, 17, 2, 7, board)
      for (let s of [-1, 1]) {
        cub(0, s * 1.1, 13, 9, 0.32, 1, cream)
        for (let j = -2; j <= 2; j++) cub(5 - abs(j), s * 1.1, 13 + j, 1.5, 0.4, 1, cream)
      }
      break
    case 'box':
      plank(0, 0, 0, 17, 11, 9, board)
      plank(0, 0, 9, 17.6, 11.5, 2.6, cedar)
      for (let s of [-1, 1]) cub(s * 6, 0, 0, 2, 12, 12, iron)
      cub(0, 6, 6, 3, 1, 4, gold)
      break
    case 'bench':
      for (let s of [-1, 1]) for (let j of [-1, 1]) plank(s * 13, j * 4, 0, 3, 3, 10, beam)
      plank(0, 0, 9.5, 34, 12, 2.6, board)
      cub(2, 0, 12.2, 14, 1.6, 1.3, cedar)
      cub(8, 0, 12.2, 4, 6, 3, shale)
      lantern(-12, 0, 12.4)
      break
    case 'fire':
      for (let i = 0; i < 9; i++)
        cub(7 * sin(i * 0.698), 7 * cos(i * 0.698), 0, 4, 4, 3, stone[2 + (i % 2)], 0, i)
      for (let j = 0; j < 3; j++) cub(0, 0, j * 0.7, 11, 2, 2.6, beam, 1, (PI * j) / 3)
      flame(0, 0, 2)
      break
    case 'rock':
      cub(0, 0, 0, 17, 12, 6 + v * 0.53, stone[2], 4, 0.35)
      cub(-3, 1, 4, 11, 9, 5 + v * 0.36, stone[3], 0, 0.14)
      if (v % 3 === 2)
        for (let j = 0; j < 6; j++) cub(6 * cos(j), 5 * sin(j), 6 + j * 0.65, 3, 2.4, 2.7, gold, 0, j)
      break
    case 'stump':
      cub(0, 0, 0, 10, 9, 4.6, beam, 1)
      cub(0, 0, 4.5, 8, 7, 0.4, cedar, 1)
      break
    case 'trader':
      visitorModel(o)
      break
    case 'bin':
      plank(0, -6, 0, 20, 11, 10, board)
      plank(0, -6, 10, 21, 12, 2.2, cedar)
      for (let s of [-1, 1]) cub(s * 7, -6, 0, 1.6, 11.6, 12.4, iron)
      cub(0, -0.2, 4, 5, 0.6, 4, brass)
      break
    case 'silo':
      for (let i = 0; i < 3; i++) cub(0, -10, 0, 22, 22, 52, i % 2 ? '#c3c8c0' : '#d7d8cd', 4, (i * PI) / 6)
      for (let z of [16, 34])
        for (let i = 0; i < 3; i++) cub(0, -10, z, 22.5, 22.5, 3, '#bd3928', 0, (i * PI) / 6)
      for (let j = 0; j < 6; j++)
        cub(0, -10, 52 + j * 2.2, 22 - j * 3.4, 22 - j * 3.4, 2.3, j % 2 ? '#dc4d2b' : '#953029', 4, j * 0.5)
      plank(0, 1, 0, 8, 1.4, 13, beam)
      break
    case 'sprinkler': {
      let h = (S.clock / 60) % 24
      cub(0, 0, 0, 2.4, 2.4, 4.4, iron)
      cub(0, 0, 4.4, 4.5, 1.2, 1, brass, 0, elapsed * 5)
      if (h > 6 && h < 9 && !raining() && r < 150)
        for (let j = 0; j < 8; j++) {
          let a = elapsed * 5 + (j % 2) * PI,
            q = 2 + (j >> 1) * 4
          cub(cos(a) * q, sin(a) * q, 5.5 - q * 0.2, 1, 1, 1, '#9ef1ff', 5)
        }
      break
    }
  }
}
