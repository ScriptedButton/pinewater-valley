const vm = require('node:vm')
const env = require('./browser.cjs')
vm.runInContext(
  `{
function start(seed=213){
  replaceWorld(fresh(seed))
  p.x=60;p.y=-15;loadScene()
}
function visitor(v){return localPeople().find(o=>o.v===v)}
function key(key){events.keydown({key,target:{},preventDefault(){}})}
function walk(t){for(let j=0;j<t*30&&!mode;j++)simulate(1/30)}
function refill(){magic().mana=maxMana()}
replaceWorld(fresh(213))
key('7')
assert($('body').innerHTML.includes('Walk to field'))
doAction('fields')
walk(4)
assert(spellTargets(1).length>0)
assert.equal(stat('harvest'),0)
start()
const original=fresh(295)
original.xp=1200;original.inv.coin=780;original.quests=4
assert(validMagic(original.magic));replaceWorld(original)
assert.equal(inv.coin,780);assert.equal(S.quests,4);assert.equal(S.xp,1200)
assert.equal(magic().xp,0)
assert(!validMagic({...magic(),stock:[1]}))
assert(!validMagic({...magic(),path:[1,2,2]}))
assert(!validMagic({...magic(),friends:{bad:{sales:0}}}))
assert(!validMagic({...magic(),spell:44}))
const legacyCabin={k:'cabin',x:-28,y:103,id:'oldCabin'}
S.built.push(legacyCabin);loadScene()
for(let o of localPeople())assert(near(legacyCabin,o.x,o.y)>=14)
assert.equal(localPeople().length,3)
console.log('Old saves, invalid extensions and visitor relocation passed.')
start()
key('g')
assert.equal(mode,'magic')
for(let page of ['study','brew','strains','stars','people','magic']){
 doAction(page);assert.equal(mode,page);assert(!$('body').innerHTML.includes('undefined'))
}
doAction('cast:1');assert.equal(mode,'')
assert.equal(magic().mana,40)
assert.equal(S.built.filter(o=>o.charm===1).length,3)
assert.equal(magic().spell,1)
key('r')
assert.equal(S.built.filter(o=>o.charm===1).length,6)
assert(!cast(4));assert.equal(magic().mana,20)
tickWorld(1);assert(magic().mana>20)
assert(claimLesson());assert(!claimLesson())

farm(S.built[2]);farm(S.built[5]);farm(S.built[11])
assert.equal(inv.wheat>=1,true);assert.equal(inv.tomato>=1,true)
assert.equal(gradesHeld(0).length,1)
assert.equal(magic().crops[1].count,1)
let wheat=inv.wheat,tomato=inv.tomato
doAction('brew');doAction('mix:0')
assert.equal(inv.wheat,wheat-1);assert.equal(inv.tomato,tomato-1)
assert.equal(magic().stock[0],1)
assert(!brew(5))
assert(!sellPotion(visitor(0),0))
doAction('people')
doAction('visit:'+localPeople().indexOf(visitor(0)))
walk(4)
assert.equal(mode,'talk');assert.equal(target.v,0)
assert.equal(order(target),0)
let offerPrice=rate(target,0).price,coins=inv.coin
doAction('deliver:0')
assert.equal(mode,'');assert.equal(inv.coin,coins+offerPrice)
assert.equal(magic().stock[0],0);assert.equal(effectOf(target),0)
assert.equal(order(target),-1);assert.equal(stat('varieties'),1)
let midSave=readSave()
assert(validMagic(midSave.magic));replaceWorld(midSave)
assert.equal(effectOf(visitor(0)),0)
assert(visitorLine(visitor(0)).includes('springs'))
tickWorld(36);assert.equal(effectOf(visitor(0)),-1)
assert.equal(order(visitor(0)),-1)
tickWorld(480);assert.equal(order(visitor(0)),1)
console.log('Harvest, wizard lesson, brewing, walk to Mira, requested sale, persistence and recovery passed.')
start()
study(550,500);inv.coin=5000
for(let k of Object.keys(inv))if(k!=='coin')inv[k]=100
let buyer=visitor(1);p.x=buyer.x;p.y=buyer.y+34;loadScene()
let f=friend(buyer)
speak(buyer);speak(buyer);assert.equal(f.trust,1)
assert(rate(buyer,0,2).chance>rate(buyer,0,1).chance)
for(let i=0;i<6;i++){
 assert(brew(i))
 f.trust=5
 interact(buyer)
 if(order(buyer)===i)doAction('deliver:'+i)
 else{
  doAction('offer:'+i);assert.equal(mode,'pitch')
  doAction('pitchSale:2')
 }
 assert.equal(mode,'')
 assert.equal(effectOf(buyer),i)
 assert.equal(magic().stock[i],0)
 assert(!sellPotion(buyer,i,2))
 assert(available(buyer))
 paint();switchCamera();paint();switchCamera()
 tickWorld(36)
}
assert.equal(stat('varieties'),6)
assert.equal(stat('potions'),6)
start()
buyer=visitor(1);p.y=buyer.y+30;p.x=buyer.x;loadScene()
f=friend(buyer)
magic().stock[0]=1
while(hash(buyer.x,buyer.y,day()+(f.attempts+1)*31)*100<36)f.attempts++
coins=inv.coin
assert(!sellPotion(buyer,0,1));assert.equal(f.declined,day())
assert.equal(magic().stock[0],1);assert.equal(inv.coin,coins)
assert(!sellPotion(buyer,0,2))
magic().stock[1]=1;assert(sellPotion(buyer,1))
console.log('All six effects in both cameras, friendship, pitch success, refusal and order fallback passed.')
start()
study(600,1000);inv.coin=3000
let m=magic()
for(let i=0;i<3;i++){
 for(let j=0;j<5;j++)assert(improveTool(i))
 assert(!improveTool(i))
}
assert.equal(maxMana(),185)
refill();let lastPlot=S.built[14];assert(cast(0));assert.equal(lastPlot.grow,95)
assert(cast(5));assert.equal(lastPlot.grow,times[lastPlot.crop]);assert.equal(lastPlot.charm,2)
let noManaLoss=m.mana
assert(!cast(5));assert.equal(m.mana,noManaLoss)
m.crops[0].levels[2]=24
assert(cast(6))
assert(S.built.some(o=>o.echo>6))

refill();assert(cast(4));assert.equal(stat('harvest'),15);assert(S.built.every(o=>o.crop==null&&!o.echo&&!o.charm))
inv.seed=4;S.seedType=2
assert(cast(3));assert.equal(inv.seed,0);assert.equal(stat('plant'),4)
assert.equal(S.built.filter(o=>o.crop===2&&o.wet).length,4)
assert(!cast(3))
S.route={end:S.time+90};assert(!cast(2));S.route=null
assert(cast(2));assert(dist(S,S.spawn)<2)
console.log('All seven spells, gear upgrades, mass harvesting, resource limits and route protection passed.')
start()
m=magic()
addCutting(2,6,3)
assert(useCutting(2,6,true))
assert(!useCutting(2,6,true))
assert.equal(m.crops[2].cuttings[7],1)
coins=inv.coin;assert(useCutting(2,7,false));assert(inv.coin>coins);assert(!useCutting(2,7,false))
addCutting(0,3)
assert(!lightStar(0,3))
study(500,100000);inv.coin=100000
for(let i=0;i<4;i++)for(let j=0;j<18;j++)assert(improveCrop(i,2))
assert(baseGrade(0)>=7);assert.equal(gradeName(8),'Astral +2')
for(let sky=0;sky<24;sky++){
 let path=sky%2?[2,0,3,1]:[0,1,2,3]
 for(let i of path){
   let g=starNeed(i)
   addCutting(i,g)
   assert(lightStar(i,starCost(i)))
   if(magic().path.length)assert(!lightStar(i,starCost(i)))
   if(sky===0&&i===1){save();replaceWorld(readSave());assert.equal(magic().path.length,2)}
 }
 assert.equal(magic().sky,sky+1)
}
assert.equal(Object.keys(magic().bonds).length,6)
assert.equal(magic().crops[0].roots,12)
let first=S.built[0]
assert.equal(neighbours(first).best,12)
assert(cuttingInfo(first).grade>=baseGrade(1)+4)
assert(starNeed(0)>=13)
assert(validMagic(magic()))
console.log('Fusion, sales, 24 skies, all six grafts, Astral grades, persistent paths and infinite upgrades passed.')
}`,
  env,
  { filename: 'magic-scenarios.js' },
)
