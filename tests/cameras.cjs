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
    remove: noop,
    setAttribute(name, value) {
      this[name] = value
    },
  }
}
const html = fs.readFileSync('dist/index.html', 'utf8')
const els = new Map([...html.matchAll(/ id="([^"]+)"/g)].map((m) => [m[1], element()]))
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

vm.runInContext(
  `
function advance(t){for(let i=0;i<Math.round(t*30);i++)simulate(1/30)}
function pressV(extra={}){events.keydown({key:'v',target:{},...extra})}
function snapshot(){let {view,...rest}=S;return JSON.stringify(rest)}
function toggle(){
 const before=snapshot(),style=classic,at=insideBuilding(),car=currentCar()
 pressV()
 assert.equal(classic,!style)
 assert.equal(snapshot(),before)
 assert.equal(insideBuilding(),at)
 assert.equal(currentCar(),car)
 assert.equal(readSave().view.style,classic?'classic':'firstPerson')
 assert.equal($('nextView').textContent,classic?'3D':'2D')
 assert.equal(mouse,null)
 assert.equal(lookDrag,null)
}
function tapWorld(x,y){
 const canvas=$('world')
 canvas.onpointerdown({clientX:x*innerWidth/worldW,clientY:y*innerHeight/worldH,
    currentTarget:canvas,pointerId:2,preventDefault(){}})
 canvas.onlostpointercapture()
}
function swipe(dx,dy,extra={}){
 let consumed=false
 events.wheel({deltaMode:0,deltaX:dx,deltaY:dy,preventDefault(){consumed=true},...extra})
 return consumed
}
function pressLook(extra={}){events.keydown({key:'l',target:{},...extra})}
function moveFinger(x,y){events.mousemove({clientX:x,clientY:y,target:screenCanvas})}
replaceWorld(fresh(135))
assert(!classic)
{
 const a=heading,b=pitch,x=p.x,y=p.y
 assert(swipe(-20.5,14.25))
 assert(heading>a && pitch>b)
 assert.equal(p.x,x);assert.equal(p.y,y);assert.equal(path.length,0)
 assert(swipe(20.5,-14.25))
 assert(abs(a-heading)<1e-8&&abs(b-pitch)<1e-8)
 for(const opts of [{ctrlKey:true},{metaKey:true},{altKey:true}])assert(!swipe(24,7,opts))
 assert(!swipe(0,0))
 assert(swipe(0,4000))
 assert(abs(pitch-b)<=.241)
 pitch=b
 openMenu('pause')
 assert(!swipe(45,45))
 doAction('swipeDirection')
 closeMenu()
 assert.equal(readSave().reverseSwipes,true)
 assert(swipe(-2,3,{deltaMode:1}))
 assert(heading<a && pitch<b)
 S.reverseSwipes=false
 heading=a;pitch=b
 pressLook({metaKey:true});assert(!freeLook)
 // A missing API, synchronous rejection or an error event must all leave
 // one-finger movement usable without taking any in-game action.
 for (const lock of [undefined,()=>{throw Error('Unavailable')},()=>events.pointerlockerror()]){
  screenCanvas.requestPointerLock=lock
  pressLook()
  assert(freeLook)
  const prev=heading,tilt=pitch
  moveFinger(60,70);assert.equal(heading,prev)
  moveFinger(140,50);assert(heading>prev && pitch>tilt)
  assert(!hold && !path.length)
  screenCanvas.onpointerleave()
  const a1=heading
  moveFinger(10,50);assert.equal(heading,a1)
  pressLook({key:'Escape'});assert(!freeLook && !mode)
  moveFinger(40,15);assert.equal(heading,a1)
 }
 screenCanvas.requestPointerLock=()=>{document.pointerLockElement=screenCanvas;events.pointerlockchange()}
 doAction('freelook')
 assert.equal($('lookButton')['aria-pressed'],'true')
 const prev=heading
 events.mousemove({movementX:70,movementY:12,target:screenCanvas})
 assert(abs(heading-prev-.21)<1e-6)
 openMenu('pause');assert(!freeLook&&!document.pointerLockElement);closeMenu()
 pressLook();events.blur();assert(!freeLook&&!document.pointerLockElement)
 pressLook();pressV()
 assert(classic&&!freeLook&&!document.pointerLockElement)
 assert(!swipe(-24,2))
 pressLook();assert(!freeLook)
 document.pointerLockElement=screenCanvas;events.pointerlockchange()
 assert(!document.pointerLockElement)
 pressV()
 heading=a;pitch=b
}
console.log('Trackpad swipes, reversed scrolling, one-finger look, capture fallback and release passed.')
pressV({repeat:true});pressV({ctrlKey:true});pressV({target:{tagName:'INPUT'}})
assert(!classic)
document.pointerLockElement=screenCanvas;lookDrag={};mouse=Pt(25,100);hold=true
toggle()
assert(!document.pointerLockElement&&!hold)
keys.arrowup=true;advance(.6);keys.arrowup=false
assert(p.y<100)
keys.d=true;advance(.25);keys.d=false
assert(abs(heading)<1e-6)
toggle()
const startX=p.x
keys.w=true;advance(.25);keys.w=false
assert(p.x>startX)
openMenu('pause')
doAction('camera')
assert(classic)
assert.equal(mode,'pause')
assert($('body').innerHTML.includes('Switch to 3D'))
closeMenu()
openMenu('bag')
pressV()
assert(classic)
closeMenu()
let old=readSave()
delete old.view.style
replaceWorld(old)
assert(!classic)
S.quests=3;inv.ore=70;S.decor.house=[0,1,2,3,4,5]
toggle()
replaceWorld(readSave())
assert(classic)
assert.equal(inv.ore,70)
assert.equal(S.quests,3)
assert.equal(S.decor.house.length,6)
console.log('Both camera controls, input handoff, prior saves and reloads passed.')

for(const k of Object.keys(roomNames)){
 const house={x:0,y:0,k,id:'house'}
 S.built=[house];p.x=0;p.y=22;wait=0
 loadScene()
 paint();tapWorld(-camX,-camY-6)
 advance(.1)
 assert(path.length,'no approach to '+k)
 toggle()
 advance(.65)
 assert.equal(insideBuilding(),house,k+' entrance')
 toggle()
 for(const [width,height] of [[844,390],[390,844],[1366,768]]){
  innerWidth=width;innerHeight=height;resize();paint()
  const a=roomTransform(house)
  const f=fixtures(house)[0]
  const u=a.x+(f.x-house.x)*a.unit*a.zoom,v=a.y+(f.y-house.y)*a.unit*a.zoom
  const pt=classicPoint({clientX:u*innerWidth/worldW,clientY:v*innerHeight/worldH})
  assert(dist(pt,f)<.001)
  assert(a.y-(a.h+49)*a.zoom>0&&a.y+16*a.zoom<=worldH-roomFooter+.51)
  assert(a.x-(a.w+6)*a.zoom>0&&a.x+(a.w+6)*a.zoom<worldW)
  if(width===390){
   wait=0;contact=true;tapWorld(u,v);contact=false
   if(k==='coop')assert.equal(inv.egg,3)
   else {assert.equal(mode,f.action,k+' furniture');closeMenu()}
  }
 }
 innerWidth=360;innerHeight=232;resize();paint()
 const a=roomTransform(house)
 wait=0;tapWorld(a.x,a.y+8*a.zoom);advance(.75)
 assert(!insideBuilding(),k+' door')
}
console.log('All nine cutaways, mid-walk camera changes, fixture taps and exits passed.')

replaceWorld(fresh(82))
startRoute(0);getIn(S.cars[0])
keys.w=true;advance(.3);keys.w=false
const v0=velocity
toggle()
assert.equal(velocity,v0)
const x0=p.x
keys.arrowright=true;advance(1);keys.arrowright=false
assert(p.x>x0+40)
toggle()
assert.equal(currentCar(),S.cars[0])
toggle()
replaceWorld(readSave())
assert(classic&&currentCar()&&S.route&&S.way)
getOut()
assert(!currentCar())
replaceWorld(fresh(42))
p.x=40;p.y=-14;loadScene()
toggle()
wait=0;tapWorld(40-camX,-34-camY)
assert.equal(inv.wheat,1)
toggle()
assert.equal(inv.wheat,1)
assert.equal(S.built[2].crop,null)
ghost='cabin';slot=4;toggle();assert.equal(ghost,'cabin')
toggle();assert.equal(slot,4)
ghost=null;slot=5;p.x=206;p.y=12;loadScene()
catchFish()
const session=fishing
assert(session)
toggle();assert.equal(fishing,session)
console.log('Shared vehicles, deliveries, crops, build mode and fishing passed.')
`,
  env,
  { filename: 'camera-scenarios.js' },
)
