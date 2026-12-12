// Run the browser scripts in their real load order. Only the DOM and canvas
// surfaces are stubbed, so input, rendering, collisions and saves work together.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const noop = () => {}
const pixelBuffer = (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) })
const canvasContext = () =>
  new Proxy(
    {
      measureText: () => ({ width: 55 }),
      createRadialGradient: () => ({ addColorStop: noop }),
      getImageData: (x, y, w, h) => pixelBuffer(w, h),
      createImageData: pixelBuffer,
    },
    { get: (ctx, key) => ctx[key] ?? noop },
  )
function element() {
  const context = canvasContext()
  return {
    getContext: () => context,
    toDataURL: () => '',
    setPointerCapture: noop,
    classList: { toggle: noop },
    style: {},
    dataset: {},
    insertAdjacentHTML: noop,
    remove: noop,
    setAttribute(name, value) {
      this[name] = value
    },
  }
}
const html = fs.readFileSync('dist/index.html', 'utf8')
const els = new Map([...html.matchAll(/ id="([^"]+)"/g)].map((m) => [m[1], element()]))
els.set('modalmsg', element())
const events = {}
const storage = new Map()
const env = vm.createContext({
  console,
  assert,
  events,
  performance,
  requestAnimationFrame: noop,
  clearTimeout: noop,
  setTimeout: noop,
  window: {
    addEventListener: (k, f) => {
      events[k] = f
    },
  },
  document: {
    body: element(),
    fonts: { load: () => ({ then: noop }) },
    querySelectorAll: () => [],
    createElement: element,
    addEventListener: (k, f) => {
      events[k] = f
    },
    getElementById: (k) => els.get(k),
    exitPointerLock() {
      this.pointerLockElement = null
    },
  },
  getComputedStyle: () => ({ bottom: '10px' }),
  navigator: { maxTouchPoints: 0, platform: 'MacIntel' },
  matchMedia: () => ({ matches: false }),
  localStorage: { setItem: (k, v) => storage.set(k, v), getItem: (k) => storage.get(k) },
  innerWidth: 360,
  innerHeight: 232,
})
for (const [, file] of html.matchAll(/<script src="([^"]+)"/g))
  vm.runInContext(fs.readFileSync('dist/' + file, 'utf8'), env, { filename: file })

module.exports = env
