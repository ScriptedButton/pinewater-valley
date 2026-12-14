const valleyTitles = {
  today: 'Valley almanac',
  friends: 'Neighbors',
  post: 'Letters',
  songs: 'Riverlights',
  studio: 'Music room',
  letter: 'From the valley',
  gifts: 'A little something',
  moment: 'A quiet moment',
  pup: 'Farm dog',
}
const valleyTabs = { today: 'Today', friends: 'Friends', post: 'Post', songs: 'Riverlights' }
let letterFrom = -1,
  giftReply = null,
  songProgress = 0,
  songDay = 0,
  songNotes = []
const shortDate = (d) => seasons[floor((yearDay(d) - 1) / 8)] + ' ' + dateInSeason(d)
const who = (i) => villagers[i][0]
const faceIcon = (i) => 'visitor' + i
const ribbon = (name, sub, dusk = false) =>
  '<div class="postcard">' +
  pic((dusk ? 'dusk' : 'view') + season()) +
  '<div><small>' +
  sub +
  '</small><h2>' +
  name +
  '</h2></div></div>'
const canAttend = () => !S.route && !currentCar() && !insideBuilding() && dist(p, oldBridge) <= 350
const nextDrift = () => day() + 4 - ((day() - 1) % 4)
const headline = () => celebrations[season()]
function todayBook() {
  let a = almanac(),
    d = day(),
    first = d - dateInSeason() + 1
  let sky = raining() ? (season() === 3 ? 'Snow flurries' : 'Soft rain') : 'Clear skies'
  let tomorrow = hash(d + 1, 2, 13) < 0.24 ? (floor(d / 8) % 4 === 3 ? 'snow' : 'rain') : 'sunshine'
  let text = [
    'Peach petals are drifting past the porch.',
    'Watch for fireflies after sunset.',
    'Catch a falling leaf and make a wish.',
    'The pines are wearing their good coats.',
  ][season()]
  let cal = Array.from({ length: 8 }, (_, j) => {
    let when = first + j,
      person = neighbors.findIndex((n, i) => birthday(i, when))
    return (
      '<div class="' +
      (when === d ? 'now' : '') +
      '">' +
      (j + 1) +
      (person >= 0
        ? iconHTML(faceIcon(person))
        : festivalDay(when)
          ? iconHTML('wishLamp')
          : '<span>·</span>') +
      '</div>'
    )
  }).join('')
  let birthdays = neighbors
    .map((n, i) => [n.born, i])
    .filter(([n]) => floor((n - 1) / 8) === season())
    .sort((a, b) => a[0] - b[0])
  return (
    ribbon(shortDate(d), 'YEAR ' + (1 + floor((d - 1) / 32)) + '   ·   DAY ' + d) +
    '<div class="weatherLine">' +
    sky +
    ' today · ' +
    tomorrow +
    ' tomorrow</div><div class="calendar">' +
    cal +
    '</div>' +
    '<div class="birthdays">' +
    birthdays
      .map(
        ([n, i]) =>
          '<span>' +
          iconHTML(faceIcon(i)) +
          who(i) +
          '’s birthday · ' +
          (birthday(i) ? 'Today' : shortDate(n)) +
          '</span>',
      )
      .join('') +
    '</div>' +
    (unreadLetters()
      ? row(
          'sealed',
          unreadLetters() === 1 ? 'A letter for you' : unreadLetters() + ' unopened letters',
          a.welcomed ? 'Someone wrote back.' : 'A folded note is tucked under the door.',
          btn('post', 'Read', 'primary'),
        )
      : '') +
    row(
      'wishLamp',
      festivalDay() ? headline() + ' tonight' : 'Riverlights · ' + shortDate(nextDrift()),
      'At 7 PM by the bridge east of Pinewater Farm.',
      btn('songs', festivalDay() ? 'Join in' : 'See tune', festivalDay() ? 'primary' : ''),
    ) +
    row(
      'dog',
      petName() + (a.petDay === d ? ' ♥' : ''),
      a.petDay === d
        ? 'A sprig of ' + flowerNames[season()] + ' is between the pages.'
        : 'A muddy nose nudges your hand.',
      btn('pup', 'Say hello'),
    ) +
    row('book', 'Around the valley', text, btn('friends', 'Visit'))
  )
}
function friendAction(i) {
  let local = localPeople(),
    idx = local.findIndex((o) => o.v === i),
    o = local[idx]
  if (!o) return btn('findFriend:' + i, 'Locate')
  if (available(o)) return btn('meet:' + idx, 'Talk', 'primary')
  return !currentCar() && !insideBuilding() && dist(o, p) < 240
    ? btn('visit:' + idx, 'Walk over')
    : btn('pin:' + idx, 'Mark')
}
function friendsBook() {
  let local = localPeople()
  return (
    '<p>Chat and give one gift a day. Favorites earn two hearts. Birthdays double the gift. At two hearts, make time for a story together.</p>' +
    neighbors
      .map((n, i) => {
        let s = memory(i),
          o = local.find((a) => a.v === i),
          f = friend({ v: i })
        let detail = [
          o ? o.activity + ' · ' + round(dist(p, o)) + ' steps' : i < 3 ? 'Pinewater Farm' : districts[i - 3],
          (birthday(i) ? 'Birthday today' : shortDate(n.born)) +
            (s.loved ? ' · Loves ' + goods[n.favorite] : ''),
          o && effectOf(o) >= 0
            ? brews[effectOf(o)][5] + ' · ' + ceil(f.until - S.time) + 's'
            : s.keepsake
              ? n.token + ' · ' + n.perk
              : s.read
                ? f.trust >= 6
                  ? 'Visit for a keepsake'
                  : 'Return at 6 ♥ for a keepsake'
                : hasLetter(i)
                  ? 'Letter waiting'
                  : s.choice !== -1
                    ? 'Writing to you…'
                    : f.trust >= 2
                      ? 'A story to share'
                      : '',
        ]
          .filter(Boolean)
          .join('<br>')
        return row(
          faceIcon(i),
          who(i) + ' <span class="rose">♥ ' + f.trust + '</span>',
          detail,
          friendAction(i),
        )
      })
      .join('') +
    btn('people', 'Potion orders')
  )
}
function locateNeighbor(i) {
  let found
  if (i < 3) found = POIs(0, 0).find((o) => o.k === 'trader' && o.v === i)
  else {
    let a = region(p.x, p.y)
    for (let x = a.i - 6; x <= a.i + 6; x++)
      for (let y = a.j - 6; y <= a.j + 6; y++) {
        if ((!x && !y) || biome(x, y) !== i - 3) continue
        let o = POIs(x, y).find((o) => o.k === 'trader' && o.v === i)
        if (o && (!found || dist(o, p) < dist(found, p))) found = o
      }
  }
  if (found) {
    let goal = schedule(found, found)
    setWay(goal.x, goal.y, who(i))
    S.way.neighbor = i
    save()
  } else say('No sign of them this far out. Try from the farm.')
}
function postBook() {
  let a = almanac()
  let entries = neighbors
    .map((n, i) => i)
    .filter(hasLetter)
    .sort((i, j) => Number(memory(i).read) - Number(memory(j).read) || memory(j).when - memory(i).when)
  return (
    entries
      .map((i) =>
        row(
          memory(i).read ? faceIcon(i) : 'sealed',
          neighbors[i].title,
          who(i) + ' · ' + shortDate(memory(i).when + 1),
          btn('read:' + i, memory(i).read ? 'Reread' : 'Open', memory(i).read ? '' : 'primary'),
        ),
      )
      .join('') +
    row(
      'sealed',
      'Leave a chair out',
      'From Granddad',
      btn('read:-1', a.welcomed ? 'Reread' : 'Open', a.welcomed ? '' : 'primary'),
    ) +
    '<p>Letters from friends arrive the day after you share a story. Keep them here as long as you like.</p>'
  )
}
function openLetter() {
  let i = letterFrom,
    n = neighbors[i],
    s = memory(i),
    intro = i < 0
  let text = intro
    ? 'I left the kettle clean and a chair out by the door. It’s a good spot for shelling peas. Leave a second chair next to it. Someone always comes by.<br><br>On the first and fifth evenings of each season, follow the east road to the bridge. Everybody brings one note of our old radio tune. I’ll bet you a jar of honey it sounds different by the time you know them all.'
    : n.paths[s.choice][2]
  let attached = intro
    ? ''
    : Object.entries(n.present)
        .map(
          ([k, v]) =>
            v +
            ' ' +
            ({
              coin: 'crowns',
              heart: 'trail meals',
              seed: 'seeds',
              ore: 'copper',
              fish: 'trout',
              wood: 'timber',
            }[k] || goods[k]),
        )
        .join(' · ')
  return (
    '<div class="letter"><small>PINEWATER POST · ' +
    (intro ? 'A KITCHEN DRAWER' : shortDate(s.when + 1).toUpperCase()) +
    '</small><h2>' +
    (intro ? 'Dear kid,' : n.title) +
    '</h2><p>' +
    text +
    '</p><h3>— ' +
    (intro ? 'Granddad' : who(i)) +
    '</h3></div>' +
    (intro
      ? btn('songs', 'Visit Riverlights', 'primary')
      : row(
          Object.keys(n.present)[0],
          attached,
          s.read ? 'Tucked safely in your bag.' : 'A little parcel tied with twine.',
          s.read ? friendAction(i) : btn('parcel', 'Unwrap', 'primary'),
        )) +
    ' ' +
    btn('post', 'All letters')
  )
}
function socialButtons(o) {
  let s = memory(o.v),
    f = friend(o)
  let buttons = ''
  if (readyForStory(o)) buttons += btn('moment', neighbors[o.v].title, 'primary')
  if (s.read && f.trust >= 6 && !s.keepsake) buttons += btn('passOn', 'A gift for you', 'primary')
  if (s.gift !== day()) buttons += btn('gifts', birthday(o.v) ? 'Birthday gift' : 'Give gift')
  return buttons
}
function giftMenu() {
  let i = target.v,
    s = memory(i),
    n = neighbors[i]
  if (giftReply) {
    let reply = giftReply.favorite
      ? n.loved
      : giftReply.flower
        ? 'Oh! Here, tuck one behind my ear. How’s that?'
        : 'For me? Thank you. I’ll put this to good use.'
    return (
      profilePanel(target, (birthday(i) ? 'You remembered! ' : '') + reply) +
      '<p class="rose">+' +
      giftReply.amount +
      ' ♥' +
      (giftReply.favorite ? ' · Favorite discovered' : '') +
      '</p>' +
      '<div class="btns">' +
      socialButtons(target) +
      btn('talk', 'Keep talking') +
      '</div>'
    )
  }
  let items = giftItems.concat(flowerNames)
  return (
    profilePanel(target, n.hint) +
    '<p>' +
    (birthday(i) ? 'Birthday today · Double hearts. ' : '') +
    'Choose one item from your bag to give ' +
    who(i) +
    '.</p>' +
    '<div class="presents">' +
    items
      .map((k, j) =>
        giftCount(j) > 0
          ? btn(
              'present:' + j,
              iconHTML(goods[k] ? k : 'wild' + (j - giftItems.length)) +
                '<span>' +
                (goods[k] || k) +
                (s.loved && k === n.favorite ? ' ♥' : '') +
                '</span><small>×' +
                giftCount(j) +
                '</small>',
            )
          : '',
      )
      .join('') +
    '</div>' +
    btn('talk', 'Back')
  )
}
function momentBook() {
  let i = target.v,
    n = neighbors[i],
    s = memory(i),
    choice = n.paths[s.choice]
  return (
    ribbon(n.title, 'WITH ' + who(i).toUpperCase(), true) +
    (choice
      ? '<div class="storyText"><p>' +
        choice[1] +
        '</p><small>One note of the valley song has changed. Check your post tomorrow.</small></div>' +
        btn('playSong', 'Hear the tune') +
        ' ' +
        btn('talk', 'Stay a little longer', 'primary')
      : '<p class="storyText">' +
        n.scene +
        '</p>' +
        profilePanel(target, n.ask) +
        '<div class="answers">' +
        n.paths.map((a, j) => btn('answer:' + j, a[0])).join('') +
        '</div>')
  )
}
function dogBook() {
  let a = almanac(),
    nearby = canPetDog()
  return (
    row(
      'dog',
      petName() + ' · ' + a.pets + (a.pets === 1 ? ' visit' : ' visits'),
      nearby ? 'Two ears up. One paw on your boot.' : 'Meet your dog outdoors or at home.',
      btn('petDog', 'Pet ' + petName(), 'primary', !nearby),
    ) +
    '<h2>Pressed flowers</h2><p>The first time you pet your dog each day, you get a seasonal flower to give away. A petal stays here.</p><div class="album">' +
    flowerNames
      .map(
        (v, i) =>
          '<div class="' +
          (a.pressed[i] ? '' : 'missing') +
          '">' +
          iconHTML('wild' + i) +
          '<span>' +
          (a.pressed[i] ? v : seasons[i]) +
          '</span><small>' +
          a.flowers[i] +
          ' in bag</small></div>',
      )
      .join('') +
    '</div><h2>Collar tag</h2><div class="btns">' +
    petNames.map((name, i) => btn('petName:' + i, name, name === petName() ? 'primary' : '')).join('') +
    '</div><br>' +
    btn('ranch', 'Animals & custom name') +
    ' ' +
    btn('today', 'Back')
  )
}
// One note per villager. Keep the pentatonic melody playable after any set of choices.
const bellHz = [293.66, 329.63, 369.99, 440, 493.88]
const bellColors = ['#ffa1b4', '#ffd279', '#b8ed99', '#88e4e0', '#c0b8ff']
function riverTune() {
  const melody = [
    [1, 3, 4, 5, 4, 2, 3, 1],
    [3, 2, 1, 4, 3, 5, 4, 2],
    [5, 4, 3, 2, 4, 3, 1, 3],
    [2, 3, 5, 4, 1, 2, 4, 1],
  ][season()]
  return melody.map((n, i) => 1 + ((n - 1 + [0, 1, 4][memory(i).choice + 1]) % 5))
}
function chime(n, t = 0) {
  let hz = bellHz[n - 1]
  tone(hz, 0.81, 0.27, 'sine', 0, t)
  tone(hz * 2, 0.29, 0.09, 'triangle', 0, t)
}
function playSong() {
  riverTune().forEach((n, i) => {
    let t = 0.34 * i + (i >= 4 ? 0.28 : 0)
    chime(n, t)
    if (i % 2 === 0) tone(bellHz[i === 6 ? 0 : i % 3] / 2, 1, 0.13, 'sine', 0, t)
  })
}
function inConcert() {
  return riverNight() && byBridge() && !S.route && almanac().played !== day()
}
function songsBook() {
  let a = almanac(),
    playing = inConcert(),
    finished = a.played === day(),
    tune = riverTune()
  if (songDay !== day() || songNotes.join() !== tune.join()) {
    songNotes = tune
    songProgress = 0
    songDay = day()
  }
  let title = playing
    ? 'Play the lanterns'
    : finished
      ? 'Listen to the bend'
      : festivalDay()
        ? headline() + ' tonight'
        : 'Next · ' + shortDate(nextDrift())
  let hint = playing
    ? 'Ring the bells in order. Tap them or press 1–5. Take your time.'
    : finished
      ? 'The lanterns are on their way downstream. Come back on ' + shortDate(nextDrift()) + '.'
      : 'On the first and fifth at 7 PM, meet at the farm bridge. Each story shared with a neighbor changes one note.'
  let button =
    S.route || !festivalDay() || playing || finished
      ? ''
      : canAttend()
        ? btn('joinLights', riverNight() ? 'Go to the bridge' : 'Skip to 7 PM & join', 'primary')
        : btn('markLights', 'Mark bridge')
  return (
    ribbon(headline(), 'RIVERLIGHTS  ·  ' + seasons[season()].toUpperCase(), true) +
    '<h2>' +
    title +
    '</h2><p>' +
    hint +
    '</p>' +
    (festivalDay() && !finished && !canAttend()
      ? '<p>Come on foot near Pinewater Farm. Finish any active run first.</p>'
      : '') +
    '<div class="score">' +
    tune
      .map(
        (n, i) =>
          '<div class="' +
          (playing ? (i < songProgress ? 'sung' : i === songProgress ? 'nextBell' : '') : '') +
          '" style="--bell:' +
          bellColors[n - 1] +
          '">' +
          iconHTML(memory(i).choice === -1 ? 'wishLamp' : faceIcon(i)) +
          '<span>' +
          n +
          '</span></div>',
      )
      .join('') +
    '</div>' +
    (playing
      ? '<div class="bells">' +
        bellColors
          .map((color, i) => btn('bell:' + (i + 1), '<span style="color:' + color + '">♫ </span>' + (i + 1)))
          .join('') +
        '</div>'
      : '') +
    '<div class="btns">' +
    button +
    btn('playSong', 'Hear the tune') +
    btn('studio', 'Music room') +
    (playing ? btn('close', 'Watch the river') : '') +
    '</div>' +
    '<p>' +
    neighbors.filter((_, i) => memory(i).choice >= 0).length +
    ' of 8 voices · ' +
    a.festivals.reduce((t, n) => t + n, 0) +
    (stat('riverlights') === 1 ? ' song' : ' songs') +
    ' played</p>' +
    '<div class="festivalLog">' +
    celebrations
      .map(
        (name, s) =>
          '<span class="' +
          (a.festivals[s] ? '' : 'missing') +
          '">' +
          iconHTML('wishLamp') +
          name +
          (a.festivals[s] ? ' ×' + a.festivals[s] : '') +
          '</span>',
      )
      .join('') +
    '</div>'
  )
}
function joinLights() {
  if (!canAttend() || !festivalDay() || almanac().played === day()) return
  if (onlineFarm && !riverNight()) return say('Meet at the bridge at 7 PM on the shared clock')
  if (!riverNight()) tickWorld((1140 - (S.clock % 1440)) / 3)
  stopPath()
  fishing = ghost = null
  slot = 0
  S.way = null
  S.tutorial = false
  p.y = roadY(194) + 6
  p.x = river(p.y) + 7
  heading = PI / 2 - 0.1
  pitch = -0.16
  loadScene()
  nudgeToFreeGround()
  dog.x = p.x - 21
  dog.y = p.y - 3
  paint()
  save()
  openMenu('songs')
}
function ringBell(n) {
  if (!inConcert() || n < 1 || n > 5 || !Number.isInteger(n)) return
  chime(n)
  if (n !== songNotes[songProgress]) {
    say('Try bell ' + songNotes[songProgress] + ' · You’re still in time')
    return
  }
  songProgress++
  if (songProgress < 8) return openMenu('songs', true)
  let a = almanac(),
    dust = keepsake(7) ? 40 : 20
  a.played = day()
  a.festivals[season()]++
  study(20, dust)
  inc('riverlights', 1, 25)
  closeMenu()
  playSong()
  say(
    ['A frog hums the last note', 'Every reed lights up', 'A fiddle answers, far away', 'The ice sings back'][
      season()
    ] +
      '  ·  +' +
      dust +
      ' stardust',
  )
  save()
}
const valleyPages = {
  today: todayBook,
  friends: friendsBook,
  post: postBook,
  letter: openLetter,
  gifts: giftMenu,
  moment: momentBook,
  pup: dogBook,
  songs: songsBook,
  studio: () => studio.page(),
}
function valleyAction(k, i) {
  switch (k) {
    case 'findFriend':
      locateNeighbor(i)
      break
    case 'read':
      if (i !== -1 && (!neighbors[i] || !hasLetter(i))) break
      letterFrom = i
      if (i === -1) almanac().welcomed = true
      openMenu('letter')
      save()
      break
    case 'parcel':
      if (mode === 'letter' && letterFrom >= 0 && claimLetter(letterFrom)) {
        sound('pluck')
        save()
        openMenu('letter')
        say('Parcel opened')
      }
      break
    case 'gifts':
      if (available(target)) {
        giftReply = null
        openMenu('gifts')
      }
      break
    case 'present':
      if (mode === 'gifts' && available(target) && !giftReply && (giftReply = makeGift(target, i))) {
        chime(3)
        chime(5, 0.18)
        save()
        openMenu('gifts')
      }
      break
    case 'passOn':
      if (available(target) && passOn(target)) {
        let n = neighbors[target.v]
        sound('win')
        save()
        openMenu('friends')
        say(n.token + ' · ' + n.perk)
      }
      break
    case 'moment':
      if (available(target) && readyForStory(target)) openMenu('moment')
      break
    case 'answer':
      if (mode === 'moment' && chooseMemory(target, i)) {
        chime(riverTune()[target.v])
        save()
        openMenu('moment')
      }
      break
    case 'petDog':
      petDog()
      break
    case 'petName':
      if (mode === 'pup' && petNames[i]) {
        almanac().name = i
        ranch().pet.name = petNames[i]
        openMenu('pup', true)
        save()
      }
      break
    case 'playSong':
      if (S.sound) playSong()
      else say('Turn on sound in Settings to listen')
      break
    case 'joinLights':
      if (mode === 'songs') joinLights()
      break
    case 'markLights':
      setWay(oldBridge.x, roadY(194), 'Riverlights')
      break
    case 'bell':
      if (mode === 'songs') ringBell(i)
      break
    default:
      return false
  }
  return true
}
