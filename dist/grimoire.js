// Menus share the same economy checks as in-world actions.
const arcanePages = { magic: 'Spells', brew: 'Brew', strains: 'Crops', stars: 'Stars', people: 'People' }
const arcaneTitles = {
  magic: 'Field grimoire',
  brew: 'Pocket cauldron',
  strains: 'Seed archive',
  stars: 'Night orchard',
  people: 'Valley folk',
  talk: 'By the wayside',
  pitch: 'Make your pitch',
  study: 'Wizardry',
}
let strain = 0,
  offer = 0
const qualityText = (g) => '<span style="color:' + gradeColor(g) + '">' + gradeName(g) + '</span>'
const magicPrice = (c) => '<span class="cost">' + c.dust + ' stardust · ' + c.crowns + ' crowns</span>'
const enough = (c) => magic().dust >= c.dust && inv.coin >= c.crowns
const strip = () =>
  '<div class="mageStrip"><span>' +
  iconHTML('mana') +
  floor(magic().mana) +
  ' / ' +
  maxMana() +
  ' mana</span><span>✦ ' +
  magic().dust +
  ' dust</span><span>' +
  iconHTML('coin') +
  inv.coin +
  '</span></div>'
function mageHead() {
  let rank = wizardRank(),
    m = magic(),
    next = ranks[rank]
  let progress = next ? (m.xp - ranks[rank - 1][0]) / (next[0] - ranks[rank - 1][0]) : 1
  return (
    '<div class="skyArt">' +
    pic('nightSky') +
    '<div><small>WIZARD RANK ' +
    rank +
    '</small><h2>' +
    ranks[rank - 1][1] +
    '</h2><div class="arcMeter"><i style="width:' +
    round(progress * 100) +
    '%"></i></div><span>' +
    m.xp +
    (next ? ' / ' + next[0] : '') +
    ' XP' +
    (next ? ' · ' + next[1] : ' · ' + m.sky + ' skies') +
    '</span></div></div>'
  )
}
function nearestField() {
  return S.built
    .filter((o) => o.k === 'plot' && o.crop != null && !o.charm && !o.echo)
    .sort((a, b) => dist(a, p) - dist(b, p))[0]
}
function firstLesson() {
  let field = nearestField()
  if (!field) return btn('seeds', 'Plant crops')
  if (currentCar() || insideBuilding() || dist(field, p) > 230) return btn('fields', 'Mark field')
  if (!spellTargets(1).length) return btn('fields', 'Walk to field', 'primary')
  return btn('cast:1', 'Moonkiss', 'primary', magic().mana < 20)
}
function lessonCard() {
  let l = lessons[magic().lesson]
  if (!l)
    return card(
      'Master of the valley',
      'All six lessons complete. Write the next chapter in the night orchard.',
      btn('stars', 'Draw a constellation'),
    )
  let ready = stat(l[2]) >= l[3]
  return (
    '<div class="lesson"><div><h3>' +
    l[0] +
    ' · ' +
    min(stat(l[2]), l[3]) +
    '/' +
    l[3] +
    '</h3><p>' +
    l[1] +
    '</p></div>' +
    (ready
      ? btn('lesson', 'Claim +' + l[4] + ' ✦', 'primary')
      : magic().lesson === 0
        ? firstLesson()
        : btn(['magic', 'brew', 'people', 'strains', 'stars', 'people'][magic().lesson], 'Go')) +
    '</div>'
  )
}
function spellBook() {
  return (
    mageHead() +
    strip() +
    lessonCard() +
    '<div class="split"><h2>Spellbook</h2>' +
    btn('study', 'Upgrade gear') +
    '</div>' +
    ('<p>' +
      (currentCar()
        ? 'Park and exit to cast spells.'
        : 'Cast here or equip the wand. Press R to repeat a spell. Mana regenerates while you play.') +
      '</p>') +
    spells
      .map(([name, rank, cost, detail], i) => {
        let unlocked = wizardRank() >= rank
        return row(
          'spell' + i,
          name + ' · ' + cost + ' mana',
          detail.replace('45 seconds', 45 + magic().wand * 10 + ' seconds') +
            (i === 2 ? '' : ' Up to ' + spellLimit(i) + ' plots.') +
            (i === magic().spell ? ' <strong>Bound to R</strong>' : ''),
          unlocked
            ? btn('cast:' + i, 'Cast', 'primary', magic().mana < cost || currentCar()) +
                btn('bind:' + i, 'Equip', '', !!currentCar())
            : '<small>Rank ' + rank + '</small>',
        )
      })
      .join('')
  )
}
function studyBook() {
  return (
    mageHead() +
    strip() +
    '<p>Earn wizard XP by tending crops, brewing, selling, casting and talking to villagers. Find stardust in every harvest.</p>' +
    arcaneTools
      .map(([key, title, detail], i) => {
        let c = arcaneCost(key),
          lv = magic()[key]
        return row(
          ['wand', 'mana', 'cauldron'][i],
          title + ' · ' + lv + '/5',
          detail + (lv < 5 ? magicPrice(c) : ''),
          lv < 5 ? btn('enchant:' + i, 'Upgrade', 'primary', !enough(c)) : '<strong>Max</strong>',
        )
      })
      .join('') +
    lessonCard() +
    btn('magic', 'Back to spells')
  )
}
function cauldron() {
  let m = magic(),
    people = localPeople()
  return (
    '<div class="alchemyHead">' +
    iconHTML('cauldron') +
    '<div><h2>Cauldron +' +
    m.kettle +
    '</h2><p>Effects last ' +
    (35 + 5 * m.kettle) +
    's. Take a bottle to a villager to sell it.</p></div>' +
    btn('people', 'Buyers', 'primary') +
    '</div>' +
    strip() +
    brews
      .map(([name, rank, ingredients, pay, desc], i) => {
        let wants = people
          .filter((o) => order(o) === i)
          .map((o) => villagers[o.v][0])
          .join(', ')
        let needs = Object.entries(ingredients)
          .map(
            ([k, n]) =>
              '<span class="' +
              (inv[k] < n ? 'low' : '') +
              '">' +
              goods[k] +
              ' ' +
              inv[k] +
              '/' +
              n +
              '</span>',
          )
          .join(' · ')
        return row(
          'bottle' + i,
          name + ' × ' + m.stock[i],
          desc +
            '<span class="cost">' +
            needs +
            '</span>' +
            (stat('bottle' + i) ? '<span class="sold">Sold ' + stat('bottle' + i) + ' · </span>' : '') +
            (wants
              ? '<span class="buyer">Wanted by ' + wants + '</span>'
              : 'Base sale · ' + round(pay * (1 + 0.15 * m.kettle)) + ' crowns'),
          wizardRank() >= rank
            ? btn('mix:' + i, 'Brew', 'primary', !can(ingredients))
            : '<small>Rank ' + rank + '</small>',
        )
      })
      .join('') +
    btn('study', 'Upgrade cauldron') +
    ' ' +
    btn('magic', 'View lessons')
  )
}
function archive() {
  let i = strain,
    q = magic().crops[i],
    lv = q.levels
  let notes = [
    '+' + (lv[0] + q.roots) + ' extra produce. Each upgrade adds one more.',
    '+' + 15 * lv[1] + '% growth. Every third upgrade also adds 1 dust per harvest.',
    '+' +
      13 * (lv[2] % 3) +
      '% lucky chance. Every third upgrade converts the bonus into a permanent rarity tier.',
  ]
  return (
    strip() +
    '<div class="cropTabs">' +
    crops.map((k, j) => btn('strain:' + j, iconHTML(k) + goods[k], j === i ? 'primary' : '')).join('') +
    '</div>' +
    '<div class="split"><h2>' +
    cropName(i) +
    ' · Lv ' +
    lv.reduce((a, b) => a + b, 0) +
    '</h2>' +
    btn('seed:' + i, 'Select seed') +
    '</div>' +
    '<p>Minimum ' +
    qualityText(baseGrade(i)) +
    ' · ' +
    q.count +
    ' picked' +
    (q.best >= 0 ? ' · Best ' + qualityText(q.best) : '') +
    '<br>Every 12 levels adds a rarity tier. No level cap.</p>' +
    branches
      .map((title, j) => {
        let price = nextBranch(i, j)
        return row(
          ['seed', 'sun', 'mana'][j],
          title + ' +' + lv[j],
          notes[j] + magicPrice(price),
          btn('grow:' + j, 'Upgrade', 'primary', !enough(price)),
        )
      })
      .join('') +
    '<h2>Cuttings</h2><p>Each harvest also gives one cutting. Sell it, fuse three of the same grade, or save it for the night orchard.</p>' +
    gradesHeld(i)
      .reverse()
      .map((g) =>
        row(
          crops[i],
          qualityText(g) + ' × ' + q.cuttings[g],
          g >= starNeed(i) ? 'Meets the current star grade.' : 'Next · ' + qualityText(g + 1),
          btn('fuse:' + g, 'Fuse 3', '', q.cuttings[g] < 3) + btn('cash:' + g, 'Sell ' + cuttingWorth(i, g)),
        ),
      )
      .join('') +
    card(
      'Growing rarities',
      grades.map((n, j) => qualityText(j)).join(' → ') +
        ' → Astral +1 and beyond. Water your plants, grow different crops side by side and cast Moonkiss to raise quality.',
      btn('stars', 'Night orchard'),
    )
  )
}
function skyMap() {
  let m = magic(),
    path = m.path,
    xy = [
      [21, 32],
      [73, 23],
      [79, 72],
      [28, 79],
    ]
  let points = path.map((i) => xy[i][0] + ',' + xy[i][1]).join(' ')
  return (
    '<div class="skyChart">' +
    pic('nightSky') +
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' +
    points +
    '" fill="none" stroke="#fff2a9" stroke-width="1.4"/></svg>' +
    crops
      .map(
        (k, i) =>
          '<span style="left:' +
          xy[i][0] +
          '%;top:' +
          xy[i][1] +
          '%" class="' +
          (path.includes(i) ? 'lit' : '') +
          '">' +
          iconHTML(k) +
          (path.includes(i) ? '<small>' + (path.indexOf(i) + 1) + '</small>' : '') +
          '</span>',
      )
      .join('') +
    '</div>'
  )
}
function nightOrchard() {
  let m = magic(),
    path = m.path,
    open = wizardRank() >= 4
  let info = path.length
    ? 'Crown · ' +
      cropName(path[0]) +
      ' +1 yield. The next crop will link to ' +
      cropName(path[path.length - 1]) +
      '.'
    : 'Light the first star to choose which crop will earn +1 yield forever.'
  return (
    '<div class="split"><h2>' +
    stars[m.sky % stars.length] +
    '</h2><strong>Sky ' +
    (m.sky + 1) +
    ' · ' +
    path.length +
    '/4</strong></div>' +
    skyMap() +
    (open
      ? '<p>' +
        info +
        ' Offer one cutting per star. Finish all four to keep the three links and start a harder sky.</p>'
      : card(
          'Unlock at wizard rank 4',
          'Earn ' +
            (ranks[3][0] - m.xp) +
            ' more wizard XP. Save these grades or better. Your first star earns extra yield and your path creates permanent companion crops.',
          btn('magic', 'View lessons'),
        )) +
    crops
      .map((k, i) => {
        let grade = starCost(i)
        return row(
          k,
          goods[k] + ' · ' + qualityText(starNeed(i)) + ' or better',
          path.includes(i)
            ? 'Star ' + (path.indexOf(i) + 1) + ' lit'
            : grade == null
              ? 'Grow or fuse a matching cutting.'
              : (open ? 'Offer ' : 'Saved ') + qualityText(grade) + ' × 1',
          path.includes(i)
            ? '<strong>Lit</strong>'
            : open && grade != null
              ? btn('star:' + i, 'Light star', 'primary')
              : btn('strain:' + i, 'Archive'),
        )
      })
      .join('') +
    '<h2>Graft book · ' +
    Object.keys(m.bonds).length +
    '/6</h2><p>Each line links two crops. Plant them one tile apart for +1 rarity and extra dust equal to the link level. Every four levels grants another tier. Your strongest matching neighbor counts.</p>' +
    Object.entries(grafts)
      .map(([k, n]) =>
        row(
          crops[floor(k / 4)],
          m.bonds[k] ? n + ' · Lv ' + m.bonds[k] : 'Undiscovered',
          cropName(floor(k / 4)) + ' + ' + cropName(k % 4),
        ),
      )
      .join('')
  )
}
function peopleBook() {
  let local = localPeople()
  return (
    card(
      'Today’s orders',
      'Orders pay 50% extra. Try a pitch for anything else. Each villager has a favorite approach. Visit after sunrise for new requests.',
      btn('brew', 'Brew potions', 'primary') + btn('friends', 'Friends') + btn('homebuyers', 'Mark farm'),
    ) +
    local
      .map((o, i) => {
        let v = villagers[o.v],
          want = order(o),
          e = effectOf(o)
        let desc =
          e >= 0
            ? brews[e][5] + ' · ' + ceil(friend(o).until - S.time) + 's'
            : want < 0
              ? 'Order filled'
              : brews[want][0] + ' · ' + rate(o, want).price + ' crowns'
        return row(
          visitorArt(o),
          v[0] + ' · ' + v[1],
          desc + '<br>' + round(dist(o, p)) + ' steps away · ♥ ' + friend(o).trust,
          available(o)
            ? btn('meet:' + i, 'Talk', 'primary')
            : !currentCar() && !insideBuilding() && dist(o, p) < 205
              ? btn('visit:' + i, 'Walk over')
              : btn('pin:' + i, 'Mark'),
        )
      })
      .join('') +
    '<p>Mira, Otis and Bea are at Pinewater Farm. Visit other settlements to meet more buyers.</p>'
  )
}
function profilePanel(o, line) {
  let v = villagers[o.v]
  return (
    '<div class="speaker">' +
    iconHTML(visitorArt(o)) +
    '<div><h2>' +
    v[0] +
    ' <small>♥ ' +
    friend(o).trust +
    '</small></h2><small>' +
    v[1] +
    '</small><p>“' +
    line +
    '”</p></div></div>'
  )
}
function conversation() {
  giftReply = null
  let o = target,
    f = meetNeighbor(o),
    e = effectOf(o),
    want = order(o),
    m = magic()
  let html =
    profilePanel(o, visitorLine(o)) +
    '<div class="btns">' +
    btn('chat', f.talk === day() ? 'Keep talking' : 'Chat +1 ♥') +
    (e < 0 ? socialButtons(o) : '') +
    btn('brew', 'Brew') +
    btn('market', 'Trade goods') +
    '</div>'
  if (e >= 0)
    return (
      html +
      row(
        'bottle' + e,
        brews[e][0] + ' · ' + ceil(f.until - S.time) + 's',
        'Come back when the effect wears off.',
        btn('close', 'Watch', 'primary'),
      )
    )
  if (want >= 0)
    html += row(
      'bottle' + want,
      'Wanted · ' + brews[want][0],
      (want === villagers[o.v][4] ? villagers[o.v][5] : asks[want]) +
        '<br>' +
        brews[want][4] +
        ' ' +
        m.stock[want] +
        ' in bag.',
      m.stock[want]
        ? btn('deliver:' + want, 'Sell ' + rate(o, want).price, 'primary')
        : btn('brew', 'Recipe'),
    )
  if (f.declined === day()) return html + '<p>Pitch declined. You kept the bottle. Try again tomorrow.</p>'
  html += '<h2>Make a pitch</h2><p>' + tastes[villagers[o.v][3]] + ' Choose a different brew to offer.</p>'
  let items = brews
    .map(([name], i) =>
      i !== want && m.stock[i]
        ? row('bottle' + i, name + ' × ' + m.stock[i], brews[i][4], btn('offer:' + i, 'Pitch'))
        : '',
    )
    .join('')
  return html + (items || '<p>No other brews in your bag yet.</p>')
}
function pitchMenu() {
  let o = target
  return (
    profilePanel(o, tastes[villagers[o.v][3]]) +
    row('bottle' + offer, brews[offer][0], brews[offer][4]) +
    '<p>A refusal costs no potion. You can still fill the day’s order, but you’ll need to wait until tomorrow for another pitch.</p>' +
    pitches
      .map(([n, d], i) => {
        let r = rate(o, offer, i)
        return card(n, d, btn('pitchSale:' + i, r.price + ' crowns · ' + r.chance + '% chance', 'primary'))
      })
      .join('') +
    btn('talk', 'Back')
  )
}
const pages = {
  magic: spellBook,
  study: studyBook,
  brew: cauldron,
  strains: archive,
  stars: nightOrchard,
  people: peopleBook,
  talk: conversation,
  pitch: pitchMenu,
}
function wizardAction(k, i) {
  let m = magic()
  switch (k) {
    case 'fields': {
      let field = nearestField()
      if (!field) return true
      if (currentCar() || insideBuilding() || dist(field, p) > 230) setWay(field.x, field.y, 'Field')
      else {
        closeMenu()
        select(0)
        let distance = dist(p, field)
        walkTo(
          Pt(field.x + (40 * (p.x - field.x)) / distance, field.y + (40 * (p.y - field.y)) / distance),
          null,
        )
        if (path.length) {
          pathView = { angle: atan2(field.y - p.y, field.x - p.x), tilt: -0.25 }
          say('At the field, open Magic and cast Moonkiss')
        } else setWay(field.x, field.y, 'Field')
      }
      return true
    }
    case 'cast':
      cast(i)
      return true
    case 'bind':
      if (currentCar() || wizardRank() < spells[i][1]) return true
      m.spell = i
      slot = 6
      ghost = null
      fishing = null
      closeMenu()
      return true
    case 'lesson':
      claimLesson()
      break
    case 'enchant':
      improveTool(i)
      break
    case 'mix':
      brew(i)
      break
    case 'grow':
      improveCrop(strain, i)
      break
    case 'strain':
      strain = i
      openMenu('strains')
      return true
    case 'cash':
    case 'fuse':
      useCutting(strain, i, k === 'fuse')
      break
    case 'star':
      lightStar(i, starCost(i))
      break
    case 'homebuyers':
      locateNeighbor(0)
      return true
    case 'pin':
    case 'visit':
    case 'meet': {
      let o = localPeople()[i]
      if (k === 'pin') {
        setWay(o.x, o.y, villagers[o.v][0])
        S.way.neighbor = o.v
        save()
      } else if (k === 'meet' && available(o)) {
        target = o
        openMenu('talk')
      } else {
        closeMenu()
        slot = 0
        updateBar()
        walkTo(o, o)
      }
      return true
    }
    case 'chat':
      speak(target)
      break
    case 'offer':
      offer = i
      openMenu('pitch')
      return true
    case 'deliver':
    case 'pitchSale':
      if (!sellPotion(target, k === 'deliver' ? i : offer, k === 'deliver' ? -1 : i)) {
        save()
        openMenu('talk')
      }
      return true
    default:
      return false
  }
  save()
  openMenu(mode, true)
  return true
}
