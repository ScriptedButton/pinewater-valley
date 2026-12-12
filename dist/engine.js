// Pinewater software rasterizer. Z is elevation. Every vertex is projected
// from world space and clipped before perspective division. Pixels carry
// inverse depth and a pick ID, so tapping always resolves the visible surface.
const screenCanvas = $('world'),
  ctx = screenCanvas.getContext('2d', { alpha: false })
let W, H, fx, cx, cy, imageFrame, pixels, depth, pickIds, eyeX, eyeY, eyeZ, forwardX, forwardY, ct, st
let fogColor,
  fogNear = 220,
  fogFar = 535,
  light = 1,
  sunset = 0,
  rainy = false,
  insideLight = 0,
  held = false
let ambientR = 1,
  ambientG = 1,
  ambientB = 1,
  sequence = [],
  objectID = 0
const NEAR = 0.64
function resize() {
  if (classic) return resizeClassic()
  let scale = clamp(Math.sqrt((innerWidth * innerHeight) / 239000), 1, 6)
  W = screenCanvas.width = round(innerWidth / scale)
  H = screenCanvas.height = round(innerHeight / scale)
  cx = W / 2
  cy = H / 2
  fx = max(W * 0.48, H * 0.64) * Math.pow(S.zoom, 0.75)
  worldW = worldH = 920
  ctx.imageSmoothingEnabled = false
  imageFrame = ctx.createImageData(W, H)
  pixels = new Uint32Array(imageFrame.data.buffer)
  depth = new Float32Array(W * H)
  pickIds = new Uint16Array(W * H)
  loadScene()
}
const rgb = (r, g, b) => 0xff000000 | (clamp(b, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(r, 0, 255)
const colorCache = new Map()
function color(v) {
  if (typeof v === 'number') return v
  if (!colorCache.has(v)) {
    let i = parseInt(v.slice(1, 7), 16)
    colorCache.set(v, rgb(i >> 16, (i >> 8) & 255, i & 255))
  }
  return colorCache.get(v)
}
function blend(a, b, k) {
  return rgb(
    (a & 255) * (1 - k) + (b & 255) * k,
    ((a >> 8) & 255) * (1 - k) + ((b >> 8) & 255) * k,
    ((a >> 16) & 255) * (1 - k) + ((b >> 16) & 255) * k,
  )
}
function scaleRGB(col, k) {
  return rgb((col & 255) * k, ((col >> 8) & 255) * k, ((col >> 16) & 255) * k)
}
function camera(x, y, z, a, e) {
  eyeX = x
  eyeY = y
  eyeZ = z
  forwardX = cos(a)
  forwardY = sin(a)
  ct = cos(e)
  st = sin(e)
}
function project(x, y, z) {
  x -= eyeX
  y -= eyeY
  z -= eyeZ
  let f = x * forwardX + y * forwardY,
    d = f * ct + z * st
  return { x: cx + (fx * (y * forwardX - x * forwardY)) / d, y: cy + (fx * (f * st - z * ct)) / d, d }
}
function unproject(u, v, d) {
  let vertical = ((cy - v) * d) / fx,
    side = ((u - cx) * d) / fx,
    f = d * ct - vertical * st
  return {
    x: eyeX + f * forwardX - side * forwardY,
    y: eyeY + f * forwardY + side * forwardX,
    z: eyeZ + vertical * ct + d * st,
  }
}
function pickAt(u = cx, v = cy) {
  let i = clamp(floor(v), 0, H - 1) * W + clamp(floor(u), 0, W - 1)
  return { object: sequence[pickIds[i]], where: depth[i] > 0 ? unproject(u, v, 1 / depth[i]) : null }
}
const patterns = Array.from({ length: 7 }, (_, kind) => {
  let r = rng(557 + kind),
    a = new Uint8Array(1024)
  for (let i = 0; i < 1024; i++) {
    let x = i % 32,
      y = i >> 5,
      k = r()
    if (kind === 1) k = r() * 0.5 + sin((y + floor(x / 8)) * 0.78) * 0.14 + 0.22
    if (kind === 2) k = 0.4 * r() + 0.43 * sin(floor(y / 2) * 2 + floor(x / 3) * 1.59) + 0.29
    if (kind === 3) k = y % 5 === 0 ? 0.08 : y % 5 === 1 ? 0.84 : 0.41 + 0.32 * r()
    if (kind === 4) k = y % 6 === 0 || (x + floor(y / 6) * 6) % 12 === 0 ? 0.12 : r() * 0.5 + 0.25
    if (kind === 5) k = 0.48 + r() * 0.1
    if (kind === 6) k = 0.32 + r() * 0.5
    a[i] = clamp(floor(k * 8), 0, 7)
  }
  return a
})
const ramp = new Int32Array(8),
  strength = [0.19, 0.34, 0.31, 0.36, 0.46, 0.06, 0.48]
let castingShadow = false,
  fogAmount,
  mapSource = null,
  pattern = patterns[0]
function surface(base, lum, kind, z) {
  pattern = patterns[kind]
  let col = color(base)
  let r = col & 255,
    g = (col >> 8) & 255,
    b = (col >> 16) & 255
  let fog = held ? 0 : clamp((z - fogNear) / (fogFar - fogNear), 0, 1)
  fog = fog * fog * (3 - 2 * fog)
  let glow = kind === 5
  let dr = glow ? 1 : ambientR,
    dg = glow ? 1 : ambientG,
    db = glow ? 1 : ambientB
  let l = lum * (1 - fog),
    aa = (fogColor & 255) * fog,
    bb = ((fogColor >> 8) & 255) * fog,
    cc = ((fogColor >> 16) & 255) * fog
  let s = strength[kind] * max(0.13, 1 - z / 350)
  for (let i = 0; i < 8; i++) {
    let v = (1 + (s * (i - 3.5)) / 4) * l
    ramp[i] = rgb(aa + r * v * dr, bb + g * v * dg, cc + b * v * db)
  }
}
function vertex() {
  return { a: 0, b: 0, d: 0, s: 0, t: 0, x: 0, y: 0, q: 0, u: 0, v: 0 }
}
const vs = Array.from({ length: 8 }, vertex),
  clips = Array.from({ length: 8 }, vertex),
  quadList = new Array(6),
  faceList = new Array(4)
function cameraPoint(v, x, y, z) {
  x -= eyeX
  y -= eyeY
  z -= eyeZ
  let f = x * forwardX + y * forwardY
  v.a = (y * forwardX - x * forwardY) * fx
  v.b = (f * st - z * ct) * fx
  v.d = f * ct + z * st
}
function quad(a, b, d, e, w, h) {
  a = vs[a]
  b = vs[b]
  d = vs[d]
  e = vs[e]
  if (a.d < NEAR && b.d < NEAR && d.d < NEAR && e.d < NEAR) return
  a.s = e.s = a.t = b.t = 0
  b.s = d.s = w
  d.t = e.t = h
  let n = 0
  if (a.d < NEAR || b.d < NEAR || d.d < NEAR || e.d < NEAR) {
    faceList[0] = a
    faceList[1] = b
    faceList[2] = d
    faceList[3] = e
    let u = e
    for (let j = 0; j < 4; j++) {
      let v = faceList[j]
      if (u.d < NEAR !== v.d < NEAR) {
        let t = (NEAR - u.d) / (v.d - u.d),
          k = clips[n]
        k.a = u.a + (v.a - u.a) * t
        k.b = u.b + (v.b - u.b) * t
        k.d = NEAR
        k.s = u.s + (v.s - u.s) * t
        k.t = u.t + (v.t - u.t) * t
        quadList[n++] = k
      }
      if (v.d >= NEAR) quadList[n++] = v
      u = v
    }
  } else {
    quadList[0] = a
    quadList[1] = b
    quadList[2] = d
    quadList[3] = e
    n = 4
  }
  for (let j = 0; j < n; j++) {
    let v = quadList[j],
      q = 1 / v.d
    v.q = q
    v.x = cx + v.a * q
    v.y = cy + v.b * q
    v.u = v.s * q
    v.v = v.t * q
  }
  for (let j = 2; j < n; j++) tri(quadList[0], quadList[j - 1], quadList[j])
}
// Horizontal spans with perspective-correct texture interpolation.
function tri(a, b, d) {
  let t
  if (a.y > b.y) {
    t = a
    a = b
    b = t
  }
  if (b.y > d.y) {
    t = d
    d = b
    b = t
  }
  if (a.y > b.y) {
    t = a
    a = b
    b = t
  }
  let start = max(0, ceil(a.y)),
    end = min(H, ceil(d.y))
  if (end <= start || max(a.x, b.x, d.x) < 0 || min(a.x, b.x, d.x) >= W) return
  let x1 = b.x - a.x,
    y1 = b.y - a.y,
    x2 = d.x - a.x,
    y2 = d.y - a.y
  let det = x1 * y2 - y1 * x2
  if (abs(det) < 0.018) return
  let invDet = 1 / det,
    q1 = b.q - a.q,
    q2 = d.q - a.q,
    u1 = b.u - a.u,
    u2 = d.u - a.u,
    v1 = b.v - a.v,
    v2 = d.v - a.v
  let dq = (q1 * y2 - q2 * y1) * invDet,
    dyq = (q2 * x1 - q1 * x2) * invDet,
    du = (u1 * y2 - u2 * y1) * invDet,
    dyu = (u2 * x1 - u1 * x2) * invDet,
    dv = (v1 * y2 - v2 * y1) * invDet,
    dyv = (v2 * x1 - v1 * x2) * invDet
  let s1 = x1 / (y1 || 1),
    s2 = x2 / y2,
    s3 = (d.x - b.x) / (d.y - b.y || 1)
  for (let j = start; j < end; j++) {
    let yy = j - a.y,
      L = a.x + s2 * yy,
      R = j < b.y ? a.x + s1 * yy : b.x + s3 * (j - b.y)
    let begin = max(0, ceil(min(L, R))),
      stop = min(W, ceil(max(L, R)))
    if (begin >= stop) continue
    let xx = begin - a.x,
      q = a.q + yy * dyq + xx * dq,
      u = a.u + yy * dyu + xx * du,
      v = a.v + yy * dyv + xx * dv
    let i = j * W + begin,
      lim = j * W + stop
    if (mapSource) {
      for (; i < lim; i++, q += dq, u += du, v += dv) {
        if (q <= depth[i] * 1.000002) continue
        let z = 1 / q,
          x = min(159, max(0, (u * z) | 0)),
          y = min(159, max(0, (v * z) | 0)),
          a = mapSource[y * C + x]
        if (held) {
          pixels[i] = blend(a, 0xffa78865, 0.1)
          depth[i] = q
          continue
        }
        let haze = clamp((z - fogNear) / (fogFar - fogNear), 0, 1),
          m = haze * haze * (3 - 2 * haze)
        pixels[i] = rgb(
          (a & 255) * ambientR * (1 - m) + (fogColor & 255) * m,
          ((a >> 8) & 255) * ambientG * (1 - m) + ((fogColor >> 8) & 255) * m,
          ((a >> 16) & 255) * ambientB * (1 - m) + ((fogColor >> 16) & 255) * m,
        )
        depth[i] = q
      }
    } else if (castingShadow) {
      for (; i < lim; i++, q += dq) if (q > depth[i]) pixels[i] = blend(pixels[i], 0xff402433, 0.38)
    } else {
      for (; i < lim; i++, q += dq, u += du, v += dv) {
        if (q <= depth[i] * 1.000002) continue
        let z = 1 / q
        pixels[i] = ramp[pattern[(((u * z) | 0) & 31) + ((((v * z) | 0) & 31) << 5)]]
        depth[i] = q
        pickIds[i] = objectID
      }
    }
  }
}
let originX = 0,
  originY = 0,
  originZ = 0,
  co = 1,
  si = 0,
  groupLight = 1
function model(x, y, z = 0, a = 0, entity = null) {
  originX = x
  originY = y
  originZ = z
  co = cos(a)
  si = sin(a)
  groupLight = 1
  objectID = entity ? sequence.push(entity) - 1 : 0
}
// Planks and voxels are solid cuboids. Back faces are rejected
// in the local coordinate system before projection.
function cub(x, y, z, w, d, h, base, kind = 0, angle = 0) {
  let X = originX + x * co - y * si,
    Y = originY + x * si + y * co,
    Z = z + originZ
  let A = co,
    B = si
  if (angle) {
    let ca = cos(angle),
      sa = sin(angle)
    A = co * ca - si * sa
    B = si * ca + co * sa
  }
  let rx = eyeX - X,
    ry = eyeY - Y,
    rz = eyeZ - Z
  let f = -rx * forwardX - ry * forwardY,
    r = -ry * forwardX + rx * forwardY
  let u = rx * A + ry * B,
    v = ry * A - rx * B,
    depth0 = f * ct + (0.5 * h - rz) * st
  let radius = (w + d + h) * 0.5
  if (
    depth0 + radius < NEAR ||
    abs(r) * fx > cx * depth0 + (cx + fx) * radius ||
    abs(f * st + (0.5 * rz + 0.5 * (rz - h)) * ct) * fx > cy * depth0 + (cy + fx) * radius
  )
    return
  let l = w * 0.5,
    k = d * 0.5
  for (let j = 0; j < 4; j++) {
    let a = j & 1 ? l : -l,
      b = j & 2 ? k : -k,
      xx = X + a * A - b * B,
      yy = Y + a * B + b * A
    cameraPoint(vs[j], xx, yy, Z)
    cameraPoint(vs[j + 4], xx, yy, Z + h)
  }
  if (rz > h) {
    surface(base, 1.105 * groupLight, kind, depth0)
    quad(4, 5, 7, 6, w, d)
  } else if (rz < 0 && Z > 0) {
    surface(base, 0.61 * groupLight, kind, depth0)
    quad(0, 1, 3, 2, w, d)
  }
  if (abs(u) > l) {
    let a = u > 0 ? 1 : 0
    surface(base, groupLight * (0.825 + (0.155 * B - 0.135 * A) * (u > 0 ? 1 : -1)), kind, depth0)
    quad(a, a + 2, a + 6, a + 4, d, h)
  }
  if (abs(v) > k) {
    let b = v > 0 ? 2 : 0
    surface(base, groupLight * (0.825 + (0.155 * A + 0.135 * B) * (v > 0 ? 1 : -1)), kind, depth0)
    quad(b, b + 1, b + 5, b + 4, w, h)
  }
}
function visible(x, y, r) {
  let dx = x - eyeX,
    dy = y - eyeY,
    f = forwardX * dx + forwardY * dy
  return (
    f > -r - abs(st) * 90 &&
    f < 580 + r &&
    abs(dy * forwardX - dx * forwardY) < (max(0, f) * cx) / fx + r * 2 + abs(st) * 120
  )
}
function patch(a) {
  let x = a.X,
    y = a.Y
  if (!visible(x + 80, y + 80, 116)) return
  if (!a.g) a.g = drawGround(x, y)
  if (!a.pixels || a.shadow !== shadowState) {
    let b = canvas(C, C),
      old = c
    c = b.getContext('2d')
    c.drawImage(a.g, 0, 0)
    c.translate(-x, -y)
    for (let o of objects) {
      let dx = o.x - x - 80,
        dy = o.y - y - 80
      if (abs(dx) > 168 || abs(dy) > 175 || o.k === 'drone' || o.k === 'car') continue
      let [w, h] = bounds(o)
      if (isRoom(o)) {
        box(o.x - w, o.y - h - 15, w * 2 + 19, h + 15, '#28203c53')
        box(o.x - w - 3, o.y - h - 4, w * 2 + 7, h + 7, '#2e243449')
      } else if (o.k === 'tree') {
        oval(o.x + 25, o.y - 25, 29, 20, '#153b485b')
        line(o.x - 2, o.y - 6, o.x + 21, o.y - 29, '#2441391c', 6)
        oval(o.x, o.y - 3, 11, 7, '#20344266')
      } else if (o.k === 'bush' || w > 0) oval(o.x + 3, o.y - h / 2 - 3, w + 8, h * 0.6 + 6, '#2533494b')
    }
    a.pixels = new Uint32Array(c.getImageData(0, 0, C, C).data.buffer)
    a.shadow = shadowState
    c = old
  }
  mapSource = a.pixels
  cameraPoint(vs[0], x, y, 0)
  cameraPoint(vs[1], x + C, y, 0)
  cameraPoint(vs[2], x + C, y + C, 0)
  cameraPoint(vs[3], x, y + C, 0)
  quad(0, 1, 2, 3, C, C)
  mapSource = null
}
let shadowState = ''

function atmosphere() {
  let hour = (S.clock / 60) % 24
  light = clamp(min((hour - 5) / 2, (21 - hour) / 3), 0, 1)
  night = 1 - light
  sunset = max(0, 1 - min(abs(hour - 6.6), abs(hour - 18.4)) / 2.1)
  rainy = raining()
  let factor = rainy ? 0.79 : 1
  let warmInside = insideBuilding() ? 0.24 : 0
  ambientR = (0.32 + 0.72 * light + warmInside * night) * factor
  ambientG = (0.395 + 0.62 * light - 0.185 * sunset + warmInside * 0.67 * night) * factor
  ambientB = 0.615 + 0.38 * light - 0.26 * sunset + warmInside * 0.26 * night
  fogNear = rainy ? 92 : 182
  fogFar = rainy ? 392 : 520
  fogColor = blend(color('#293558'), blend(color(rainy ? '#b5ced1' : '#a8cbae'), color('#ffac7c'), sunset), light)
  let blue = blend(color('#151b46'), blend(color(rainy ? '#7895ae' : '#43adec'), color('#7d8acf'), sunset), light)
  let horizon = blend(color('#645079'), blend(color('#d7f6ef'), color('#ffcc92'), sunset), light)
  let mid = cy + (fx * st) / ct
  for (let j = 0; j < H; j++) {
    let k = clamp((mid - j) / (fx * 0.48), 0, 1)
    pixels.fill(j > mid ? fogColor : blend(horizon, blue, 1 - (1 - k) ** 2), j * W, j * W + W)
  }
  let sunA = -1.93 + (hour - 8) * 0.265,
    sunElev = 0.315 + 0.24 * max(0, sin((hour - 8) * 0.34))
  let sun = project(eyeX + cos(sunA) * 700, eyeY + sin(sunA) * 700, eyeZ + sunElev * 700)
  if (sun.d > 0 && !rainy) {
    let R = fx * 0.237
    for (let y = max(0, floor(sun.y - R)); y < min(H, sun.y + R); y++)
      for (let x = max(0, floor(sun.x - R)); x < min(W, sun.x + R); x++) {
        let d = sqrt((x - sun.x) ** 2 + (y - sun.y) ** 2) / R
        if (d < 1)
          pixels[x + y * W] = blend(
            pixels[x + y * W],
            color(night > 0.6 ? '#fffde4' : '#fff6bb'),
            d < 0.18 ? 1 : 0.7 * (1 - d) ** 3,
          )
      }
  }
  if (night > 0.2) {
    for (let j = 0; j < 210; j++) {
      let a = j * 2.399963,
        e = (j * 0.42863) % 1.5,
        v = project(eyeX + cos(a) * 600, eyeY + sin(a) * 600, eyeZ + e * 600)
      if (v.d > 0 && v.x > 0 && v.x < W && v.y > 0 && v.y < H)
        pixels[(v.x | 0) + (v.y | 0) * W] = blend(blue, -1, night * (0.72 + 0.25 * sin(elapsed * 2 + j)))
    }
  }
  // A rolling, stepped alpine skyline wraps continuously through 360 degrees.
  const azimuth = atan2(forwardY, forwardX)
  for (let x = 0; x < W; x++) {
    let angle = azimuth + atan2((x - cx) * ct, fx),
      t = round(angle * 360) / 360
    let q = sqrt(1 + (((x - cx) * ct) / fx) ** 2)
    function height(n) {
      return clamp(round(cy + (fx * (st - n * q * ct)) / max(0.01, ct + n * q * st)), 0, H)
    }
    function strip(y, z, col) {
      for (let j = y * W + x, e = z * W + x; j < e; j += W) pixels[j] = col
    }
    let fl = t - elapsed * 0.004
    if (night < 0.9 && !rainy) {
      for (let k = 0; k < 2; k++) {
        let l = fl + 2 * k,
          xx = floor(l * 68) / 68
        let v = sin(xx * 13) + cos(xx * 7) + sin(xx * 41) * 0.55 + cos(xx * 83) * 0.3
        if (v > 0.23) {
          let bottom = 0.21 + 0.157 * k + 0.027 * sin(xx * 5),
            top = bottom + 0.015 + 0.051 * v,
            shadow = 0.015 + 0.012 * sin(xx * 30)
          strip(height(top), height(bottom + shadow), blend(color('#586186'), color('#fffce1'), light))
          strip(height(bottom + shadow), height(bottom), blend(color('#515986'), color('#daecf2'), light))
        }
      }
    }
    let ht =
      0.185 +
      0.043 * sin(9 * t) +
      0.037 * sin(15 * t) +
      0.036 * cos(t * 33) +
      0.017 * sin(t * 71) +
      0.008 * cos(211 * t)
    let cliff = cos(33 * t) * 0.6 + cos(77 * t) * 0.4 + sin(23 * t) > 0.25
    let snow = 0.207 + 0.013 * sin(53 * t) + 0.008 * cos(113 * t) + 0.003 * cos(405 * t)
    if (ht > snow)
      strip(height(ht), height(snow), blend(color('#626c96'), color(cliff ? '#fff5d7' : '#d5edfa'), light))
    strip(
      height(min(ht, snow)),
      height(-0.01),
      blend(color('#323d67'), color(cliff ? '#9bc5d4' : '#83accb'), light),
    )
    let ridge = 0.102 + 0.033 * sin(t * 17) + 0.014 * cos(49 * t) + 0.008 * sin(t * 98) + abs(sin(247 * t)) * 0.012
    strip(height(ridge), height(-0.005), blend(color('#293355'), color(rainy ? '#809faf' : '#629b9c'), light))
  }
}

// Depth-test a translucent footprint against the ground without changing pick IDs.
function contactShadow(x, y, w, d, a) {
  const co = cos(a),
    si = sin(a)
  for (let i = 0; i < 4; i++) {
    let u = (i & 1 ? 0.5 : -0.5) * w,
      v = (i & 2 ? 0.5 : -0.5) * d
    cameraPoint(vs[i], x + u * co - v * si, y + u * si + v * co, 0.12)
  }
  castingShadow = true
  quad(0, 1, 3, 2, 1, 1)
  castingShadow = false
}

// Small warm pools of lantern light are clipped by the scene depth buffer.
const lamps = []
function warmLight(x, y, z, r) {
  let a = project(originX + x * co - y * si, originY + x * si + y * co, originZ + z)
  if (a.d > 3 && a.d < 200 && a.x > 0 && a.x < W && a.y > 0 && a.y < H) lamps.push({ ...a, r })
}
function lampGlow() {
  for (let a of lamps) {
    let x = round(a.x),
      y = round(a.y)
    if (depth[y * W + x] > 1 / (a.d - 4)) continue
    let rad = min(H * 0.54, (fx * a.r) / a.d),
      rr = 1 / (rad * rad),
      power = 0.23 + night * 0.54
    for (let j = max(0, y - floor(rad)); j < min(H, y + rad); j++) {
      for (let i = max(0, x - floor(rad)); i < min(W, x + rad); i++) {
        let k = 1 - ((i - x) ** 2 + (j - y) ** 2) * rr
        let idx = j * W + i
        if (k <= 0 || depth[idx] > 1 / (a.d - 3)) continue
        let f = k * k * power,
          b = pixels[idx]
        pixels[idx] = rgb((b & 255) + 94 * f, ((b >> 8) & 255) + 47 * f, ((b >> 16) & 255) + 9 * f)
      }
    }
  }
}
