const vm = require('node:vm')
vm.runInContext(`{
const noop = () => {}
let nextFrame, starts = 0, stops = 0
requestAnimationFrame = fn => { nextFrame = fn; return 1 }
globalThis.cancelAnimationFrame = noop
const node = () => ({
  classList: {toggle:noop}, dataset:{}, querySelector:node, querySelectorAll:()=>[],
  replaceChildren:noop, setPointerCapture:noop,
})
const room = node(), lookup = document.getElementById
document.getElementById = k => k === 'studio' ? room : lookup(k)
document.createElement = node
audio = {
  currentTime:0,
  createGain:()=>({connect:noop,gain:new Proxy({},{get:()=>noop})}),
  createOscillator:()=>({frequency:{},connect:x=>x,start:()=>starts++,stop:()=>stops++})
}
const down = key => events.keydown({key,code:'Key'+key.toUpperCase(),target:{},preventDefault:noop})
const click = dataset => room.onclick({target:{closest:()=>({dataset,parentElement:{dataset:{index:0}}})}})
const record = () => click({op:'record'})
assert(studio.valid(undefined))
down('t')
assert.equal(mode,'studio')
record()
audio.currentTime = 3
down('a')
down('d')
audio.currentTime += .25
events.keyup({key:'a',code:'KeyA'})
click({voice:'2'})
click({op:'higher'})
room.onpointerdown({pointerId:1,preventDefault:noop,target:{closest:()=>({...node(),dataset:{pitch:'6'}})}})
audio.currentTime += .25
room.onpointercancel({pointerId:1})
record()
assert.equal(starts,stops)
const book = readSave().songbook
assert(studio.valid(book))
assert.deepEqual(book[0].notes,[[0,250,12,0],[0,500,16,0],[250,250,30,2]])
assert(!studio.valid([{title:'x',notes:[[0,200000,1,1]]}]))
const count = starts
click({op:'play'})
audio.currentTime += .25
nextFrame()
audio.currentTime += .25
nextFrame()
assert.equal(starts,count*2)
assert.equal(stops,starts)
record()
down('w')
closeMenu()
assert.equal(readSave().songbook.length,2)
console.log('Chords, pointer cancellation, voice and octave changes, playback and persisted recordings passed.')
}`,require('./browser.cjs'))
