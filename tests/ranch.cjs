const vm = require('node:vm')
const env = require('./browser.cjs')
vm.runInContext(
  `{
function advance(t){for(let i=0;i<Math.round(t*30);i++)simulate(1/30)}
function nextMorning(){tickWorld(((1860-(S.clock%1440))%1440||1440)/3)}
function allPages(){for(const m of ['farm','ranch','ship','bag','journal','profile','craft','build','guide']){openMenu(m);assert(!$('body').innerHTML.includes('undefined'),m);closeMenu()}}
function both(){paint();switchCamera();paint();switchCamera();paint()}

// The dog greets you and hearts grow once a day.
replaceWorld(fresh(31))
assert(objects.includes(dog))
assert.equal(farmGoal()[0],'Good dog')
p.x=dog.x+10;p.y=dog.y;loadScene()
assert(actionHint(dog).startsWith('Pet Biscuit'))
interact(dog)
assert.equal(ranch().pet.love,60);assert.equal(stat('pet'),1);assert(dog.happy>0)
interact(dog);assert.equal(ranch().pet.love,60)
assert(goalDone());claimFarm();assert.equal(ranch().goal,1);closeMenu()
both()
assert(S.built.some(o=>o.k==='bin'))
// The dog keeps up with you, and waits at the door of shops.
p.x=-20;p.y=150;loadScene();advance(3)
assert(dist(dog,p)<40,'dog follows '+[dog.x,dog.y])
nextMorning();assert.equal(ranch().pet.petted,day()-1)
p.x=dog.x+8;p.y=dog.y;interact(dog);assert.equal(ranch().pet.love,120)
console.log('Dog follows, petting, hearts once per day and the first farm goal passed.')

// Stumps are solid and can be cleared for good.
replaceWorld(fresh(31))
let tree=objects.find(o=>o.k==='tree'&&dist(o,Pt(0,0))<400)
p.x=tree.x+12;p.y=tree.y;loadScene()
for(let i=0;i<3;i++){S.en=100;chop(tree)}
let stump=objects.find(o=>o.k==='stump'&&o.tree===tree.id)
assert(stump,'stump left behind');assert(solids.includes(stump));assert(blocked(stump.x,stump.y))
assert(!placeOK({x:stump.x,y:stump.y,k:'plot'}))
assert.equal(actionHint(stump),'Clear stump')
let wood=inv.wood
slot=1;interact(stump);loadScene();assert(objects.includes(stump),'one hit is not enough')
interact(stump);loadScene()
assert(!objects.some(o=>o.k==='stump'&&o.tree===tree.id));assert(!blocked(stump.x,stump.y));assert(inv.wood>wood)
save();replaceWorld(readSave());assert(!objects.some(o=>o.k==='stump'&&o.tree===tree.id))
S.time+=900;loadScene();assert(objects.some(o=>o.id===tree.id&&o.k==='tree'),'tree regrows')
console.log('Stumps block movement and planting, clear with two hits, stay cleared and regrow as trees passed.')

// Shipping pays full value overnight.
replaceWorld(fresh(31))
let bin=S.built.find(o=>o.k==='bin')
p.x=bin.x;p.y=bin.y+14;loadScene()
assert(nearBin())
inv.wheat=5;inv.egg=2;let coins=inv.coin
doAction('binAll:wheat');doAction('bin1:egg')
assert.equal(inv.wheat,0);assert.equal(inv.egg,1);assert.equal(tonight(),5*values.wheat+values.egg)
openMenu('ship');assert($('body').innerHTML.includes('Tonight'));closeMenu()
sleep()
assert.equal(inv.coin,coins+5*values.wheat+values.egg);assert.equal(stat('shipped'),5*values.wheat+values.egg)
assert.deepEqual(ranch().ship,{})
p.x=bin.x+200;loadScene();assert(!nearBin());inv.egg=1;doAction('bin1:egg');assert.equal(inv.egg,1)
console.log('Shipping bin, overnight payment and distance checks passed.')

// Livestock: homes, grazing, hay, petting and produce.
replaceWorld(fresh(31))
inv.coin=5000;inv.wood=500;inv.stone=500;inv.ore=50
assert(!buyAnimal('chicken'));assert(!buyAnimal('cow'))
let lot=null
for(let y=-130;y<145&&!lot;y+=20)for(let x=-140;x<=140&&!lot;x+=20){p.x=x;p.y=y+40;loadScene();if(placeOK({x,y,k:'coop'}))lot=Pt(x,y)}
assert(lot);ghost='coop';place(lot,'coop')
let coop=S.built.find(o=>o.k==='coop')
for(let i=0;i<4;i++)assert(buyAnimal('chicken'))
assert(!buyAnimal('chicken'),'henhouse holds four')
let hen=ranch().animals[0]
assert.equal(hen.home,coop.id);assert(objects.includes(hen))
target=coop;openMenu('remove');doAction('dismantle');assert(S.built.includes(coop),'occupied homes stay')
S.clock=floor(S.clock/1440)*1440+60*12;advance(4)
while(rainingOn(day())||season()===3)S.clock+=1440
ranch().day=day();advance(30)
assert(ranch().animals.every(a=>!inRoom(coop,a.x,a.y)),'grazing outside by day')
S.clock=floor(S.clock/1440)*1440+60*22;advance(40)
assert(ranch().animals.some(a=>inRoom(coop,a.x,a.y)),'sleeping inside at night')
p.x=coop.x;p.y=coop.y-6;loadScene();switchCamera();paint();switchCamera()
nextMorning()
assert(ranch().animals.every(a=>a.ready===1),'fed animals have produce')
let eggs=inv.egg
p.x=hen.x+6;p.y=hen.y;loadScene()
assert(actionHint(hen).startsWith('Collect egg'))
interact(hen);assert.equal(inv.egg,eggs+1);assert.equal(hen.ready,0);assert.equal(hen.petted,day());assert(hen.love>=40)
interact(hen);assert.equal(inv.egg,eggs+1)
let nest=fixtures(coop)[0];eggs=inv.egg;operate(nest);assert.equal(inv.egg,eggs+3+3)
assert.equal(stat('produce'),4)
// Rain or winter needs hay. Without it animals go hungry and lose hearts.
while(!rainingOn(day()))nextMorning()
inv.hay=0;let love=hen.love;hen.ready=0;hen.petted=day()
nextMorning();assert.equal(hen.ready,0);assert(hen.love<love)
while(!rainingOn(day()))nextMorning()
inv.hay=10;nextMorning();assert.equal(hen.ready,1);assert.equal(inv.hay,6)
// A barn takes cows and sheep, and its desk opens animal care.
let barnLot=null
for(let y=-250;y<250&&!barnLot;y+=20)for(let x=-300;x<=300&&!barnLot;x+=20){p.x=x;p.y=y+40;loadScene();if(placeOK({x,y,k:'barn'}))barnLot=Pt(x,y)}
assert(barnLot);ghost='barn';place(barnLot,'barn')
let barn=S.built.find(o=>o.k==='barn')
assert(buyAnimal('cow'));assert(buyAnimal('sheep'))
assert.equal(fixtures(barn)[2].action,'ranch')
p.x=barn.x;p.y=barn.y+20;loadScene();both()
S.clock=floor(S.clock/1440)*1440+60*23;advance(40)
p.x=barn.x;p.y=barn.y-6;loadScene();both()
allPages()
let saved=readSave();assert(validRanch(saved.ranch))
replaceWorld(saved);assert.equal(ranch().animals.length,6)
assert(!validRanch({...ranch(),pet:{name:'<b>',love:0,petted:0}}))
assert(!validRanch({...ranch(),animals:[{...ranch().animals[0],kind:'dragon'}]}))
sellAnimal(5);assert.equal(ranch().animals.length,5)
console.log('Henhouse and barn capacity, grazing, nights inside, produce, hay, hunger, saves and menus passed.')

// Sprinklers water their neighbours. Silos gather hay.
replaceWorld(fresh(31))
let plot=S.built[14];plot.crop=0;plot.grow=0;plot.wet=0
while(rainingOn(day()))nextMorning()
S.built.push({x:plot.x+20,y:plot.y,k:'sprinkler',id:'spr'});loadScene()
tickWorld(.1);assert.equal(plot.wet,1)
while(season()===3)nextMorning()
S.built.push({x:-150,y:120,k:'silo',id:'silo'});inv.hay=0;nextMorning()
if(season()!==3)assert.equal(inv.hay,4)
p.x=plot.x;p.y=plot.y+30;loadScene();both()
// Old saves without the ranch still load, gain a bin, and pass import checks.
let old=readSave();delete old.ranch;old.built=old.built.filter(o=>o.k!=='bin')
replaceWorld(old);assert(S.built.some(o=>o.k==='bin'));assert.equal(ranch().pet.name,'Biscuit')
console.log('Sprinklers, silos and pre-ranch saves passed.')
}`,
  env,
  { filename: 'ranch-scenarios.js' },
)
