// Performances live in the world save. Each event stores start, length (ms), pitch and voice.
const studio = (() => {
  const letters = 'AWSEDFTGYHUJK'
  const names = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B C'.split(' ')
  // Attack, decay, partials as [frequency ratio, gain].
  const voices = [
    ['Piano', .008, 3, [[1,.45],[2,.18],[3,.07],[4,.035]]],
    ['Harp', .004, 1.5, [[1,.41],[2,.23],[3,.13],[5,.06],[7,.03]]],
    ['Flute', .075, 0, [[1,.42],[2,.04],[3,.02]]],
    ['Bells', .005, 4, [[1,.34],[2.01,.13],[2.76,.09],[4.07,.06]]],
  ]
  const maxTime = 180000, maxNotes = 1500, maxSongs = 24
  const held = new Map()
  let voice = 0, octave = 4, take, replay, start, cursor, frame, root
  const clock = ms => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2,'0')
  const clean = title => title.replace(/[^\p{L}\p{N} .,!?'()_-]/gu,'').trim().slice(0,36)
  function valid(book) {
    return book === undefined || (Array.isArray(book) && book.length <= maxSongs && book.every(song =>
      typeof song?.title === 'string' && song.title === clean(song.title) &&
      Array.isArray(song.notes) && song.notes.length > 0 && song.notes.length <= maxNotes &&
      song.notes.every((event,i) => {
        if (!Array.isArray(event) || event.length !== 4 || !event.every(Number.isInteger)) return false
        const [at,len,p,v] = event
        return at >= (i ? song.notes[i-1][0] : 0) && len > 0 && at+len <= maxTime &&
          p >= 0 && p <= 36 && v >= 0 && v < voices.length
      })))
  }
  const length = song => Math.max(...song.notes.map(([at,len]) => at+len))
  function play(p,v) {
    const [,attack,decay,partials] = voices[v]
    const now = audio.currentTime
    const parts = partials.map(([ratio,volume]) => {
      const osc = audio.createOscillator(), gain = audio.createGain()
      osc.frequency.value = 130.81278 * 2 ** (p/12) * ratio
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(volume,now+attack)
      if (decay) gain.gain.exponentialRampToValueAtTime(.0001,now+decay/ratio**.5)
      osc.connect(gain).connect(master)
      osc.start()
      return {osc,gain}
    })
    return () => {
      const t = Math.max(audio.currentTime,now+attack)
      for (const {osc,gain} of parts) {
        if (gain.gain.cancelAndHoldAtTime) gain.gain.cancelAndHoldAtTime(t)
        else {
          const level = gain.gain.value
          gain.gain.cancelScheduledValues(t+.001)
          gain.gain.setValueAtTime(level,t+.001)
        }
        const tail = v === 2 ? .025 : .1
        gain.gain.setTargetAtTime(0,t+.002,tail)
        osc.stop(t+tail*6)
      }
    }
  }
  const status = text => root.querySelector('.transport small').textContent = text
  function ready() {
    wakeAudio()
    if (S.sound && audio) return true
    status(S.sound ? 'Audio unavailable' : 'Turn sound on to play')
    return false
  }
  function highlight() {
    const down = new Set(Array.from(held.values(),h => h.pitch))
    root.querySelectorAll('[data-pitch]').forEach(b =>
      b.classList.toggle('down',down.has(+b.dataset.pitch + (octave-3)*12)))
  }
  function lift(id) {
    const h = held.get(id)
    if (!h) return
    h.release()
    if (h.event) h.event[1] = Math.min(maxTime-h.event[0],Math.max(1,elapsed()-h.event[0]))
    held.delete(id)
    highlight()
  }
  const elapsed = () => Math.round((audio.currentTime-start)*1000)
  function press(id,index) {
    if (held.has(id) || !ready()) return
    const pitch = index + (octave-3)*12
    let event
    if (take) {
      if (!take.notes.length) start = audio.currentTime
      if (elapsed() >= maxTime || take.notes.length >= maxNotes) return stop()
      event = [elapsed(),1,pitch,voice]
      take.notes.push(event)
    }
    held.set(id,{pitch,release:play(pitch,voice),event})
    highlight()
  }
  function tick() {
    const ms = elapsed()
    if (take) {
      status(take.notes.length ? clock(ms)+' · '+take.notes.length+' notes' : 'Play to begin')
      if (take.notes.length && ms >= maxTime) return stop()
    } else if (replay) {
      for (const [id,h] of held) if (h.end <= ms) lift(id)
      while (cursor < replay.notes.length && replay.notes[cursor][0] <= ms) {
        const [at,len,pitch,v] = replay.notes[cursor++]
        if (ms-at > Math.max(len,120) || held.size >= 48) continue
        held.set('song'+cursor,{pitch,release:play(pitch,v),end:at+len})
        highlight()
      }
      status(clock(ms)+' / '+clock(replay.duration))
      if (ms >= replay.duration) return stop()
    }
    frame = requestAnimationFrame(tick)
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = null
    for (const id of held.keys()) lift(id)
    if (!take && !replay) return
    let message = 'Ready'
    if (take?.notes.length) {
      S.songbook.unshift(take)
      message = save() ? 'Song saved' : 'Export save to keep song'
    }
    take = replay = null
    refresh()
    status(message)
  }
  function refresh() {
    const active = take || replay
    const control = root.querySelector('[data-op="record"]')
    control.textContent = active ? '■ Stop' : '● Record'
    control.classList.toggle('recording',!!take)
    root.querySelector('.tracks').replaceChildren(...S.songbook.map((song,i) => {
      const line = document.createElement('div')
      line.innerHTML = '<input maxlength="36" aria-label="Song title"><small></small><button data-op="play">Play</button><button data-op="delete" aria-label="Delete song">×</button>'
      line.dataset.index = i
      const input = line.querySelector('input')
      input.value = song.title
      input.onchange = () => {
        input.value = song.title = clean(input.value) || song.title
        save()
      }
      input.onkeydown = e => { if (e.key === 'Enter') input.blur() }
      line.querySelector('small').textContent = clock(length(song))
      line.querySelectorAll('button').forEach(b => b.disabled = !!active)
      if (replay?.notes === song.notes) line.className = 'playing'
      return line
    }))
    root.querySelector('h3').textContent = 'Songbook · '+S.songbook.length+' / '+maxSongs
  }
  function page() {
    S.songbook ??= []
    return '<div id="studio">'+ribbon('Riverbend sessions','Play anywhere · T',true)+
      '<div class="voices">'+voices.map(([name],i) => '<button data-voice="'+i+'">'+name+'</button>').join('')+'</div>'+
      '<div class="transport"><button data-op="record"></button><small>Ready</small>'+
      '<button data-op="lower" aria-label="Lower octave">−</button><strong></strong><button data-op="higher" aria-label="Higher octave">+</button></div>'+
      '<div class="ivories">'+names.map((name,i) =>
        '<button data-pitch="'+i+'" '+(name.length>1 ? 'class="sharp" style="left:'+([1,3,6,8,10].indexOf(i)+(i<5?1:2))*12.5+'%"' : '')+'>'+name+'<span>'+letters[i]+'</span></button>').join('')+'</div>'+
      '<p>Hold keys for chords. Switch sounds mid-song. Stop to save up to 3 minutes or 1,500 notes.</p>'+
      '<h3></h3><div class="tracks"></div><small>Edit a title to rename your song. Play along during playback.</small></div>'
  }
  function controls() {
    root.querySelectorAll('[data-voice]').forEach(b => b.classList.toggle('primary',+b.dataset.voice === voice))
    root.querySelector('.transport strong').textContent = 'C'+octave
    root.querySelector('[data-op="lower"]').disabled = octave === 3
    root.querySelector('[data-op="higher"]').disabled = octave === 5
    highlight()
  }
  function mount() {
    root = $('studio')
    controls()
    refresh()
    if (!S.sound) status('Muted · enable sound in Pause')
    root.onpointerdown = e => {
      const b = e.target.closest('[data-pitch]')
      if (!b) return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      press(e.pointerId,+b.dataset.pitch)
    }
    root.onpointerup = root.onpointercancel = root.onlostpointercapture = e => lift(e.pointerId)
    root.onclick = e => {
      const b = e.target.closest('button')
      if (!b) return
      if (b.dataset.voice != null) voice = +b.dataset.voice
      const op = b.dataset.op, i = +b.parentElement.dataset.index
      if (op === 'lower') octave--
      if (op === 'higher') octave++
      controls()
      if (op === 'record' || op === 'play') {
        if (take || replay) return stop()
        if (!ready()) return
        stop()
        if (op === 'record') {
          if (S.songbook.length >= maxSongs) return status('Songbook full')
          take = {title:'Day '+day()+' - '+voices[voice][0],notes:[]}
        } else {
          replay = {notes:S.songbook[i].notes,duration:length(S.songbook[i])}
          cursor = 0
        }
        start = audio.currentTime
        refresh()
        tick()
      }
      if (op === 'delete') {
        if (b.textContent !== 'Sure?') {
          b.textContent = 'Sure?'
          setTimeout(() => b.textContent = '×',3000)
          return
        }
        S.songbook.splice(i,1)
        save()
        refresh()
        status('Removed')
      }
    }
  }
  function key(e) {
    const index = letters.indexOf(e.code?.slice(3))
    if (!e.code?.startsWith('Key') || index < 0) return
    e.preventDefault()
    if (!e.repeat) press(e.code,index)
  }
  return {page,mount,key,lift,stop,valid}
})()
