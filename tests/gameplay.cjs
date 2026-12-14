const fs = require('fs'),
  vm = require('vm')
const noop = () => {}
const dom = {
  style: {},
  querySelectorAll: () => [],
  getElementById: () => dom,
  getContext: () => ({
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  }),
  createElement: () => ({
    ...dom,
    getContext: () =>
      new Proxy(
        {},
        {
          get: (ctx, name) =>
            name === 'measureText'
              ? () => ({ width: 46 })
              : name === 'getImageData'
                ? () => ({ data: new Uint8ClampedArray(1600) })
                : noop,
        },
      ),
  }),
}
const env = {
  console,
  document: dom,
  innerWidth: 200,
  innerHeight: 132,
  localStorage: { getItem: () => null, setItem: noop },
  assert: require('assert').strict,
}
const src = [
  'art',
  'world',
  'play',
  'valley',
  'magic',
  'alchemy',
  'neighbors',
  'wizard-art',
  'spaces',
  'ranch',
  'engine',
  'models',
  'fishing',
]
  .map((k) => fs.readFileSync('dist/' + k + '.js', 'utf8'))
  .join('\n')
vm.runInNewContext(
  src +
    '\n' +
    `
function say(){}function audioFrame(){}function sound(){}function updateBar(){}function openMenu(m){mode=m}function closeMenu(){mode=''}function isTouch(){return false}
function reset(seed=1){S=fresh(seed);p=S;inv=S.inv;bots.clear();mode='';ghost=null;keys={};slot=0;wait=0;mouse=null;velocity=0;weatherDay=1;heading=-PI/2;pitch=-.06;arrivedRoom=null;stopPath();resetMap()}
function step(t){for(let i=0;i<t*30;i++)simulate(1/30)}
resize()
for(let seed=1;seed<15;seed++){
 reset(seed)
 assert(objects.some(o=>o.k==='home'))
 assert(!blocked(0,0))
 const valid=[]
 for(let x=-140;x<140;x+=20)for(let y=-130;y<145;y+=20)if(placeOK({x,y,k:'cabin'}))valid.push([x,y])
 
 if(!valid.length)console.log('no lots',seed)
 assert(valid.length)
 assert(!objects.some(o=>['home','plot','well','mill','shop','garage'].includes(o.k)&&terrain(o.x,o.y).water))
 let car=S.cars[0]
 useTool(car);step(1);assert(currentCar())
 keys.w=true;step(7.2)
 if(p.x<810)console.log('vehicle stopped',seed,p.x,p.y,solids.filter(o=>near(o,p.x,p.y)<18))
 assert(p.x>800)
 keys.w=false;step(.45);getOut();assert(!currentCar());assert(!blocked(p.x,p.y))
}
reset()
let plot=S.built[2]
farm(plot);assert(inv.wheat>0);claim();assert.equal(S.quests,1);closeMenu();farm(plot);farm(plot);tickWorld(210);farm(plot);assert(inv.tomato>0)
let tree0=objects.find(o=>o.k==='tree');chop(tree0);chop(tree0);chop(tree0);assert.equal(inv.wood,30);assert(!solids.includes(tree0))
reset();let o
for(let y=-130;y<145&&!o;y+=20)for(let x=-140;x<=140;x+=20)if(placeOK({x,y,k:'cabin'}))o=Pt(x,y)
ghost='cabin';place(o,'cabin');assert.equal(stat('house'),1);assert.equal(inv.wood,2);assert.equal(inv.stone,3)
reset();useTool(Pt(80,-30));step(3);assert(inv.pumpkin===1);reset();let z=POIs(0,0).find(o=>o.k==='tower')
p.x=z.x;p.y=z.y+35;step(.2);assert(objects.some(o=>o.k==='drone'))
slot=2;hold=true
for(let i=0;i<300;i++){
 const drone=objects.filter(a=>a.k==='drone').sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(drone)heading=atan2(drone.y-p.y,drone.x-p.x)
 simulate(1/30)
}
hold=false;console.log('Cleared',stat('kills'),'crystals',inv.core,'ammo',inv.gun)
assert(stat('kills')>=4);inv.ore=4;target=z;restoreTower();assert(S.relays[z.id]);closeMenu();tickWorld(660);step(.1);assert(!objects.some(o=>o.base===z.id))
reset();p.x=206;p.y=12;catchFish();assert(fishing);reelDown();for(let i=0;i<600&&fishing.phase!=='landed';i++){fishing.held=!fishing.running;simulate(1/30)}assert(inv.fish>0);finishCast()
reset();startRoute(0);assert(S.route);let dest=S.route;getIn(S.cars[0]);p.x=dest.x;p.y=dest.y;updateRoute();assert(stat('routes')===1)
// Both developer-authored and built rooms must have open, traversable entrances.
for(const k of Object.keys(roomNames)){
 reset()
 const house={k,x:0,y:0,id:'test-'+k}
 p.x=6;p.y=24
 S.built=[house];loadScene()
 let [w,h]=bounds(house)
 assert.equal(roomCollision(house,0,0,4,false),false,k+' front')
 assert.equal(roomCollision(house,0,-h,4,false),true,k+' back')
 assert.equal(roomCollision(house,w,-h/2,4,false),true,k+' side')
 assert.equal(roomCollision(house,0,0,4,true),true,k+' vehicle')
 walkBuilding(house);step(1)
 assert.equal(insideBuilding(),house,'enter '+k+' '+[p.x,p.y])
 const station=localStation(house)
 assert(station,'no station '+k)
 operate(station)
 if(k==='coop'){assert.equal(inv.egg,3);operate(station);assert.equal(inv.egg,3)}
 else assert.equal(mode,station.action)
 closeMenu()
 let x0=p.x,y0=p.y
 lookBy(.3,-.14)
 const tilt=pitch,angle=heading
 assert(save());heading=pitch=0;restoreView()
 assert.equal(p.x,x0);assert.equal(p.y,y0);assert.equal(heading,angle);assert.equal(pitch,tilt)
 walkBuilding(house);step(1)
 assert(!insideBuilding(),'leave '+k)
 assert(p.y>7,'exit step '+k)
 keys.w=true;heading=-PI/2;step(1);keys.w=false
 assert.equal(insideBuilding(),house,'walk '+k)
 keys.s=true;step(1.25);keys.s=false
 assert(!insideBuilding(),'back out '+k)
}
reset();restoreView();loadScene()
let door=objects.find(o=>o.k==='home')
walkBuilding(door);step(5)
assert.equal(insideBuilding(),door)
walkBuilding(door);step(2)
assert(!insideBuilding())
reset();getIn(S.cars[0]);let carX=p.x;keys.s=true;step(.3);keys.s=false;assert(p.x<carX)
keys.a=true;step(.25);keys.a=false;assert(heading!==0)
console.log('9 room types, fixtures, exits, view persistence and driving checks passed.')
// Render all nine furnished buildings through the actual depth rasterizer.
reset();restoreView()
let raw = JSON.parse(JSON.stringify(S))
delete raw.view
raw.tutorial=false;raw.x=raw.cars[0].x;raw.y=raw.cars[0].y+8
raw.inv.ore=73;raw.decor[door.id]=[0,1,2,3,4,5];raw.quests=4
S=raw;resetMap();restoreView()
assert(!blocked(p.x,p.y));assert.equal(inv.ore,73);assert.equal(S.quests,4)
assert.equal(S.decor[door.id].length,6)
for(const k of Object.keys(roomNames)){
 const building={x:0,y:0,k,id:'room'}
 S.decor.room=[0,1,2,3,4,5]
 for (const [y,tilt] of [[55,-.08],[-5,-.32]]){
  p.x=0;p.y=y;camera(p.x,p.y,17,-PI/2,tilt)
  depth.fill(0);pickIds.fill(0);sequence=[null];lamps.length=0
  atmosphere()
  model(0,0,0,0,building)
  cottage(building,abs(y));lampGlow()
  assert(depth.every(Number.isFinite))
  assert(depth.some(v=>v>0))
  const hit=pickAt()
  assert(hit.object===building||hit.object?.building===building,'target '+k+' '+y)
  const q=project(hit.where.x,hit.where.y,hit.where.z)
  assert(hypot(q.x-cx,q.y-cy)<1e-4)
 }
}
for(let seed=1;seed<15;seed++){
 reset(seed)
 for(let i=0;i<=1;i++){
  for(let b of POIs(i,0).filter(isRoom)){
   p.x=b.x;p.y=b.y+16;loadScene()
   assert(!blocked(b.x,b.y),seed+' '+b.k+' blocked')
   assert(!blocked(b.x,b.y+8),seed+' '+b.k+' yard blocked')
   assert(!placeOK({k:'fence',x:b.x,y:b.y+9}))
   walkBuilding(b);step(.7)
   assert.equal(insideBuilding()?.id,b.id,seed+' generated '+b.k)
   walkBuilding(b);step(.65);assert(!insideBuilding())
  }
 }
}
console.log('Checked 3D geometry, depth picking, old saves and generated entrances across fourteen seeds.')
console.log('Gameplay checks passed.')
`,
  env,
)
