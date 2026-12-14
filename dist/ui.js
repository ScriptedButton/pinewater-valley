let pics = {},
  msgTimer = 0,
  modalTimer = 0,
  contact = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
function isTouch() {
  return contact || S.touch
}
const pic = (k) =>
  '<img alt="" draggable="false" src="' + (pics[k] || (pics[k] = (art[k] || art.bag).toDataURL())) + '">'
const iconHTML = (k) => '<b>' + pic(k) + '</b>'
document.querySelectorAll('[data-icon]').forEach((e) => (e.innerHTML = pic(e.dataset.icon)))
$('portrait').innerHTML = pic('face')
function say(s) {
  if (mode) {
    if (!$('modalmsg')) $('menu').insertAdjacentHTML('beforeend', '<div id="modalmsg"></div>')
    $('modalmsg').textContent = s
    clearTimeout(modalTimer)
    modalTimer = setTimeout(() => $('modalmsg')?.remove(), 2400)
  }
  $('msg').textContent = s
  clearTimeout(msgTimer)
  msgTimer = setTimeout(() => ($('msg').textContent = ''), 2800)
}
function switchCamera() {
  if (mode && mode !== 'pause') return
  releaseLook()
  // Keep the current action, vehicle, route and world, but discard input
  // coordinates captured by the previous projection.
  mouse = null
  autoAim = true
  drivingLook = 0
  if (currentCar()) heading = currentCar().a
  classic = !classic
  if (classic) faceClassic(heading)
  resize()
  paint()
  updateBar()
  miniMap()
  if (mode === 'pause') openMenu('pause', true)
  else say(classic ? 'Classic 2D  ·  Top-down' : '3D  ·  First person')
  save()
}
function updateBar() {
  $('fishing').hidden = !fishing
  document.body.classList.toggle('classic', classic)
  let name = classic ? 'Switch to 3D first person' : 'Switch to classic 2D'
  $('swapView').setAttribute('aria-label', name)
  $('swapView').title = name + ' (V)'
  setText('nextView', classic ? '3D' : '2D')
  $('lookTip').innerHTML = classic
    ? isTouch()
      ? 'Tap to walk'
      : 'WASD or arrows · Click to walk'
    : '<span>WASD to move · </span>Drag<span> or swipe with two fingers</span> to look<span> · L for free look</span>'
  document.body.classList.toggle('touch', !!isTouch())
  $('bar').innerHTML = currentCar()
    ? '<button class="panel" style="padding:11px 20px" data-do="act">Park & exit ' +
      (isTouch() ? '' : ' [E]') +
      '</button>'
    : toolArt
        .map(
          (k, i) =>
            '<button data-do="slot' +
            i +
            '" aria-label="' +
            slotNames[i] +
            '" title="' +
            slotNames[i] +
            '" class="slot ' +
            (slot === i ? 'active' : '') +
            '">' +
            iconHTML(k) +
            '<kbd>' +
            (i + 1) +
            '</kbd>' +
            (i === 2 ? '<small id="ammo"></small>' : i === 6 ? '<small>Magic</small>' : '') +
            '</button>',
        )
        .join('')
  $('use').innerHTML = currentCar()
    ? 'Exit'
    : fishing
      ? 'Reel'
      : iconHTML(slot === 6 ? 'wand' : toolArt[slot])
  $('interact').style.display = slot === 0 || currentCar() ? 'none' : ''
  $('cancel').classList.toggle('on', !!ghost)
  $('world').style.cursor = slot === 2 || ghost ? 'crosshair' : classic ? 'pointer' : 'grab'
  hud()
}
function setText(k, v) {
  let e = $(k)
  if (e && e.textContent != v) e.textContent = v
}
const objActions = {
  car: 'Drive',
  home: 'Enter house',
  cabin: 'Enter cabin',
  lodge: 'Enter lodge',
  shop: 'Trade',
  trader: 'Trade',
  pet: 'Pet dog',
  garage: 'Garage',
  fire: 'Campfire',
  tower: 'Radio tower',
  mill: 'Mill',
  barn: 'Barn',
  mail: 'Market & jobs',
  box: 'Open chest',
  sign: 'Map',
  well: 'Drink',
  coop: 'Collect eggs',
  tree: 'Chop',
  rock: 'Mine',
  bush: 'Forage',
  bench: 'Craft',
  stump: 'Clear stump',
  bin: 'Ship goods',
  silo: 'Check hay',
  sprinkler: 'Sprinkler',
}
function hud() {
  document.body.classList.toggle('cutaway', classic && !!insideBuilding())
  for (let q of ['hp', 'en']) {
    $(q).style.width = S[q] + '%'
    setText(q + 't', round(S[q]) + ' / 100')
  }
  $('mp').style.width = (magic().mana / maxMana()) * 100 + '%'
  setText('mpt', floor(magic().mana) + ' / ' + maxMana())
  setText('coins', inv.coin)
  setText('ammo', inv.gun)
  let h = floor(S.clock / 60) % 24,
    m = floor(S.clock % 60),
    w = raining() ? 'rain' : h > 5 && h < 19 ? 'sun' : 'moon'
  if ($('weather').dataset.now !== w) {
    $('weather').innerHTML = pic(w)
    $('weather').dataset.now = w
  }
  setText('hour', (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'))
  setText('day', shortDate(day()))
  setText('postCount', unreadLetters() || (riverNight() && almanac().played !== day() ? '♪' : ''))
  let q = mainQuest(),
    ready = stat(q[3]) >= q[4],
    g = farmGoal(),
    have = min(g[4], floor(g[3]())),
    grown = have >= g[4]
  // Keep the chosen track visible unless the other has a reward waiting.
  const story = ready === grown ? ranch().story : ready
  const current = story ? q : g,
    complete = story ? ready : grown
  const count = story ? min(q[4], floor(stat(q[3]))) : have
  $('quest').dataset.do = story ? 'journal' : 'farm'
  setText('title', complete ? (story ? 'Quest complete!' : 'Farm goal complete!') : current[0])
  setText(
    'task',
    complete
      ? 'Claim reward'
      : current[1] +
          (current[4] > 1
            ? '  ' + count.toLocaleString('en-US') + '/' + current[4].toLocaleString('en-US')
            : ''),
  )
  let o = focused(),
    msg = actionHint(o)
  if ($('lookTip')) $('lookTip').hidden = !S.tutorial || !!mode || freeLook
  setText(
    'hint',
    msg && !currentCar() && !ghost && !fishing && slot !== 2 ? (isTouch() ? '' : '[E]  ') + msg : '',
  )
  let k = region(p.x, p.y)
  setText(
    'special',
    ghost
      ? plans[ghost][0] +
          '  ·  ' +
          (['cabin', 'lodge', 'barn', 'coop'].includes(ghost)
            ? 'Tap a green marker'
            : ghost === 'salvage'
              ? 'Tap a structure'
              : 'Tap open ground')
      : slot === 6
        ? spells[magic().spell][0] +
          ' · ' +
          spells[magic().spell][2] +
          ' mana · ' +
          (isTouch() ? 'Tap wand' : 'R or Space')
        : slot === 3
          ? goods[crops[S.seedType]] + '  ·  ' + inv.seed + ' seeds  ·  Tap hoe to change'
          : fishing
            ? ''
            : slot === 5
              ? 'Cast near water'
              : currentCar()
                ? (velocity < 0 ? 'R  ' : '') +
                  round(abs(velocity) * 0.37) +
                  ' km/h  ·  ' +
                  (dist(p, k) < 166 ? k.name : districts[k.b])
                : slot === 2
                  ? arms[S.gunType || 0][0] + '  ·  ' + inv.gun + '  ·  Tap again to switch'
                  : slot === 1
                    ? 'Axe & pick'
                    : '',
  )
  setText('routeHud', S.route ? 'Parcel to ' + S.route.name + ' · ' + ceil(S.route.end - S.time) + 's' : '')
}
let audio,
  master,
  nextNote = 0,
  note = 0
function wakeAudio() {
  if (!S.sound || !window.AudioContext) return
  if (!audio) {
    audio = new AudioContext()
    master = audio.createGain()
    master.gain.value = 0.34
    master.connect(audio.destination)
  }
  if (audio.state === 'suspended') audio.resume().catch(() => {})
}
function tone(h, d, v = 0.19, type = 'sine', end = 0, delay = 0) {
  if (!audio || !S.sound) return
  let t = audio.currentTime + delay,
    o = audio.createOscillator(),
    g = audio.createGain()
  o.type = type
  o.frequency.setValueAtTime(h, t)
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + d)
  g.gain.setValueAtTime(0.001, t)
  g.gain.exponentialRampToValueAtTime(v, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.001, t + d)
  o.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + d + 0.01)
}
function sound(k) {
  if (k === 'win') {
    ;[392, 494, 587, 784].forEach((f, i) => tone(f, 0.45, 0.18, 'triangle', 0, 0.09 * i))
  } else if (k === 'magic') {
    ;[523, 784, 1046, 1568].forEach((f, i) => tone(f, 0.54, 0.14, 'sine', 0, i * 0.055))
  } else if (k === 'shot') tone(231, 0.17, 0.34, 'sawtooth', 28)
  else if (k === 'zap') tone(760, 0.23, 0.14, 'triangle', 86)
  else if (k === 'water') tone(250, 0.24, 0.22, 'sine', 680)
  else if (k === 'bad') tone(180, 0.35, 0.29, 'triangle', 74)
  else if (k === 'chop') tone(138, 0.12, 0.37, 'triangle', 54)
  else if (k === 'motor') tone(45, 0.48, 0.1, 'sawtooth', 97)
  else if (k === 'bark') {
    tone(540, 0.07, 0.17, 'square', 330)
    tone(580, 0.08, 0.15, 'square', 340, 0.14)
  } else if (k === 'moo') tone(150, 0.75, 0.2, 'sawtooth', 104)
  else if (k === 'baa') {
    tone(430, 0.12, 0.12, 'triangle', 390)
    tone(410, 0.32, 0.11, 'triangle', 360, 0.11)
  } else if (k === 'cluck') {
    tone(880, 0.05, 0.11, 'square', 620)
    tone(820, 0.06, 0.09, 'square', 600, 0.09)
  } else tone(k === 'pluck' ? 665 : 445, 0.14, 0.13, 'triangle', k === 'pluck' ? 944 : 531)
}
function audioFrame(dt) {
  if (mode === 'studio' || !audio || !S.sound || document.hidden) return
  nextNote -= dt
  if (nextNote > 0) return
  if (currentCar()) tone(42 + velocity * 0.29, 0.52, 0.059, 'triangle', 38 + velocity * 0.31)
  let root = [146.83, 110, 130.81, 98][floor(note / 8) % 4],
    a = [1, 1.5, 2, 3, 2.5, 1.5, 3, 4][note % 8]
  if (!S.noMusic) {
    if (note % 8 === 0) tone(root / 2, 3, 0.14)
    if (note % 8 !== 5 && note % 8 !== 7) tone(root * a * (night > 0.5 ? 0.75 : 1), 1.46, 0.078, 'sine')
  }
  note++
  nextNote = currentCar() ? 0.33 : night > 0.5 ? 0.69 : 0.46
}
function select(i) {
  if (currentCar()) return
  stopPath()
  ghost = null
  fishing = null
  hold = false
  if (i === 3 && slot === 3) openMenu('seeds')
  if (i === 2 && slot === 2) openMenu('gear')
  slot = i
  if (i === 4) openMenu('build')
  updateBar()
  sound('click')
}
// Free look starts immediately, including in browsers that cannot lock the cursor.
let freeLook = false,
  previousPointer = null
function setFreeLook(active) {
  freeLook = active
  previousPointer = null
  hold = false
  lookDrag = null
  document.body.classList.toggle('freeLook', active)
  $('lookButton').setAttribute('aria-pressed', String(active))
  $('lookButton').title = active
    ? 'Release pointer (L or Esc)'
    : 'Free look (L) · Move one finger without clicking'
}
function releaseLook() {
  setFreeLook(false)
  if (document.pointerLockElement === screenCanvas) document.exitPointerLock()
}
function toggleLook() {
  if (classic || mode) return
  if (freeLook) {
    releaseLook()
    say('Free look off · Swipe with two fingers or drag to look')
    return
  }
  setFreeLook(true)
  say('Free look · Move one finger · L or Esc to release')
  // Older browsers return void and report failure via pointerlockerror.
  try {
    screenCanvas.requestPointerLock?.()?.catch(useUnlockedLook)
  } catch {
    useUnlockedLook()
  }
}
function useUnlockedLook() {
  if (freeLook && !document.pointerLockElement) previousPointer = null
}
function release() {
  if (fishing) fishing.held = false
  releaseLook()
  stopPath()
  stickX = stickY = 0
  joyId = null
  keys = {}
  $('stick').style.transform = 'none'
}
$('fishExit').onclick = finishCast
$('depth').onclick = () => changeDepth()
$('pool').onpointerdown = (e) => {
  if (fishing?.phase === 'choose') {
    const rect = e.currentTarget.getBoundingClientRect()
    changeDepth(e.clientY - rect.top < rect.height * 0.59 ? 'arrowup' : 'arrowdown')
  }
}
$('wind').onpointerdown = (e) => {
  e.preventDefault()
  e.currentTarget.setPointerCapture(e.pointerId)
  reelDown()
}
$('wind').onlostpointercapture =
  $('wind').onpointercancel =
  $('wind').onpointerup =
    () => {
      if (fishing) fishing.held = false
    }
function startUse(e) {
  e.preventDefault()
  if (mode) return
  autoAim = true
  hold = true
  e.currentTarget.setPointerCapture(e.pointerId)
  useTool()
}
$('use').onpointerdown = startUse
$('use').onlostpointercapture = () => (hold = false)
$('pad').onpointerdown = (e) => {
  joyId = e.pointerId
  e.currentTarget.setPointerCapture(joyId)
  joy(e)
}
function joy(e) {
  if (e.pointerId !== joyId) return
  let a = $('pad').getBoundingClientRect(),
    x = e.clientX - a.x - a.width / 2,
    y = e.clientY - a.y - a.height / 2,
    n = max(1, hypot(x, y) / (a.width * 0.34))
  stickX = x / n / (a.width * 0.34)
  stickY = y / n / (a.width * 0.34)
  if (abs(stickX) < 0.15) stickX = 0
  if (abs(stickY) < 0.15) stickY = 0
  $('stick').style.transform = 'translate(' + x / n + 'px,' + y / n + 'px)'
}
$('pad').onpointermove = joy
$('pad').onlostpointercapture = () => {
  stickX = stickY = 0
  joyId = null
  $('stick').style.transform = 'none'
}
$('world').onpointerdown = (e) => {
  if (mode) return
  e.preventDefault()
  if (classic) {
    if (currentCar()) return
    mouse = classicPoint(e)
    autoAim = false
    hold = true
    e.currentTarget.setPointerCapture(e.pointerId)
    useTool(mouse)
    return
  }
  if (freeLook && e.pointerType !== 'touch') {
    if (!document.pointerLockElement) e.currentTarget.setPointerCapture(e.pointerId)
    if (!currentCar()) {
      hold = true
      autoAim = true
      useTool()
    }
    return
  }
  lookDrag = { x: e.clientX, y: e.clientY, id: e.pointerId, total: 0 }
  e.currentTarget.setPointerCapture(e.pointerId)
}
$('world').onpointermove = (e) => {
  if (classic) {
    if (!mode && (e.pointerType === 'mouse' || hold)) mouse = classicPoint(e)
    return
  }
  if (mode || !lookDrag || e.pointerId !== lookDrag.id) return
  let dx = e.clientX - lookDrag.x,
    dy = e.clientY - lookDrag.y
  lookDrag.total += hypot(dx, dy)
  lookDrag.x = e.clientX
  lookDrag.y = e.clientY
  if (lookDrag.total > 3) {
    let f = 2.45 / max(300, min(innerWidth, innerHeight))
    lookBy(dx * f, -dy * f)
  }
}
$('world').onpointerup = (e) => {
  if (classic) {
    hold = false
    return
  }
  if (lookDrag?.id === e.pointerId) {
    if (lookDrag.total <= 3) tapView((e.clientX * W) / innerWidth, (e.clientY * H) / innerHeight)
    lookDrag = null
  }
  if (freeLook) hold = false
}
$('world').onlostpointercapture = $('world').onpointercancel = () => {
  lookDrag = null
  hold = false
  if (isTouch()) mouse = null
}
// Trackpads send two-finger motion as wheel deltas, including fractional
// pixels. Only consume those events while playing in first person.
window.addEventListener(
  'wheel',
  (e) => {
    if (mode || classic || document.hidden || e.ctrlKey || e.metaKey || e.altKey) return
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1
    const dx = e.deltaX * unit,
      dy = e.deltaY * unit
    const distance = hypot(dx, dy)
    if (!distance || !Number.isFinite(distance)) return
    e.preventDefault()
    // Use the device's reported scroll inversion when available. The pause
    // menu can reverse either convention without changing OS preferences.
    const natural = e.webkitDirectionInvertedFromDevice ?? /Mac/.test(navigator.platform)
    const sign = natural !== !!S.reverseSwipes ? -1 : 1
    const scale = sign * min(0.0032, 0.24 / distance)
    lookBy(dx * scale, -dy * scale)
  },
  { passive: false },
)

document.addEventListener('mousemove', (e) => {
  if (classic || mode || !freeLook || document.hidden) return
  if (document.pointerLockElement === screenCanvas) {
    if (e.movementX || e.movementY) lookBy((e.movementX || 0) * 0.003, -(e.movementY || 0) * 0.003)
    return
  }
  // Without native lock, use successive cursor positions. Never interpret
  // entering the window or moving off a menu as a large camera turn.
  if (e.target !== screenCanvas) {
    previousPointer = null
    return
  }
  if (previousPointer) {
    lookBy((e.clientX - previousPointer.x) * 0.0045, (previousPointer.y - e.clientY) * 0.0045)
  }
  previousPointer = Pt(e.clientX, e.clientY)
})
screenCanvas.onpointerleave = () => {
  previousPointer = null
}
document.addEventListener('pointerlockerror', useUnlockedLook)
document.addEventListener('pointerlockchange', () => {
  // An asynchronous request may complete after opening a menu or switching views.
  if (document.pointerLockElement === screenCanvas) {
    if (!freeLook || mode || classic) releaseLook()
    else previousPointer = null
  } else if (freeLook) setFreeLook(false)
})
$('hint').onclick = () => useTool(null, true)
window.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch' && !contact) {
      contact = true
      updateBar()
    }
    wakeAudio()
  },
  { capture: true },
)
window.addEventListener('keydown', (e) => {
  if (mode === 'studio') {
    if (e.key === 'Escape') closeMenu()
    else if (e.target.tagName !== 'INPUT' && !e.ctrlKey && !e.metaKey && !e.altKey) studio.key(e)
    return
  }
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return
  let k = e.key.toLowerCase()
  wakeAudio()
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault()
  if (e.repeat) return
  if (k === 'o' && !fishing) return mode === 'coop' ? closeMenu() : openMenu('coop')
  if (k === 'v') return switchCamera()
  if (fishing && !mode) {
    if (k === 'escape') finishCast()
    if (k === 'arrowup' || k === 'arrowdown' || k === 'd') changeDepth(k)
    if (k === ' ') reelDown()
    if (k === 'p') openMenu('pause')
    return
  }
  if (k === 'l' || (k === 'escape' && freeLook)) return toggleLook()
  if (k === 'escape' || k === 'p') {
    if (mode) closeMenu()
    else if (ghost || fishing) select(0)
    else openMenu('pause')
    return
  }
  if (mode === 'songs' && /^[1-5]$/.test(k)) return doAction('bell:' + k)
  let m = {
    t: 'studio',
    n: 'today',
    g: 'magic',
    7: 'magic',
    m: 'map',
    i: 'bag',
    j: 'journal',
    b: 'build',
    h: 'guide',
    c: 'craft',
    u: 'ranch',
    k: 'farm',
  }[k]
  if (m) {
    if (mode === m) closeMenu()
    else if (m !== 'build' || !currentCar()) openMenu(m)
    return
  }
  if (mode) return
  if (k === 'r') return cast(magic().spell)
  keys[k] = true
  if (+k >= 1 && +k <= 6) select(+k - 1)
  if (k === 'e' || k === 'f') useTool(null, true)
  if (k === ' ') {
    hold = true
    autoAim = true
    useTool()
  }
  if (k === 'q') eat()
})
window.addEventListener('keyup', (e) => {
  if (mode === 'studio') studio.lift(e.code)
  delete keys[e.key.toLowerCase()]
  if (e.key === ' ') {
    hold = false
    if (fishing) fishing.held = false
  }
})
window.addEventListener('blur', () => {
  if (mode === 'studio') studio.stop()
  release()
  save()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (mode === 'studio') studio.stop()
    release()
    save()
    if (!mode && !S.tutorial) openMenu('pause')
  }
})

const btn = (cmd, title, cl = '', disabled = false) =>
  '<button data-do="' +
  cmd +
  '" class="' +
  cl +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  title +
  '</button>'
const card = (h, b, action = '') =>
  '<div class="card"><h2>' + h + '</h2><p>' + b + '</p><div class="btns">' + action + '</div></div>'
const row = (ic, h, desc, action = '') =>
  '<div class="row">' +
  iconHTML(ic) +
  '<div><h3>' +
  h +
  '</h3><p>' +
  desc +
  '</p></div><div class="btns">' +
  action +
  '</div></div>'
const cost = (b) =>
  '<span class="cost">' +
  Object.entries(b)
    .map(([k, n]) => '<span class="' + (inv[k] < n ? 'low' : '') + '">' + n + ' ' + goods[k] + '</span>')
    .join(' · ') +
  '</span>'
const titleCase = (k) => k[0].toUpperCase() + k.slice(1)
const headerNames = {
  ...arcaneTitles,
  ...valleyTitles,
  ...ranchTitles,
  gear: 'Ranger gear',
  collection: 'River almanac',
  routes: 'Courier runs',
  decor: 'Furnishings',
  profile: 'Ranger record',
  coop: 'Multiplayer',
  pause: 'Pinewater Valley',
  bag: 'Backpack',
  journal: 'Field journal',
  map: 'Valley map',
  market: 'Trading post',
  kitchen: 'Camp kitchen',
  home: 'Home sweet home',
  seeds: 'Seed pouch',
  craft: 'Workshop',
  build: 'Construction',
  remove: 'Dismantle structure?',
  garage: 'Motor works',
  guide: 'Field guide',
  relay: 'Radio tower',
  jobs: 'Town contracts',
  records: 'Radio recordings',
  save: 'Manage world',
  confirm: 'Start over?',
  load: 'Import world?',
  travel: 'Travel guide',
  supply: 'Supplies',
}
const navGroups = [
  { farm: 'Farm', ranch: 'Animals', ship: 'Shipping', build: 'Build' },
  { bag: 'Bag', craft: 'Craft', profile: 'Ranger', seeds: 'Seeds' },
  { journal: 'Story', farm: 'Farm', jobs: 'Jobs', records: 'Radio', guide: 'Guide' },
  { pause: 'Options', coop: 'Co-op', guide: 'Guide', save: 'Saves' },
  { market: 'Sell', supply: 'Buy', jobs: 'Jobs', routes: 'Runs' },
  { map: 'Map', travel: 'Travel' },
  arcanePages,
  valleyTabs,
]
let backMode = '',
  pendingSave = null,
  zoomMap = 1,
  atlasPoints = [],
  atlasCenter,
  marketOpen = false
const food = [
  ['tomato', 'Garden salsa', { tomato: 2, carrot: 1 }, 3],
  ['fish', 'River stew', { fish: 1, carrot: 1 }, 4],
  ['wheat', 'Farmhouse toast', { egg: 1, wheat: 2 }, 5],
  ['pumpkin', 'Pumpkin soup', { pumpkin: 1, tomato: 1 }, 6],
  ['milk', 'Farmhouse pancakes', { milk: 1, egg: 1, wheat: 1 }, 7],
]
const shopOffers = [
  ['seed', 10, 12],
  ['heart', 3, 27],
  ['gun', 40, 28],
  ['wood', 12, 52],
  ['stone', 10, 55],
  ['ore', 3, 77],
]
const storyNames = ['Mira', 'Bea', 'Otis', 'Ivy', 'Koa', 'Wren', 'Lena', 'Gus']
function contracts() {
  let r = rng(floor(hash(day(), 813) * 1e9)),
    l = []
  for (let i = 0; i < 5; i++) {
    let k = pick(
      r,
      [
        crops,
        ['fish', 'egg'],
        ['wood', 'stone', 'ore'],
        ['core', 'pumpkin', 'fish'],
        ['tomato', 'wheat', 'carrot'],
      ][i],
    )
    let n = ceil(4 + r() * 4 + min(8, day() * 0.25))
    if (['wood', 'stone'].includes(k)) n *= 3
    if (['fish', 'ore', 'egg', 'core'].includes(k)) n = ceil(n / 3)
    l.push({ k, n, who: pick(r, storyNames), pay: ceil(values[k] * n * 1.9) + 30, id: day() * 10 + i })
  }
  return l
}
function price(k) {
  let a = region(p.x, p.y)
  return round(values[k] * (0.82 + hash(a.i + day(), a.j, Object.keys(values).indexOf(k) + 62) * 0.55))
}
function closeMenu() {
  if (mode === 'studio') studio.stop()
  if (mode === 'build' && !ghost && slot === 4) slot = 0
  mode = ''
  marketOpen = false
  $('cover').hidden = true
  $('modalmsg')?.remove()
  release()
  mouse = null
  updateBar()
  save()
}
function locationLabel() {
  let a = region(p.x, p.y)
  return dist(p, a) < 173 ? a.name : districts[a.b]
}
function openMenu(m, keep = false) {
  if (mode === 'studio') studio.stop()
  let prev = mode,
    scroll = keep ? $('body').scrollTop : 0
  if (m !== 'build' && slot === 4 && !ghost) slot = 0
  if (m === 'market') marketOpen = true
  if (!prev) {
    marketOpen = m === 'market'
    backMode = m
  }
  mode = m
  release()
  $('cover').hidden = false
  $('heading').textContent = headerNames[m]
  $('menu').classList.toggle('valley', Object.hasOwn(valleyTitles, m))
  $('menu').classList.toggle('arcane', Object.hasOwn(arcaneTitles, m))
  let nav = navGroups.find((g) => g[backMode] && g[m]) || navGroups.find((g) => g[m]) || {}
  if (m === 'jobs' && marketOpen) nav = navGroups.find((group) => group.market)
  $('tabs').innerHTML = Object.entries(nav)
    .map(([k, v]) => btn(k, v, k === m ? 'active' : ''))
    .join('')
  let html = '',
    q = mainQuest(),
    statQ = min(q[4], floor(stat(q[3]))),
    ready = statQ >= q[4],
    a = region(p.x, p.y),
    seasonName = ['Spring', 'Summer', 'Autumn', 'Winter'][season()]
  let funds =
    '<div class="split"><h3>' + locationLabel() + '</h3><strong>' + inv.coin + ' crowns</strong></div>'
  html = Object.hasOwn(valleyPages, m)
    ? valleyPages[m]()
    : Object.hasOwn(pages, m)
      ? pages[m]()
      : Object.hasOwn(ranchPages, m)
        ? ranchPages[m]()
        : extraMenu(m)
  if (m === 'coop') html = coopPage()
  if (m === 'pause') {
    html = card(
      locationLabel(),
      seasonName +
        ' · Day ' +
        day() +
        ' · Level ' +
        level() +
        '<br>Progress saves automatically in this browser.',
      btn('close', 'Resume', 'primary') +
        btn('coop', onlineFarm ? 'Room ' + onlineFarm.code : 'Multiplayer · O') +
        btn('saveNow', 'Save now') +
        btn('full', document.fullscreenElement ? 'Exit full screen' : 'Full screen'),
    )
    html += row(
      'map',
      'Camera',
      classic ? 'Classic 2D · Top-down' : '3D · First person',
      btn('camera', classic ? 'Switch to 3D' : 'Switch to 2D', 'primary'),
    )
    if (!classic)
      html += row(
        'hand',
        'Trackpad swipes',
        'Swipe with two fingers to look around. Press L to use one finger.',
        btn('swipeDirection', S.reverseSwipes ? 'Reversed' : 'Standard'),
      )
    html += row(
      'tree01',
      'Camera zoom',
      'Zoom ' + round(S.zoom * 100) + '%',
      btn('smaller', '−', '', S.zoom <= 0.8) + btn('bigger', '+', '', S.zoom >= 1.6),
    )
    html += row(
      'bolt',
      'Sound',
      'Gentle music and game effects.',
      btn('sound', S.sound ? 'Sound on' : 'Muted') + btn('music', S.noMusic ? 'Music off' : 'Music on') + btn('studio', '♫ Music room · T'),
    )
    html += row(
      'hand',
      'Touch controls',
      contact ? 'Active on this device.' : 'Show the stick and action buttons.',
      btn('touch', isTouch() ? 'On' : 'Off', '', contact),
    )
    html += btn('map', 'Open map') + ' ' + btn('journal', 'View journal')
  } else if (m === 'guide') {
    html = card(
      'Around the valley',
      'Tap the camera beside your coins or press V to swap views any time. In 3D, swipe with two fingers, click and drag, or use the arrow keys to look around on foot. Press L for one-finger or mouse look, then L or Esc to release. In classic 2D, the arrow keys move you across the map. Both views support the stick, WASD, Shift to run and tap to walk. Walk through doors or tap them. Tap furniture or press E to interact. Space uses your tool. Keys 1–6 switch tools.',
      '',
    )
    html += card(
      'Wizardry',
      'Press G or tap Magic to cast spells, brew potions and improve crops. R repeats your bound spell. Sell to villagers marked in purple on the map. Find Mira just east of the farmhouse.',
      btn('magic', 'Open grimoire', 'primary'),
    )
    const tips = [
      [
        'dog',
        'Your farm',
        'Pet your dog and every animal once a day to raise their hearts. Build a henhouse or barn, then order livestock from Animals (U). Animals graze on clear days and eat hay in rain and winter. Collect their produce each morning. Put goods in the shipping bin to be paid overnight. Press K for farm goals.',
      ],
      [
        'sprinkler',
        'Clearing land',
        'Chopped trees leave stumps. Hit a stump twice with the axe or E to clear it and collect timber. Sprinklers water the eight fields around them. A silo gathers hay each morning.',
      ],
      [
        'car00',
        'Driving',
        'Tap a vehicle or use E. In classic 2D, steer toward your destination with the stick or movement keys. In 3D, steer left and right, push up to accelerate or down to reverse. Use W / S and A / D on a keyboard. Park with E or Exit.',
      ],
      [
        'hoe',
        'Plant and harvest',
        'Use the hoe on grass or bare soil. Tap the hoe again to switch crops. Water with a second use. Ripe plants stay fresh. A barn doubles nearby yields. Beds advance crops overnight.',
      ],
      [
        'axe',
        'Gather and build',
        'Hold use near trees or rocks. Look for copper flecks. With the hammer, select a building, then tap open grass within reach. Use Dismantle to recover materials.',
      ],
      [
        'gun',
        'Rogue drones',
        'Select the rifle and hold the large action button or Space to target nearby machines. In 3D, face the machine first. Click or tap the world to aim manually. Supplies are sold at postboxes.',
      ],
      [
        'rod',
        'Fishing',
        'Cast from a riverbank or bridge. Choose a fish with ↑ or ↓. Hold Space or the reel button to hook it. Let go during runs and when tension rises, then reel again. Esc packs up. Rain brings rare fish.',
      ],
      [
        'mail',
        'Markets and contracts',
        'Use a red mailbox to sell goods, buy supplies or fulfill jobs. Check your journal for new orders every morning. Find the nearest town by following the road east.',
      ],
      [
        'map',
        'Navigation',
        'Press N for your almanac. Tap the minimap or press M. Mark a destination or choose Travel to revisit towns. Esc pauses. I opens your bag, J your journal, B the build menu, C the workshop and Q eats a meal.',
      ],
      [
        'home',
        'A place to return to',
        'Houses restore you, set your return point and let you cook. If you fall, you’ll lose up to 50 crowns and wake up at home. Your world pauses when a menu opens.',
      ],
    ]
    html += tips.map((v) => row(...v)).join('')
  } else if (m === 'save') {
    html = card(
      'World ' + S.seed,
      'Day ' +
        day() +
        ' · ' +
        round(S.time / 60) +
        ' minutes in the valley. Your save stays in this browser. To move to another device, export a file and import it there.',
      btn('saveNow', 'Save now', 'primary') + btn('export', 'Export') + btn('import', 'Import'),
    )
    html += card(
      'New valley',
      'A different seed creates new forests, mineral deposits, towers and settlements. Export the current world first if you want to keep it.',
      btn('confirm', 'New world', 'danger'),
    )
  } else if (m === 'confirm') {
    html = card(
      'Replace this world?',
      'Starting over replaces your current autosave. Enter a number to replay a specific seed or leave it blank.<input id="seedinput" inputmode="numeric" type="number" placeholder="Random seed">',
      btn('reset', 'Replace and play', 'danger') + btn('save', 'Cancel'),
    )
  } else if (m === 'load') {
    html = card(
      'Replace this world?',
      'Importing world ' + pendingSave.seed + ' will replace the current local save.',
      btn('accept', 'Import save', 'danger') + btn('save', 'Cancel'),
    )
  } else if (m === 'bag') {
    html =
      funds +
      '<div class="grid">' +
      Object.entries(goods)
        .filter(([k]) => k !== 'box' && k !== 'coin')
        .map(([k, v]) => '<div class="tile">' + iconHTML(k) + v + '<strong>' + inv[k] + '</strong></div>')
        .join('') +
      '</div>'
    html += row(
      'heart',
      'Trail meal',
      'Restores 45 health and 70 energy.',
      btn('eat', 'Eat', 'primary', !inv.heart),
    )
    html += card(
      'Supplies',
      'Visit the red mailbox by your farmhouse to sell, buy and fill contracts. A workbench at camp unlocks advanced upgrades.',
      btn('guide', 'Field guide') + btn('map', 'Map') + btn('gear', 'Gear') + btn('collection', 'Fish log'),
    )
    html += row('sealed', 'Valley almanac', 'Birthdays, letters and Riverlights · N', btn('today', 'Open'))
    html += row(
      'grimoire',
      'Field grimoire',
      magic().stock.reduce((a, b) => a + b, 0) + ' potions · ' + magic().dust + ' stardust',
      btn('brew', 'Potions') + btn('strains', 'Cuttings'),
    )
    html += row(
      'dog',
      'Farm animals',
      ranch().animals.length + ' animals · ' + inv.hay + ' hay',
      btn('ranch', 'Animals') + btn('ship', 'Shipping'),
    )
  } else if (m === 'profile') {
    let lv = level(),
      start = (lv - 1) ** 2 * 65,
      end = lv ** 2 * 65
    html = row(
      'face',
      'Level ' + lv + ' ranger',
      S.xp -
        start +
        ' / ' +
        (end - start) +
        ' XP <progress max="' +
        (end - start) +
        '" value="' +
        (S.xp - start) +
        '"></progress>',
    )
    html += card(
      'Life in Pinewater',
      seasonName +
        ' · Day ' +
        day() +
        ' · ' +
        locationLabel() +
        '<br>Each level earns 25 crowns and a meal. Harvest yield increases every six levels.',
    )
    html += [
      ['car00', 'Distance driven', 'distance'],
      ['hoe', 'Crops harvested', 'harvest'],
      ['build', 'Structures built', 'build'],
      ['map', 'Places visited', 'visit'],
      ['fish', 'Trout landed', 'fish'],
      ['drone', 'Drones defeated', 'kills'],
      ['tower', 'Signals restored', 'relay'],
      ['coin', 'Market income', 'sales'],
      ['book', 'Contracts completed', 'jobs'],
      ['dog', 'Pets given', 'pet'],
      ['bin', 'Crowns shipped', 'shipped'],
      ['milk', 'Animal products', 'produce'],
    ]
      .map(([i, t, k]) => row(i, t, floor(stat(k)).toLocaleString('en-US')))
      .join('')
  } else if (m === 'journal') {
    html =
      '<div class="card"><small>CHAPTER ' +
      (S.quests + 1) +
      ' · ' +
      seasonName.toUpperCase() +
      '</small><h2>' +
      q[0] +
      '</h2><p>' +
      q[2] +
      '</p><strong>' +
      q[1] +
      ' · ' +
      statQ +
      ' / ' +
      q[4] +
      '</strong><progress max="' +
      q[4] +
      '" value="' +
      statQ +
      '"></progress><p>Reward ' +
      cost(q[5]) +
      '</p>' +
      (ready ? btn('claim', 'Claim reward', 'primary') : btn('track', 'Track objective', 'primary')) +
      '</div>'
    html += row('sealed', 'Valley almanac', 'Birthdays, letters and Riverlights · N', btn('today', 'Open'))
    html += row('hoe', 'Farm goal · ' + farmGoal()[0], farmGoal()[1], btn('farm', 'Farm', 'primary'))
    html += row(
      'grimoire',
      'Wizard lessons',
      magic().lesson + ' / ' + lessons.length + ' complete · ' + magic().sky + ' skies',
      btn('magic', 'Grimoire', 'primary'),
    )
    html += card(
      'Your valley',
      'Follow the story at your own pace. Progress counts even before a chapter opens.',
      btn('map', 'World map') + btn('profile', 'Ranger record'),
    )
    html += story
      .slice(0, S.quests)
      .reverse()
      .map((q) => row('book', q[0], 'Completed'))
      .join('')
  } else if (m === 'jobs') {
    html = card(
      'Today’s orders',
      'New requests arrive at sunrise. Deliver through any red mailbox or market.' +
        (marketOpen ? '' : ' Stand near one to deliver.'),
    )
    html += contracts()
      .map(({ k, n, who, pay, id }, i) =>
        row(
          k,
          who + ' needs ' + n + ' ' + goods[k].toLowerCase(),
          inv[k] + ' in bag · ' + pay + ' crowns',
          S.done[id] ? '<strong>Delivered</strong>' : btn('job:' + i, 'Deliver', 'primary', inv[k] < n),
        ),
      )
      .join('')
  } else if (m === 'records') {
    html = card(
      'Last broadcasts',
      stat('relay') +
        ' / 16 recordings recovered. Every tower needs two crystals and three copper. Take care of the machines around it first.',
      btn('towerway', 'Find tower', 'primary'),
    )
    html += records
      .slice(0, stat('relay'))
      .reverse()
      .map((v, i) => row('tower', 'Signal ' + (min(16, stat('relay')) - i), v))
      .join('')
  } else if (m === 'relay') {
    let restored = S.relays[target.id],
      enemies = objects.filter((o) => o.k === 'drone' && dist({ x: o.ax, y: o.ay }, target) < 110).length
    html = restored
      ? card(
          'Signal restored',
          records[min(records.length - 1, S.relays[target.id] - 1)],
          btn('records', 'All recordings') + btn('towerway', 'Next tower'),
        )
      : card(
          'Lost signal',
          enemies
            ? enemies + ' rogue machines still linked to this tower. Clear them to restore the signal.'
            : 'The air is quiet. Restore this signal to earn 175 crowns and unlock a recording.' +
                cost({ core: 2, ore: 3 }),
          enemies ? btn('close', 'Back', 'primary') : btn('restore', 'Restore', 'primary'),
        )
  } else if (m === 'seeds') {
    html = card(
      inv.seed + ' seeds left',
      'Each seed can grow any of these crops. Plant on grass or an empty field. Use the hoe a second time to water.',
    )
    html += crops
      .map((k, i) =>
        row(
          k,
          goods[k],
          ceil(times[i] / growth(i)) +
            's watered · ' +
            gradeName(baseGrade(i)) +
            '+ · ' +
            price(k) +
            ' crowns today',
          btn('seed:' + i, i === S.seedType ? 'Selected' : 'Choose', i === S.seedType ? 'primary' : ''),
        ),
      )
      .join('')
  } else if (m === 'build') {
    html =
      '<p>Choose a plan, then tap open grass nearby. The marker turns green where you can build.</p><div class="split"><strong>' +
      inv.wood +
      ' timber · ' +
      inv.stone +
      ' stone · ' +
      inv.ore +
      ' copper</strong></div>'
    html += Object.entries(plans)
      .map(([k, [name, b, d]]) =>
        row(
          k === 'plot' ? 'hoe' : k,
          name,
          d + cost(b),
          btn('plan:' + k, k === 'salvage' ? 'Select' : 'Place', can(b) ? 'primary' : ''),
        ),
      )
      .join('')
  } else if (m === 'remove') {
    html = card(
      'Remove ' + plans[target.k][0].toLowerCase() + '?',
      'You recover half the original materials, rounded down. Planted crops will be lost.',
      btn('dismantle', 'Remove', 'danger') + btn('close', 'Cancel'),
    )
  } else if (m === 'home' || m === 'kitchen') {
    let inside = m === 'home'
    html = card(
      inside ? (target.k === 'home' ? 'Pinewater Farm' : plans[target.k][0]) : 'By the hearth',
      'Rest to restore health and energy. Time passes for your crops.',
      btn('sleep', 'Sleep until 7 AM', 'primary') +
        btn('nap', 'Rest 3 hours') +
        (inside
          ? btn('spawn', 'Set as home') +
            btn('decor', 'Furnish') +
            (decor().includes(5) ? btn('records', 'Radio') : '')
          : ''),
    )
    html +=
      row('cauldron', 'Alchemy', 'Brew potions for the valley.', btn('brew', 'Brew')) +
      '<h2>Cooking</h2>' +
      food
        .map(([k, n, b, v], i) =>
          row(k, n, v + Number(keepsake(2)) + ' trail meals' + cost(b), btn('cook:' + i, 'Cook')),
        )
        .join('')
  } else if (m === 'craft') {
    let workshop = !!insideBuilding() || objects.some((o) => o.k === 'bench' && near(o, p.x, p.y) < 50)
    html =
      funds +
      row(
        'wand',
        'Wizardry',
        'Spend stardust on spells and crops.',
        btn('study', 'Gear') + btn('strains', 'Crops'),
      ) +
      row('seed', 'Seed saving', 'Turn a fresh crop into four seeds.', btn('saveSeed', 'Make seeds'))
    html += row(
      'heart',
      'Trail rations',
      'One trail meal' + cost({ wheat: 1, carrot: 1 }),
      btn('snack', 'Craft'),
    )
    html += row('gun', 'Supply pack', '30 rounds' + cost({ ore: 1, stone: 2 }), btn('ammo', 'Craft'))
    html += row('hay', 'Bale hay', 'Three hay for your animals' + cost({ wheat: 1 }), btn('makeHay', 'Craft'))
    html +=
      '<h2>Permanent upgrades</h2><p>' +
      (workshop
        ? 'Workbench ready. Each upgrade has three tiers.'
        : 'Stand near the workbench east of your campfire to upgrade gear.') +
      '</p>'
    html += Object.entries(upgrades)
      .map(([k, [name, ic, d, b]]) =>
        row(
          ic,
          name + ' · ' + up(k) + '/3',
          d + (up(k) < 3 ? cost(upCost(k)) : ''),
          up(k) < 3 ? btn('up:' + k, 'Upgrade', '', !workshop) : '<strong>Max</strong>',
        ),
      )
      .join('')
  } else if (m === 'market') {
    html =
      funds +
      row('sealed', 'Pinewater Post', unreadLetters() + ' unopened letters', btn('post', 'Letters')) +
      '<p>Local prices change every morning.</p>'
    html += Object.keys(values)
      .map((k) =>
        row(
          k,
          goods[k] + ' × ' + inv[k],
          price(k) + ' crowns each',
          btn('sell:' + k, 'Sell 1', '', !inv[k]) + btn('all:' + k, 'All', '', !inv[k]),
        ),
      )
      .join('')
  } else if (m === 'supply') {
    html =
      funds +
      '<p>Gear for the road and the homestead.</p>' +
      shopOffers
        .map(([k, n, v], i) =>
          row(
            k,
            n + ' ' + goods[k],
            v + ' crowns · ' + inv[k] + ' in bag',
            btn('buy:' + i, 'Buy', 'primary', inv.coin < v),
          ),
        )
        .join('')
  } else if (m === 'garage') {
    html =
      funds +
      '<p>Buy a vehicle or have one delivered to the road outside.</p>' +
      vnames
        .map((n, i) =>
          row(
            'car' + i + '0',
            n,
            ['A classic farm truck.', '24% higher top speed.', 'Fast on rough ground.'][i],
            S.cars.some((o) => o.model === i)
              ? btn('vehicle:' + i, 'Retrieve')
              : btn('vehicle:' + i, (i === 1 ? 480 : 760) + ' crowns', 'primary'),
          ),
        )
        .join('')
  } else if (m === 'map') {
    if (prev !== 'map') {
      atlasCenter = Pt(p.x, p.y)
      zoomMap = 1
    }
    html =
      '<div class="split"><h3>' +
      locationLabel() +
      '</h3><div class="btns">' +
      btn('out', '−') +
      btn('center', 'Center') +
      btn('in', '+') +
      '</div></div><p>Tap to mark a destination. Drag to explore.</p><canvas width="504" height="350" id="atlas"></canvas><div class="btns">' +
      btn('homeway', 'Home') +
      btn('carway', 'My car') +
      btn('towerway', 'Radio tower') +
      (S.way ? btn('clearway', 'Clear pin') : '') +
      '</div>'
  } else if (m === 'travel') {
    html = card(
      'Travel by bus',
      keepsake(4)
        ? 'Ring your little copper bell. All rides are free.'
        : 'Travel to a discovered town for 15 crowns. Return to Pinewater for free. Your vehicle stays where you parked it.',
      btn('trip:0,0', 'Pinewater Farm', 'primary'),
    )
    html += Object.entries(S.visited)
      .filter(([k]) => k !== '0,0')
      .map(([k, v]) => row('map', town(v.i, v.j), districts[v.b], btn('trip:' + k, 'Travel')))
      .join('')
  }
  $('body').innerHTML = html
  $('body').scrollTop = scroll
  if (m === 'coop') roster()
  if (m === 'studio') studio.mount()
  if (m === 'map') setupAtlas()
  hud()
}
function upCost(k) {
  return Object.fromEntries(Object.entries(upgrades[k][3]).map(([a, b]) => [a, b * (1 + up(k))]))
}

function setWay(x, y, name) {
  S.way = { x, y, name }
  closeMenu()
  say('Marked ' + name)
}
function towerWay() {
  let a = region(p.x, p.y),
    pts = []
  for (let j = -5; j <= 5; j++)
    for (let i = -5; i <= 5; i++)
      pts.push(...POIs(i + a.i, j + a.j).filter((o) => o.k === 'tower' && !S.relays[o.id]))
  let o = pts.sort((a, b) => dist(p, a) - dist(p, b))[0]
  if (o) setWay(o.x, o.y, 'Radio tower')
}
function track() {
  let k = mainQuest()[3]
  if (k === 'relay' || k === 'kills') return towerWay()
  if (k === 'distance') return carWay()
  if (k === 'house') return openMenu('build')
  if (k === 'visit') {
    let a = region(p.x, p.y)
    for (let i = 1; i < 50; i++)
      if (!S.visited[id(a.i + i, a.j)]) return setWay(a.x + i * GRID, a.y, town(a.i + i, a.j))
  }
  let point = {
    harvest: [43, -34, 'Field'],
    plant: [43, -34, 'Field'],
    wood: [-168, 42, 'Grove'],
    sales: [-33, -26, 'Mailbox'],
    jobs: [-33, -26, 'Mailbox'],
    fish: [203, 12, 'Bridge'],
  }[k]
  if (point) setWay(...point)
}
function carWay() {
  let o = S.cars.slice().sort((a, b) => dist(a, p) - dist(b, p))[0]
  setWay(o.x, o.y, vnames[o.model])
}
function setupAtlas() {
  let a = $('atlas'),
    factor = 6 / zoomMap,
    drag = null
  function redraw() {
    let old = c
    c = a.getContext('2d')
    let ox = atlasCenter.x - 252 * factor,
      oy = atlasCenter.y - 175 * factor
    let u = (x) => (x - ox) / factor,
      v = (y) => (y - oy) / factor
    for (let i = 0; i < 504; i += 3)
      for (let j = 0; j < 350; j += 3) {
        let x = ox + i * factor,
          y = oy + j * factor,
          t = terrain(x, y),
          b = biome(round(x / GRID), round(y / GRID))
        box(
          i,
          j,
          3,
          3,
          t.water
            ? '#358ba4'
            : t.path < max(2, factor - 1) || t.bridge
              ? '#ffe1a0'
              : meadow[b][noise(x / 99, y / 99) > 0.51 ? 1 : 3],
        )
      }
    atlasPoints = []
    for (let j = round(oy / GRID) - 1; j <= round((oy + 350 * factor) / GRID) + 1; j++)
      for (let i = round(ox / GRID) - 1; i <= round((ox + 504 * factor) / GRID) + 1; i++) {
        let x = u(i * GRID),
          y = v(j * GRID),
          name = town(i, j),
          a = POIs(i, j).find((o) => o.k === 'tower')
        if (x > -80 && x < 584 && y > -50 && y < 400) {
          draw(!i && !j ? 'home' : 'shop', x, y, 0.235)
          textAt(name, x, y + 13, white, zoomMap >= 1 ? 17 : 13)
          atlasPoints.push({ x: i * GRID, y: j * GRID, name })
        }
        draw('tower', u(a.x), v(a.y), 0.24)
        oval(u(a.x), v(a.y) - 22, 3, 3, S.relays[a.id] ? '#7fffff' : '#ff4533')
        atlasPoints.push({ ...a, name: 'Radio tower' })
      }
    for (let o of S.cars) draw('car' + o.model + '0', u(o.x), v(o.y) + 2, 0.31)
    for (let o of S.built) if (homeKinds.includes(o.k)) draw(o.k, u(o.x), v(o.y), 0.19)
    if (S.way) {
      oval(u(S.way.x), v(S.way.y), 7, 7, ink)
      oval(u(S.way.x), v(S.way.y), 5, 5, gold)
    }
    oval(u(p.x), v(p.y), 6, 6, ink)
    oval(u(p.x), v(p.y), 4, 4, white)
    c = old
  }
  redraw()
  function coord(e) {
    let b = a.getBoundingClientRect()
    return Pt(((e.clientX - b.left) * 504) / b.width, ((e.clientY - b.top) * 350) / b.height)
  }
  a.onpointerdown = (e) => {
    a.setPointerCapture(e.pointerId)
    drag = { ...coord(e), center: { ...atlasCenter } }
  }
  a.onpointermove = (e) => {
    if (!drag) return
    let z = coord(e)
    if (dist(z, drag) > 4) {
      drag.moved = true
      atlasCenter.x = drag.center.x + (drag.x - z.x) * factor
      atlasCenter.y = drag.center.y + (drag.y - z.y) * factor
      redraw()
    }
  }
  a.onpointerup = (e) => {
    if (drag && !drag.moved) {
      let s = coord(e),
        point = {
          x: round(atlasCenter.x + (s.x - 252) * factor),
          y: round(atlasCenter.y + (s.y - 175) * factor),
          name: 'Waypoint',
        }
      let dest = atlasPoints.sort((a, b) => dist(point, a) - dist(point, b))[0]
      if (dest && dist(point, dest) < 21 * factor) point = dest
      setWay(point.x, point.y, point.name)
    }
    drag = null
  }
  a.onpointercancel = () => (drag = null)
}
function replaceWorld(s) {
  S = s
  moveFriendships()
  giftReply = null
  songDay = songProgress = 0
  dog.happy = dog.stuck = dog.idle = 0
  dog.walking = false
  target = null
  strain = offer = 0
  p = S
  inv = S.inv
  slot = 0
  ghost = null
  fishing = null
  miniBase = null
  rounds = []
  velocity = 0
  weatherDay = day()
  damage = 0
  weSeason = season()
  resetMap()
  restoreView()
  lotCache.key = ''
  resize()
  closeMenu()
  say('Welcome to Pinewater')
}
function saveFile() {
  storeView()
  let a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }))
  a.download = 'Pinewater-' + S.seed + '-day-' + day() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
$('upload').onchange = async (e) => {
  let f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  try {
    if (f.size > 4500000) throw 0
    let raw = await f.text(),
      s = JSON.parse(raw),
      schema = fresh()
    if (
      s.v !== 4 ||
      !studio.valid(s.songbook) ||
      !validMagic(s.magic) ||
      (s.fishBest !== undefined &&
        (!s.fishBest ||
          typeof s.fishBest !== 'object' ||
          Array.isArray(s.fishBest) ||
          Object.values(s.fishBest).some((v) => !Number.isSafeInteger(v) || v < 1 || v > 90))) ||
      !validAlmanac(s.almanac) ||
      !validRanch(s.ranch) ||
      ['milk', 'wool', 'hay'].some(
        (k) => s.inv?.[k] !== undefined && (!Number.isSafeInteger(s.inv[k]) || s.inv[k] < 0),
      ) ||
      /[<>&\\]/.test(raw) ||
      !s.cars?.length ||
      !Array.isArray(s.built) ||
      !s.inv ||
      !s.stats ||
      !s.relays ||
      !s.visited ||
      !s.up
    )
      throw 0
    for (let k of Object.keys(schema)) if (typeof s[k] !== typeof schema[k]) throw 0
    if (!Object.keys(schema.inv).every((k) => Number.isFinite(s.inv[k]) && s.inv[k] >= 0)) throw 0
    if (
      ![0, 1, 2].includes(s.gunType) ||
      !Number.isInteger(s.quests) ||
      s.quests < 0 ||
      !Number.isInteger(s.seedType) ||
      s.seedType < 0 ||
      s.seedType > 3
    )
      throw 0
    if (
      !s.decor ||
      !s.catchLog ||
      !s.badges ||
      !s.spawn ||
      !s.removed ||
      !s.done ||
      ![s.spawn.x, s.spawn.y].every(Number.isFinite)
    )
      throw 0
    if ([...s.built, ...s.cars].some((o) => !Number.isFinite(o.x) || !Number.isFinite(o.y))) throw 0
    if (Object.values(s.decor).some((v) => !Array.isArray(v) || !v.every(Number.isInteger))) throw 0
    if (
      s.cars.some((o) => o.k !== 'car' || ![0, 1, 2].includes(o.model)) ||
      s.built.some(
        (o) =>
          !Object.hasOwn(plans, o.k) ||
          (o.k === 'plot' &&
            ((o.crop != null &&
              (!Number.isInteger(o.crop) ||
                o.crop < 0 ||
                o.crop >= crops.length ||
                !Number.isFinite(o.grow))) ||
              (o.charm != null && ![1, 2].includes(o.charm)) ||
              (o.echo != null && (!Number.isSafeInteger(o.echo) || o.echo < 1)))),
      ) ||
      s.zoom < 0.8 ||
      s.zoom > 1.6 ||
      s.driving >= s.cars.length ||
      ![s.x, s.y, s.time, s.clock, s.seed].every(Number.isFinite)
    )
      throw 0
    if (Object.keys(s.visited).some((k) => !/^[-0-9]+,[-0-9]+$/.test(k))) throw 0
    pendingSave = s
    openMenu('load')
  } catch {
    say('Choose a valid Pinewater save file.')
  }
}
function doAction(command) {
  let [k, v] = command.split(':'),
    i = Number(v)
  if (k.startsWith('mp')) return coopAction(k, v)
  if (onlineFarm && ['reset', 'accept', 'import', 'dismantle'].includes(k))
    return say('Return to solo to use this option')
  if (k === 'slot6') return openMenu('magic')
  if (valleyAction(k, i) || wizardAction(k, i) || extraAction(k, v, i) || ranchAction(k, v, i)) return
  if (k.startsWith('slot')) return select(Number(k.slice(4)))
  if (headerNames[k]) return openMenu(k)
  if (k === 'camera') return switchCamera()
  if (k === 'freelook') return toggleLook()
  if (k === 'swipeDirection') S.reverseSwipes = !S.reverseSwipes
  if (k === 'act') return useTool(null, true)
  if (k === 'close') return closeMenu()
  if (k === 'cancel') return select(0)
  if (k === 'saveNow') {
    if (save()) say('World saved')
    return
  }
  if (k === 'accept') return replaceWorld(pendingSave)
  if (k === 'export') storeView()
  if (k === 'export') return saveFile()
  if (k === 'import') return $('upload').click()
  if (k === 'reset') return replaceWorld(fresh(abs(floor(+$('seedinput').value)) % 2147483647))
  if (k === 'full') {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().catch(() => say('Full screen unavailable'))
    else say('Use your browser’s full-screen option')
    return
  }
  if (k === 'sound') {
    S.sound = !S.sound
    wakeAudio()
  }
  if (k === 'music') S.noMusic = !S.noMusic
  if (k === 'touch') {
    S.touch = !S.touch
    updateBar()
  }
  if (k === 'smaller' || k === 'bigger') {
    S.zoom = clamp(round((S.zoom + (k === 'bigger' ? 0.1 : -0.1)) * 10) / 10, 0.8, 1.6)
    resize()
    paint()
  }
  if (k === 'center') atlasCenter = Pt(p.x, p.y)
  if (k === 'out' || k === 'in') zoomMap = clamp(zoomMap * (k === 'out' ? 0.66 : 1.5), 0.52, 3.5)
  if (k === 'clearway') {
    S.way = null
    return closeMenu()
  }
  if (k === 'homeway') return setWay(S.spawn.x, S.spawn.y, 'Home')
  if (k === 'carway') return carWay()
  if (k === 'towerway') return towerWay()
  if (k === 'trip') {
    if (S.route) {
      say('Finish your delivery first')
      return
    }
    if (currentCar()) {
      say('Park and exit first')
      return
    }
    let o = S.visited[v] || Pt(0, 0)
    if (v !== '0,0' && !keepsake(4) && !spend({ coin: 15 })) return
    p.x = o.x
    p.y = o.y
    loadScene()
    nudgeToFreeGround()
    heading = -PI / 2
    pitch = -0.13
    S.way = null
    damage = 2
    rounds = []
    if (!onlineFarm) tickWorld(15)
    return closeMenu()
  }
  if (k === 'claim') return claim()
  if (k === 'track') return track()
  if (k === 'restore') return restoreTower()
  if (k === 'eat') eat()
  if (k === 'sleep' || k === 'nap') return sleep(k === 'nap')
  if (k === 'spawn') {
    S.spawn = { x: p.x, y: p.y }
    say('You’ll return here if you fall.')
  }
  if (k === 'plan') {
    if (currentCar()) {
      say('Park your vehicle first')
      return
    }
    if (!can(plans[v][1])) {
      spend(plans[v][1])
      return
    }
    ghost = v
    slot = 4
    return closeMenu()
  }
  if (k === 'dismantle') {
    if (residents(target).length) {
      say('Sell or rehome the animals living here first')
      return
    }
    if (homeKinds.includes(target.k)) delete S.decor[target.id]
    S.built = S.built.filter((o) => o !== target)
    for (let [k, n] of Object.entries(plans[target.k][1])) inv[k] += floor(n / 2)
    loadScene()
    ghost = null
    slot = 0
    closeMenu()
    say('Structure removed')
    return
  }
  if (k === 'seed') {
    if (currentCar()) {
      say('Park first')
      return
    }
    S.seedType = i
    slot = 3
    ghost = null
    fishing = null
    return closeMenu()
  }
  if (k === 'saveSeed') {
    let j = crops.find((k) => inv[k] > 0)
    if (!j) {
      say('Harvest a crop first')
      return
    }
    inv[j]--
    inv.seed += 4
    say('+4 seeds')
  }
  if (k === 'snack' && spend({ wheat: 1, carrot: 1 })) say(reward({ heart: 1 }))
  if (k === 'ammo' && spend({ ore: 1, stone: 2 })) say(reward({ gun: 30 }))
  if (k === 'cook' && spend(food[i][2])) {
    inc('cook', 1, 9)
    say(reward({ heart: food[i][3] + Number(keepsake(2)) }))
  }
  if (k === 'up' && up(v) < 3 && spend(upCost(v))) {
    S.up[v] = up(v) + 1
    inc('upgrades', 1, 30)
    sound('win')
    say(upgrades[v][0] + ' improved')
  }
  if (k === 'job') {
    let job = contracts()[i]
    if (!objects.some((o) => ['mail', 'shop', 'trader'].includes(o.k) && near(o, p.x, p.y) <= 51)) {
      say('Deliver near a mailbox or market')
      return
    }
    if (!S.done[job.id] && spend({ [job.k]: job.n })) {
      S.done[job.id] = 1
      inv.coin += job.pay
      inc('jobs', 1, 45)
      inc('sales', job.pay)
      sound('win')
      say('Delivered  ·  +' + job.pay + ' crowns')
    }
  }
  if (k === 'sell' || k === 'all') {
    let n = k === 'all' ? inv[v] : 1
    if (spend({ [v]: n })) {
      let pay = n * price(v)
      inv.coin += pay
      inc('sales', pay, n)
      sound('pluck')
      say('+' + pay + ' crowns')
    }
  }
  if (k === 'buy') {
    let [item, n, pay] = shopOffers[i]
    if (spend({ coin: pay })) say(reward({ [item]: n }))
  }
  if (k === 'vehicle') {
    let car = S.cars.find((o) => o.model === i)
    if (!car && !spend({ coin: i === 1 ? 480 : 760 })) return
    if (!car) {
      car = { k: 'car', a: 0, model: i }
      S.cars.push(car)
    }
    let a = region(p.x, p.y)
    for (let x of [85, 18, -53, -128, 155]) {
      let y = roadY(a.x + x, a.j) + 7
      if (
        !blocked(a.x + x, y, 18, car) &&
        !objects.some((o) => blocksDoor(o, { k: 'car', a: 0, x: a.x + x, y }))
      ) {
        car.a = 0
        car.x = a.x + x
        car.y = y
        break
      }
    }
    if (car.x == null) {
      car.x = a.x
      car.y = a.y + 48
    }
    closeMenu()
    setWay(car.x, car.y, vnames[i])
    return
  }
  if (mode) {
    openMenu(mode, true)
    save()
  }
}
document.addEventListener('click', (e) => {
  let b = e.target.closest('button[data-do]')
  if (b && !b.disabled) {
    sound('click')
    doAction(b.dataset.do)
  } else if (e.target === $('cover')) closeMenu()
})
