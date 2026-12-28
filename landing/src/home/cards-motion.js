/* The motion behind HeroCards.jsx. No React in here: it writes classes and
 * transforms straight to a deck React rendered once.
 *
 * Two decks, one set of card behaviours. The wide one (startWide) finds free
 * space around the title for each card and never puts a card back where it was
 * last time. The narrow one (startNarrow) shows one group at a time.
 *
 * Everything runs on clocks that stop while the page is hidden, the deck is
 * off screen or the reader has paused it, and a card under the pointer waits.
 */

const FRAME = 60 // the longest step a frame may take, in ms, so a stall is not a jump
const LEAVE = 400 // how long a card takes to go

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const canHover = () => typeof matchMedia !== 'function' || matchMedia('(hover: hover)').matches

/* ------------------------------------------------------- what each card does

   Each returns a list of [ms since the card came on, what to do]. Anything at
   0 runs before the card is shown, which is what resets it for the next time. */

const all = (el, s) => [...el.querySelectorAll(s)]

const ACTS = {
  ready(el) {
    const phase = (n) => () => el.setAttribute('data-p', n)
    return [[0, phase(0)], [1500, phase(1)], [2000, phase(2)]]
  },

  running(el) {
    const days = all(el, '.tl8 span')
    const titles = all(el, '.tx8 p')
    const show = (k) => {
      days.forEach((e, i) => {
        e.classList.toggle('on', i <= k)
        e.classList.toggle('now', i === k)
      })
      titles.forEach((e, i) => e.classList.toggle('now', i === k))
    }
    const step = days.length > 2 ? 1500 : 2300
    return days.map((_, k) => [k ? 200 + k * step : 0, () => show(k)])
  },

  major(el) {
    const pile = [...el.querySelector('.pl8').children]
    const show = (k) =>
      pile.forEach((e, i) => {
        e.className = i < k ? 'qx' : `q${i - k}`
      })
    return [[0, () => show(0)], [3000, () => show(1)], [5700, () => show(2)]]
  },

  covering(el) {
    const names = all(el, 'li')
    const count = el.querySelector('.ct8 b')
    const show = (k) => {
      names.forEach((e, i) => e.classList.toggle('no', i >= k))
      count.textContent = k
      count.nextElementSibling.textContent = k === 1 ? 'outlet' : 'outlets'
    }
    return names.map((_, i) => [i ? 500 + i * 420 : 0, () => show(i + 1)])
  },

  follow(el) {
    const button = el.querySelector('.fb8')
    const set = (on) => {
      button.classList.toggle('on', on)
      button.setAttribute('aria-pressed', on)
    }
    /* If the reader has pressed it themselves, their choice stands. */
    const untouched = (f) => () => button.dataset.used || f()
    return [
      [0, () => { delete button.dataset.used; button.classList.remove('ps'); set(false) }],
      [2500, untouched(() => button.classList.add('ps'))],
      [2640, () => { button.classList.remove('ps'); if (!button.dataset.used) set(true) }],
    ]
  },

  ask(el) {
    const bar = el.querySelector('.cm8')
    const typed = el.querySelector('.ty')
    const search = el.querySelector('.th8')
    const words = all(el, '.aw8 span')
    const cite = el.querySelector('.ci8')
    const question = typed.dataset.q
    const phase = (n) => el.setAttribute('data-p', n)

    const steps = [
      [0, () => {
        phase(0)
        search.classList.remove('fd')
        bar.classList.remove('has', 'ps')
        typed.textContent = ''
        typed.classList.add('ca')
        words.forEach((e) => e.classList.add('no'))
        cite.classList.add('no')
      }],
    ]
    let t = 900
    ;[...question].forEach((c, i) => {
      t += c === ' ' ? 70 : 38
      steps.push([t, () => { typed.textContent = question.slice(0, i + 1); bar.classList.add('has') }])
    })
    t += 420
    steps.push([t, () => bar.classList.add('ps')])
    steps.push([t + 130, () => {
      bar.classList.remove('ps', 'has')
      typed.textContent = ''
      typed.classList.remove('ca')
      phase(1)
    }])
    t += 620
    steps.push([t, () => phase(2)])
    t += 1700
    steps.push([t, () => search.classList.add('fd')])
    t += 800
    steps.push([t, () => phase(3)])
    words.forEach((e, i) => steps.push([t + 180 + i * 62, () => e.classList.remove('no')]))
    steps.push([t + 300 + words.length * 62, () => cite.classList.remove('no')])
    return steps
  },
}

/* A card's own clock: every step due by now runs, in order. */
function script(card) {
  const steps = all(card, '[data-act]')
    .flatMap((el) => ACTS[el.dataset.act]?.(el) ?? [])
    .sort((a, b) => a[0] - b[0])
  let t = 0
  const run = () => {
    while (steps.length && steps[0][0] <= t) steps.shift()[1]()
  }
  run()
  return (dt) => { t += dt; run() }
}

/* Save and Follow inside a card still answer a click. */
function pressable(deck) {
  const onClick = (e) => {
    if (deck.dataset.dragged) return
    const b = e.target.closest('.bk8, .fb8')
    if (!b) return
    const on = b.getAttribute('aria-pressed') !== 'true'
    b.setAttribute('aria-pressed', on)
    b.dataset.used = '1'
    if (b.classList.contains('fb8')) b.classList.toggle('on', on)
  }
  deck.addEventListener('click', onClick)
  return () => deck.removeEventListener('click', onClick)
}

/* Runs `frame(dt)` while the deck is on screen, the tab is visible and the
   page has not been paused. `begin` runs once, the first time it is seen. */
function clock(deck, isPaused, begin, frame) {
  let raf = 0
  let last = 0
  let seen = false
  let onScreen = false
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(last ? now - last : 0, FRAME)
    last = now
    if (onScreen && !document.hidden && !isPaused()) frame(dt)
  }
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    if (onScreen && !seen) {
      seen = true
      begin()
      raf = requestAnimationFrame(loop)
    }
  })
  io.observe(deck)
  return () => { cancelAnimationFrame(raf); io.disconnect() }
}

/* ------------------------------------------------------------------- narrow */

export function startNarrow(deck, { isPaused }) {
  const cards = [...deck.children]
  let i = 0
  let left = 0
  let gap = 0
  let play = () => {}
  const show = (n) => {
    i = n
    left = Number(cards[i].dataset.life)
    play = script(cards[i])
    void cards[i].offsetWidth
    cards[i].classList.add('in')
  }
  if (reducedMotion()) {
    cards[0].classList.add('in')
    return () => cards[0].classList.remove('in')
  }
  deck.parentElement.classList.add('mv')
  const offPress = pressable(deck)
  const offClock = clock(deck, isPaused, () => show(0), (dt) => {
    if (gap > 0) {
      gap -= dt
      if (gap <= 0) {
        cards[i].classList.remove('out')
        show((i + 1) % cards.length)
      }
      return
    }
    play(dt)
    left -= dt
    const held = canHover() && cards[i].matches(':hover')
    if (held) left = Math.max(left, 1200)
    else if (left <= 0) {
      cards[i].classList.add('out')
      cards[i].classList.remove('in')
      gap = 170
    }
  })
  return () => {
    offClock()
    offPress()
    cards.forEach((c) => c.classList.remove('in', 'out'))
  }
}

/* --------------------------------------------------------------------- wide

   The deck is a 1440-wide stage, scaled as one to fit the window, so every
   measurement here is in stage pixels whatever the screen. */

export const STAGE = 1440
const SIDE = 40 // the outer margin of the two columns
const COLUMN = 332 // how wide they are
const GAP = 18 // the least air between two cards
const COUNT = 6 // how many cards are on at once
const LIFE = 8400
const ASK_LIFE = 13800

export function startWide(deck, { isPaused, height, title }) {
  /* Seeded, so a layout that looked wrong once can be reproduced. */
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  const cards = [...deck.children].map((el) => ({
    el,
    ask: !!el.querySelector('.ak8'),
    group: el.dataset.g || '',
    get w() { return el.offsetWidth },
    get h() { return el.offsetHeight },
    x: 0, y: 0, dx: 0, dy: 0,
    zone: null, used: {}, on: false, gone: 0, left: 0, play: null,
  }))
  const queue = [...cards]
  const zoneUsed = {}
  const bottom = height - 20
  let now = 0
  let lastIn = -1e4
  let askAt = 0
  let askZone = null
  let reserved = null

  const spots = (c) => {
    const out = []
    const add = (zone, x, y) => out.push({ zone, x: Math.round(x), y: Math.round(y), w: c.w, h: c.h })
    const slack = Math.max(0, COLUMN - c.w)
    const leftX = () => SIDE + rand() * slack
    const rightX = () => STAGE - SIDE - COLUMN + rand() * slack
    const nudge = () => rand() * 14
    add('L0', leftX(), 100 + nudge())
    add('L2', leftX(), bottom - c.h - nudge())
    add('R0', rightX(), 100 + nudge())
    add('R2', rightX(), bottom - c.h - nudge())
    if (c.h < 330) {
      add('L1', leftX(), height * 0.544 - c.h / 2 + (rand() - 0.5) * 50)
      add('R1', rightX(), height * 0.544 - c.h / 2 + (rand() - 0.5) * 50)
    }
    /* Under the form, and over the title when a card is short enough. */
    const under = title.y + title.h + GAP
    if (c.h <= bottom - under) {
      const y = () => under + rand() * Math.min(40, bottom - under - c.h)
      add('B0', 392 + rand() * 10, y())
      add('B1', 1048 - c.w - rand() * 10, y())
    }
    if (94 + c.h + 12 <= title.y) add('T0', STAGE / 2 - c.w / 2 + (rand() - 0.5) * 180, 94 + rand() * 6)
    return out.filter((s) => s.zone !== c.zone && s.y >= 90 && !hits(s, title, 0))
  }

  const hits = (a, b, gap = GAP) =>
    a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap
  const rect = (c) => ({ x: c.x + c.dx, y: c.y + c.dy, w: c.w, h: c.h })
  const taken = () => cards.filter((c) => c.on || c.gone > now).map(rect)

  /* A free spot, preferring the one that has been empty longest and that this
     card has not had for a while. */
  const best = (c, busy) => {
    let pick = null
    let top = -Infinity
    for (const s of spots(c)) {
      if (busy.some((b) => hits(s, b))) continue
      const empty = (now - (zoneUsed[s.zone] ?? -20000)) / 1000
      const again = c.used[s.zone] === undefined ? 0 : Math.max(0, 60 - (now - c.used[s.zone]) / 1000)
      const score = empty - again * 0.5 + rand() * 3
      if (score > top) { top = score; pick = s }
    }
    return pick
  }

  const place = (c, s) => {
    queue.splice(queue.indexOf(c), 1)
    Object.assign(c, { x: s.x, y: s.y, dx: 0, dy: 0, zone: s.zone, on: true, left: c.ask ? ASK_LIFE : LIFE })
    c.used[s.zone] = zoneUsed[s.zone] = lastIn = now
    const { style, classList } = c.el
    classList.remove('in', 'out')
    style.left = `${s.x}px`
    style.top = `${s.y}px`
    style.transform = style.zIndex = ''
    /* Comes out from the title, and on leaving keeps going the same way. */
    style.setProperty('--dx', `${Math.round((STAGE / 2 - s.x - s.w / 2) * 0.13)}px`)
    style.setProperty('--dy', `${Math.round((height * 0.48 - s.y - s.h / 2) * 0.13)}px`)
    c.play = script(c.el)
    void c.el.offsetWidth
    classList.add('in')
  }

  const leave = (c) => {
    c.on = false
    c.gone = now + LEAVE
    c.el.classList.add('out')
    c.el.classList.remove('in')
    queue.push(c)
    if (c.ask) askAt = now + 900
  }

  /* Ask Norm is the tallest card, so waiting for a gap would mean it hardly
     ever came on. It books a corner, and whatever is there is hurried along. */
  const bookAsk = (busy) => {
    const c = queue.find((q) => q.ask)
    if (!reserved) {
      const corners = spots(c).filter((s) => s.zone !== askZone)
      if (!corners.length) return false
      corners.sort((a, b) => (zoneUsed[a.zone] ?? -1) - (zoneUsed[b.zone] ?? -1))
      reserved = { c, s: corners[0] }
      for (const o of cards) if (o.on && !o.ask && hits(corners[0], rect(o))) o.left = Math.min(o.left, 3600)
    }
    if (busy.some((b) => hits(reserved.s, b))) return false
    askZone = reserved.s.zone
    place(reserved.c, reserved.s)
    reserved = null
    return true
  }

  const fill = (wait) => {
    const on = cards.filter((c) => c.on)
    const busy = taken()
    if (on.length && now >= askAt && !on.some((c) => c.ask) && bookAsk(busy)) return true
    if (on.length >= COUNT || now - lastIn < wait) return false
    const avoid = reserved ? [...busy, reserved.s] : busy
    for (const c of queue) {
      if (c.ask) continue
      const max = c.group === 'sport' ? 2 : 1
      if (c.group && on.filter((o) => o.group === c.group).length >= max) continue
      const s = best(c, avoid)
      if (s) { place(c, s); return true }
    }
    return false
  }

  if (reducedMotion()) {
    /* Six cards in their finished state, and nothing moves. */
    for (let n = 0; n < COUNT; n++) {
      const c = queue.find((q) => q.ask === (n === 1))
      const s = c && best(c, taken())
      if (!s) continue
      Object.assign(c, { x: s.x, y: s.y, zone: s.zone, on: true })
      queue.splice(queue.indexOf(c), 1)
      c.el.style.left = `${s.x}px`
      c.el.style.top = `${s.y}px`
      c.el.classList.add('in')
    }
    return () => cards.forEach((c) => c.el.classList.remove('in'))
  }

  const stage = deck.closest('.hero')
  stage.classList.add('mv')
  const offDrag = cards.map((c) => draggable(c, deck, height))
  const offPress = pressable(deck)
  const offClock = clock(deck, isPaused, () => {}, (dt) => {
    now += dt
    for (const c of cards) {
      if (!c.on) continue
      c.play(dt)
      c.left -= dt
      const held = (canHover() && c.el.matches(':hover')) || c.el.classList.contains('gr')
      if (held) c.left = Math.max(c.left, 1200)
      else if (c.left <= 0) leave(c)
    }
    /* The first hand is dealt quickly, then cards change one at a time. Its
       lives are staggered so they do not all leave together either. */
    const opening = now < 1400
    if (fill(opening ? 90 : 650) && opening) {
      const c = cards.find((o) => o.on && o.used[o.zone] === now)
      const n = cards.filter((o) => o.on).length
      if (c && !c.ask) c.left = 4600 + n * 1400
    }
  })

  return () => {
    offClock()
    offPress()
    offDrag.forEach((f) => f())
    cards.forEach((c) => c.el.classList.remove('in', 'out', 'gr'))
  }
}

/* A card can be picked up and moved. The deck may be scaled, so the pointer's
   distance is divided by that scale to keep the card under the finger. */
function draggable(c, deck, height) {
  const { el } = c
  let grab = null
  const down = (e) => {
    if (e.button) return
    const k = deck.getBoundingClientRect().width / deck.offsetWidth || 1
    grab = { px: e.clientX, py: e.clientY, x: c.dx, y: c.dy, k, moved: false }
  }
  const move = (e) => {
    if (!grab) return
    const dx = (e.clientX - grab.px) / grab.k
    const dy = (e.clientY - grab.py) / grab.k
    if (!grab.moved) {
      if (Math.hypot(dx, dy) < 5) return
      grab.moved = true
      el.classList.add('gr')
      el.setPointerCapture?.(e.pointerId)
    }
    const keep = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
    c.dx = keep(grab.x + dx, 20 - c.x - c.w / 2, STAGE - 20 - c.x - c.w / 2)
    c.dy = keep(grab.y + dy, 84 - c.y, height - 60 - c.y)
    el.style.transform = `translate(${c.dx}px, ${c.dy}px)`
  }
  const up = () => {
    if (!grab) return
    const { moved } = grab
    grab = null
    if (!moved) return
    el.classList.remove('gr')
    el.style.zIndex = 8
    /* The click that follows a drag is not a press on what is under it. */
    deck.dataset.dragged = '1'
    setTimeout(() => delete deck.dataset.dragged, 0)
  }
  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  return () => {
    el.removeEventListener('pointerdown', down)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up)
    el.removeEventListener('pointercancel', up)
  }
}
