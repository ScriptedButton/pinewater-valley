const vm = require('node:vm')
vm.runInContext(
  `{
const key=key=>events.keydown({target:{},key,preventDefault(){}})
const step=seconds=>{for(let i=0;i<seconds*30;i++)simulate(1/30)}
S=fresh(212);p=S;inv=S.inv;slot=5;mode='';resetMap()
catchFish();assert.equal(fishing,null)
p.x=206;p.y=12;loadScene()
key(' ');events.keyup({key:' '});paintFishing()
assert.equal(fishing.phase,'choose')
key('ArrowDown');assert.equal(fishing.depth,1)
let targets=fishing.targets.slice()
key('Escape');assert(!fishing)
catchFish();assert.deepEqual(fishing.targets,targets)
key(' ');step(6);paintFishing();assert.equal(fishing.phase,'lost')
assert.match(fishing.result,/snapped/);assert.equal(inv.fish,0)
key(' ');assert.equal(fishing.phase,'choose')
$('wind').onpointerdown({preventDefault(){},currentTarget:$('wind'),pointerId:1})
assert(fishing.held);$('wind').onlostpointercapture()
step(15);assert.equal(fishing.phase,'lost');assert.match(fishing.result,/slipped/)
assert.deepEqual(Object.keys(S.catchLog),[])
finishCast()
for(let b=0;b<5;b++)for(let z=0;z<4;z++){
 catchFish()
 let f=fishing
 f.b=b;f.targets[0]=z
 const before=inv.coin, count=inv.fish
 reelDown()
 for(let i=0;i<900&&f.phase!=='landed';i++){
 f.held=!f.running&&f.clock>.30&&f.strain<.72
 simulate(1/30)
 if(i%20===0)paintFishing()
 }
 assert.equal(f.phase,'landed')
 paintFishing();step(2)
 assert.equal(inv.fish,count+1)
 assert.equal(S.catchLog[4*b+z],1)
 assert(inv.coin>=before+35+(z===3?100:0))
 assert.equal(readSave().fishBest[4*b+z],f.size)
 finishCast()
}
assert.equal(stat('species'),20)
assert(extraMenu('collection').includes('Best '))
console.log('Fishing passed for 20 species, both loss modes, input, rewards and saved records.')
}`,
  require('./browser.cjs'),
)
