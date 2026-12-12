const vm = require('node:vm')
const env = require('./browser.cjs')
vm.runInContext(
  `{
function reset(seed=213){replaceWorld(fresh(seed));S.sound=false}
function key(key){events.keydown({key,target:{},preventDefault(){}})}
function page(k){doAction(k);assert.equal(mode,k);assert(!$('body').innerHTML.includes('undefined'),k)}
function find(i){return localPeople().find(o=>o.v===i)}
function visit(i){
 let o=find(i)
 if(!o){
   locateNeighbor(i);assert(S.way)
   p.x=S.way.x;p.y=S.way.y;loadScene();o=find(i)
 }
 assert(o,'missing '+i);p.x=o.x;p.y=o.y;loadScene()
 assert(available(o),'unreachable '+i);interact(o);assert.equal(mode,'talk');return o
}
reset()
assert(validAlmanac(undefined))
assert(!validAlmanac({...almanac(),flowers:[1]}))
let legacy=JSON.parse(JSON.stringify(S))
delete legacy.almanac
legacy.magic.friends={'-20,-65trader':{...friend(find(0)),trust:7}}
replaceWorld(legacy)
assert.equal(friend(find(0)).trust,7)
assert.equal(unreadLetters(),1)
key('n');assert.equal(mode,'today')
for(let k of ['friends','post','today','songs','pup'])page(k)
doAction('petName:1');doAction('petDog')
assert.equal(petName(),'Biscuit');assert.equal(almanac().flowers[0],1)
petDog();assert.equal(almanac().flowers[0],1)
page('post');doAction('read:-1');assert.equal(unreadLetters(),0);closeMenu()
let bea=visit(2)
doAction('chat');doAction('chat');assert.equal(friend(bea).trust,1)
doAction('gifts');doAction('present:'+giftItems.length)
assert.equal(almanac().flowers[0],0);assert.equal(almanac().pressed[0],1)
assert.equal(friend(bea).trust,2);assert(!makeGift(bea,6))
let before=riverTune();page('moment');doAction('answer:0')
assert.equal(memory(2).choice,0);assert(!chooseMemory(bea,1));assert(!claimLetter(2))
assert.notEqual(before[2],riverTune()[2]);assert.equal(unreadLetters(),0)
closeMenu();tickWorld(480);loadScene()
assert.equal(unreadLetters(),1);assert(birthday(2));assert.equal(day(),2)
page('post');doAction('read:2');assert($('body').innerHTML.includes('Otis'))
let meals=inv.heart;doAction('parcel');doAction('parcel');assert.equal(inv.heart,meals+4)
assert.equal(unreadLetters(),0)
closeMenu();assert(visitorLine(find(1)).includes('loaf'))
bea=visit(2);inv.wheat=3;page('gifts');doAction('present:0')
assert.equal(friend(bea).trust,7);assert.equal(inv.wheat,2);assert(memory(2).loved)
doAction('passOn');assert(keepsake(2));assert(!passOn(bea))
let old=readSave();replaceWorld(old)
assert(keepsake(2));assert.equal(petName(),'Biscuit')
assert(validAlmanac(almanac()));assert(validMagic(magic()))
console.log('Legacy friendship, dog, post, gift limits, birthday, story, memory and keepsake reload passed.')
for(let choice of [0,1]){
 reset()
 for(let i=0;i<8;i++){
  let o=visit(i),n=neighbors[i];inv[n.favorite]=8
  assert(makeGift(o,giftItems.indexOf(n.favorite)).favorite)
  assert(readyForStory(o))
  page('moment');doAction('answer:'+choice)
  assert($('body').innerHTML.includes(n.paths[choice][1]))
  assert.equal(memory(i).choice,choice);closeMenu()
 }
 tickWorld(480);loadScene();assert.equal(unreadLetters(),9)
 for(let i=0;i<8;i++){
  page('post');doAction('read:'+i)
  assert($('body').innerHTML.includes(neighbors[i].paths[choice][2]))
  doAction('parcel');assert(!claimLetter(i));closeMenu()
  let o=visit(i);friend(o).trust=6;assert(passOn(o));closeMenu()
 }
 assert.equal(spellLimit(1),5);assert(fishingWindow()>.13)
 assert.equal(stat('moments'),8);assert.equal(stat('keepsakes'),8)
}
console.log('Both branches, letters and keepsakes for all eight people passed.')
reset()
let mira=find(0)
S.clock=719;simulate(.02);S.clock=720;simulate(.02)
assert.equal(mira.activity,'Checking the reeds')
assert(mira.walk.length>0)
for(let i=0;i<320;i++)simulate(.04)
assert(!mira.walk.length);assert(!blocked(mira.x,mira.y,3))
let dry=day();while(!raining())tickWorld(480)
loadScene();assert(find(2).activity.includes('Sheltering'));assert(day()>dry)
console.log('Noon walking route and rain shelter passed.')
reset()
startRoute(0);let time=S.clock
page('songs');doAction('joinLights');assert.equal(S.clock,time)
S.route=null;closeMenu()
let tunes=new Set()
for(let i=0;i<4;i++){
 S.clock=i*8*1440+480;loadScene()
 page('songs');doAction('joinLights');assert(inConcert());assert(!blocked(p.x,p.y))
 assert.equal(localHour(),19);assert.equal(find(0).activity,'At Riverlights')
 let song=riverTune(),dust=magic().dust
 tunes.add(song.join());key(String(1+song[0]%5));assert.equal(songProgress,0)
 song.forEach(n=>key(String(n)))
 assert.equal(mode,'');assert.equal(almanac().played,day());assert.equal(magic().dust,dust+20)
 paint();switchCamera();paint();switchCamera()
 page('songs');doAction('joinLights');assert(!inConcert())
 song.forEach(n=>doAction('bell:'+n));assert.equal(magic().dust,dust+20);closeMenu()
 assert.equal(almanac().festivals[i],1)
}
assert.equal(tunes.size,4)
assert.equal(shortDate(33),'Spring 1')
assert.equal(readSave().almanac.festivals[3],1)
console.log('All four Riverlights songs, retry, one-time awards, both cameras, year rollover and delivery guard passed.')
}`,
  env,
)
