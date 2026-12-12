// Tiny hand-drawn stamps, pressed flowers and seasonal postcards.
icon('sealed', () => {
  border(1, 5, 22, 15, '#ffda90', ink, 2)
  box(3, 7, 18, 6, '#ffefbd')
  for (let x of [3, 20]) {
    line(x, 17, 12, 10, '#d4945c')
    line(x, 7, 12, 14, '#955256')
    line(x, 6, 12, 13, '#fff9db')
  }
  oval(12, 14, 4, 4, '#8e374b')
  oval(12, 13, 3, 3, '#e35c59')
  box(11, 12, 3, 1, '#ffb988')
})
icon('wishLamp', () => {
  border(8, 1, 8, 4, '#995444')
  border(5, 4, 14, 15, '#e27843', ink, 2)
  box(7, 6, 10, 10, '#ffb953')
  box(9, 6, 6, 10, '#ffef95')
  box(11, 7, 2, 8, '#fffcdd')
  border(7, 17, 10, 4, '#ad5243')
  box(11, 20, 2, 3, gold)
  glint(20, 4)
})
for (let s = 0; s < 4; s++) {
  icon('wild' + s, () => {
    line(13, 21, 10, 8, '#184e4c', 2)
    line(13, 20, 10, 9, '#78b454')
    oval(8, 16, 4, 2, '#67ae57')
    oval(16, 13, 4, 2, '#b7e46d')
    let n = [5, 9, 7, 6][s],
      col = ['#ff97b2', '#fff3c1', '#ff914d', '#caf5ff'][s]
    for (let j = 0; j < n; j++) {
      let a = (j * TAU) / n,
        x = 10 + sin(a) * 5,
        y = 8 + cos(a) * 5
      oval(x, y, 2, s === 0 ? 3 : 2, col)
      box(x, y - 1, 1, 1, white)
    }
    oval(10, 8, 3, 3, '#994246')
    oval(10, 7, 2, 2, gold)
  })
  for (let dusk of [false, true])
    sprite((dusk ? 'dusk' : 'view') + s, 270, 66, () => {
      let r = rng(932),
        hill = ['#5d9975', '#53926d', '#bd6652', '#93b3cb'][s],
        leaf = ['#f99eb1', '#99c955', '#ef9339', '#e2f4ff'][s]
      let sky = dusk
        ? ['#2d315d', '#614c84', '#b06997', '#e38586', '#ffb979']
        : ['#48a5c8', '#61c8d8', '#88dadb', '#bcecd8', '#ffedb4']
      for (let i = 0; i < 5; i++) box(0, [0, 10, 18, 25, 31][i], 270, 18, sky[i])
      for (let j = 0; j < 42; j++) {
        let x = r() * 270,
          y = r() * 22
        if (dusk) box(x, y, 1, 1, '#ffefc0')
        else if (j % 5 === 0) {
          oval(x, y, 9, 1, '#fcf2db')
          oval(x + 2, y - 2, 4, 2, '#fcf2db')
          box(x - 16, y + 3, 8, 1, '#fcf2db')
        }
      }
      oval(180, 16, 10, 10, dusk ? '#ffe39d' : '#ffed9e')
      oval(180, 16, 8, 8, '#fff7ce')
      if (dusk) {
        oval(176, 13, 7, 7, sky[1])
        glint(208, 6)
      }
      for (let layer = 0; layer < 3; layer++)
        for (let x = 0; x < 270; x++) {
          let y = 29 + layer * 5 + 5 * sin(x / 14 + layer * 2) + 3 * sin(x / 8) + 1.5 * sin(x / 4) + r() * 2
          box(
            x,
            y,
            1,
            47 - y,
            (dusk ? ['#785783', '#584e79', '#383d64'] : ['#86b1ba', '#538c93', hill])[layer],
          )
        }
      box(0, 45, 270, 22, dusk ? '#3e496f' : '#4597ae')
      for (let j = 0; j < 96; j++) {
        let x = r() * 270,
          y = 45 + r() * 21
        box(x, y, 2 + r() * 8, 1, dusk ? '#6b6587' : '#82d5d6')
        if (j % 5 === 0) box(168 + r() * 18, y, 2 + r() * 6, 1, dusk ? '#edaa8e' : '#fff3bf')
      }
      const pine = (x, y, h) => {
        box(x - 1, y - 7, 2, 8, '#46304b')
        for (let j = 0; j < 3; j++)
          for (let t = 0; t < h * 0.44; t++) {
            let w = floor(t * 0.48)
            box(x - w, y - h + j * h * 0.24 + t, 2 * w + 1, 1, dusk ? '#282543' : '#235961')
            if (t % 4 === 2)
              box(
                x - w,
                y - h + j * h * 0.24 + t,
                w + 1,
                1,
                dusk ? '#4e4463' : s === 3 ? '#cae2ec' : '#3b7971',
              )
          }
      }
      for (let x = 0; x < 270; x += 6) if (x < 154 || x > 199) pine(x, 45, 5 + r() * 12)
      oval(251, 47, 55, 5, dusk ? '#312c4c' : hill)
      for (let x = 196; x < 270; x += 6) if (x < 212 || x > 235) pine(x, 45, 14 + r() * 17)
      // The lamplit cottage and its stone chimney.
      border(212, 32, 22, 14, dusk ? '#895068' : '#ffc68b', '#4f344a')
      box(228, 21, 4, 11, '#543346')
      for (let j = 0; j < 4; j++) oval(230 + j * 2, 18 - j * 3, 1 + j, 1, '#ffe1ce9c')
      for (let i = 0; i < 12; i++) {
        box(222 - i, 22 + i, 3 + 2 * i, 2, '#4e3045')
        box(223 - i, 23 + i, 1 + 2 * i, 1, i % 3 === 0 ? '#a03b4f' : s === 3 ? white : '#db5955')
      }
      for (let x of [214, 228]) {
        border(x, 36, 5, 6, '#fff09b', '#764259')
        box(x + 2, 37, 1, 4, '#ffbf64')
      }
      border(220, 37, 6, 9, '#995147')
      for (let x = 111; x < 205; x += 13) {
        box(x, 42, 2, 14, '#392a46')
        box(x, 41, 3, 2, gold)
      }
      box(111, 48, 90, 3, '#513047')
      box(111, 47, 90, 1, '#da8657')
      for (let x = 104; x < 208; x++) {
        let y = 28 + 7 * sin(((x - 104) * PI) / 104)
        box(x, y, 1, 1, '#372644')
        if (x % 13 === 0) {
          box(x - 1, y + 1, 4, 6, '#ce5755')
          box(x, y + 2, 2, 4, '#ffe486')
          box(x, 52 + r() * 7, 4, 1, '#ffb965')
        }
      }
      for (let side of [0, 270]) {
        oval(side, 65, 69, 10, dusk ? '#29243e' : '#244e53')
        for (let j = 0; j < 22; j++) {
          let x = side + (side ? -1 : 1) * r() * 62,
            y = 58 + r() * 10
          oval(x, y, 5, 4, dusk ? '#463558' : hill)
          box(x, y - 4, 3, 2, leaf)
        }
        pine(side + (side ? -12 : 12), 64, 56)
      }
    })
}
function seasonalBreeze(x0, y0, w, h) {
  const s = season(),
    snow = s === 3,
    count = snow && raining() ? 122 : s === 1 ? 0 : 15
  if (raining() && !snow) return
  for (let j = 0; j < count; j++) {
    let t = elapsed * (0.7 + (j % 8) * 0.1)
    let x = (w + j * 137.61 + t * 12 + sin(t * 2 + j) * 8) % w,
      y = (j * 79.3 + t * (snow ? 25 : 17)) % h
    if (!classic && handDepth[floor(x) + floor(y) * W]) continue
    let color = snow ? '#eeffffdc' : s === 2 ? '#ffab4ebc' : '#ffc4d1cf'
    box(x0 + x, y0 + y, snow ? (j % 3 ? 1 : 2) : 2, 1, color)
    if (!snow && sin(j + t * 3) > 0.1) box(x0 + x + 1, y0 + y + 1, 2, 1, color)
  }
}
// The same lanterns are rendered in both perspectives. Their paths follow the bend.
function floatLamps(topDown) {
  if (dist(p, oldBridge) > 540) return
  const released = almanac().played === day(),
    count = released ? 27 : 6
  let tint = ['#ff967d', '#ffd75b', '#ff803a', '#acddff'][season()]
  for (let i = 0; i < count; i++) {
    let t = elapsed * 2.2 + i * 35.73
    let y = roadY(194) + (i % 3 ? 42 + (t % 156) : -42 - (156 - (t % 156)))
    let x = river(y) + sin(i * 25 + elapsed * 0.12) * (width(y) - 8),
      bob = sin(t) * 0.5
    if (topDown) {
      if (x < camX - 30 || x > camX + worldW + 30 || y < camY - 30 || y > camY + worldH + 30) continue
      glow(x, y - 6, 24, '#ffb6428a')
      draw('wishLamp', x, y + bob, 0.55)
      for (let j = 1; j <= 3; j++) box(x - 2 + sin(j + t), y + 3 * j, 6 - j, 1, tint)
    } else if (visible(x, y, 12)) {
      model(x, y, 0, t * 0.1)
      cub(0, 0, 1, 9, 9, 1.6, '#803937')
      cub(0, 0, 2 + bob, 6, 6, 7, tint, 5)
      cub(0, 0, 4 + bob, 6.3, 6.3, 3, '#fff49f', 5)
      cub(0, 0, 9 + bob, 7, 7, 1, '#aa5039')
      cub(0, 0, 10 + bob, 3, 3, 1, '#fff5ae', 5)
      warmLight(0, 0, 5, 15)
      for (let j = 1; j <= 3; j++) cub(sin(t + j), j * 4, 0.21, 5 - j, 0.6, 0.12, tint, 5)
    }
  }
}
