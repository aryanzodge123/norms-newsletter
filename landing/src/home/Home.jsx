import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { THE_BRIEF } from '../faq-content.js'
import { NarrowDeck, WideDeck } from './HeroCards.jsx'
import { Bookmark, Down, Mug, Right, Tick } from './icons.jsx'
import { STAGE, reducedMotion, startNarrow, startWide } from './cards-motion.js'
import { ASKS, EDITIONS, GLANCE, MAJOR, QUESTIONS, RUNNING_DAYS, STORIES, TOPIC_COLOR, WEEK, YOUR_STORIES } from './content.js'
import { useWaitlist } from './useWaitlist.js'

/* The front page. Designed as "Version 7" on the Norm canvas.
 *
 * One document at every width. Two sections change shape rather than only
 * size, the stories and the past editions: beside each other on a wide window,
 * dropping open in place on a narrow one. Both shapes are in the markup and
 * home.css shows one (.only-wide, .only-narrow), so the prerendered page is
 * right before any script runs.
 */

const HEADLINE = STORIES[0].title
const smooth = () => (reducedMotion() ? 'auto' : 'smooth')
const isNarrow = () => matchMedia('(max-width: 899px)').matches

const Topic = ({ name }) => (
  <span className="tp" style={{ color: TOPIC_COLOR[name] }}>
    {name}
  </span>
)

const Row = ({ s }) => (
  <div className="sr7">
    <Topic name={s.topic} />
    <p className="r1">{s.title}</p>
    {s.meta && <p className="r2t">{s.meta}</p>}
  </div>
)

/* A row that opens under itself. The panel stays in the document while shut,
   so find-in-page and a crawler both see it; home.css hides it from everyone
   else with visibility, which also takes its controls out of the tab order. */
function Fold({ id, label, open, onToggle, children, className = 'ac', bare = false }) {
  return (
    <div className={`${className}${open ? ' on' : ''}`}>
      <button type="button" className="rw" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {bare ? label : <span>{label}</span>}
        <span className={open ? 'tv up' : 'tv'}>
          <Down />
        </span>
      </button>
      <div id={id} className={open ? 'ax op' : 'ax'}>
        <div className="ay">{children}</div>
      </div>
    </div>
  )
}

function useOpen(first = {}) {
  const [open, setOpen] = useState(first)
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }))
  return [open, toggle, setOpen]
}

/* Swaps what a pane shows with a short fade, so the change reads as one. */
function useSwap(first) {
  const [value, setValue] = useState(first)
  const [out, setOut] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const swap = (next) => {
    if (next === value) return
    clearTimeout(timer.current)
    if (reducedMotion()) return setValue(next)
    setOut(true)
    timer.current = setTimeout(() => {
      setValue(next)
      setOut(false)
    }, 90)
  }
  return [value, swap, out ? 'swp out' : 'swp']
}

/* ------------------------------------------------------------------ the bar */

const NAV = [
  ['stories', 'Stories'],
  ['edition', 'Edition'],
  ['explore', 'Explore'],
  ['ask', 'Ask Norm'],
  ['newsletter', 'Newsletter'],
]

/* The bar takes the colour of the section under it. */
const TINTS = { top: 'l', explore: 'p', ask: 'k', newsletter: 'l', join: 'g' }

function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + scrollY - (isNarrow() ? 24 : 0)
  scrollTo({ top: id === 'top' ? 0 : top, behavior: smooth() })
  /* Without this the page moves and the keyboard does not. */
  el.focus({ preventScroll: true })
}

/* The hrefs stay real for a page whose script has not run, and for a
   middle-click. The click is taken so the address stays the bare origin. */
const jump = (id) => (e) => {
  e.preventDefault()
  goTo(id)
}

function Bar() {
  const [tint, setTint] = useState('l')
  const [formNear, setFormNear] = useState(true)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      let now = 'l'
      for (const [id, t] of Object.entries(TINTS)) {
        if (document.getElementById(id)?.getBoundingClientRect().top <= 40) now = t
      }
      const join = document.getElementById('join')?.getBoundingClientRect().top ?? Infinity
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 60) now = 'g'
      setTint(now)
      /* No second Join button while a form is already in view. */
      setFormNear(scrollY < 430 || join < innerHeight - 120)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <header className={`hb h-${tint}`}>
      <a className="logo" href="#top" aria-label="Norm, home" onClick={jump('top')}>
        <Mug />
        <span>Norm</span>
      </a>
      <nav aria-label="Main">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)}>
            {label}
          </a>
        ))}
      </nav>
      <a className={formNear ? 'btn sm hid' : 'btn sm'} href="#join" onClick={jump('join')}>
        Join the beta
      </a>
    </header>
  )
}

/* -------------------------------------------------------------- the opening */

function SignupForm({ id, list }) {
  if (list.done) {
    return (
      <p className="ok" role="status">
        You’re on the list. We’ll email your invite.
      </p>
    )
  }
  return (
    <>
      <form className="form" onSubmit={list.submit} noValidate>
        <label className="sr" htmlFor={id}>
          Email address
        </label>
        <input
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={list.email}
          onChange={list.change}
          aria-invalid={list.wrong || undefined}
          aria-describedby={`${id}-note`}
          disabled={list.sending}
        />
        {/* The honeypot. Off screen rather than display: none, which is the
            first thing a bot checks. Only something filling in every field in
            the markup ever fills this one. */}
        <input type="text" name="company" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" className="btn" disabled={list.sending} aria-busy={list.sending || undefined}>
          Join the beta
        </button>
      </form>
      <p className="note" id={`${id}-note`} role="status">
        {list.note}
      </p>
    </>
  )
}

/* The opening is a 1440-wide stage above 1180px, scaled as one to the window,
   and an ordinary column below it. The stage is as tall as the window allows
   (740 to 900 of its own pixels), so the cards along the bottom are on the
   first screen of a laptop rather than under it. */
const WIDE_FROM = 1180

function Hero({ list }) {
  const hero = useRef(null)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const isPaused = useCallback(() => pausedRef.current, [])
  pausedRef.current = paused

  useLayoutEffect(() => {
    const el = hero.current
    let stop = () => {}
    let shape = ''
    const fit = () => {
      const wide = document.documentElement.clientWidth >= WIDE_FROM
      const scale = Math.min(1.15, document.documentElement.clientWidth / STAGE)
      const height = Math.round(Math.max(740, Math.min(900, innerHeight / scale)))
      if (wide) {
        el.style.setProperty('--scale', scale)
        el.style.setProperty('--stage-h', `${height}px`)
      }
      /* A phone's address bar changes innerHeight as it hides. Only a real
         change of shape deals the cards again. */
      const next = wide ? `wide ${height}` : 'narrow'
      if (next === shape) return
      shape = next
      stop()
      if (wide) {
        const mid = el.querySelector('.mid')
        const title = { x: 440, w: 560, y: mid.offsetTop - 6, h: mid.offsetHeight + 8 }
        stop = startWide(el.querySelector('.dg8.wide'), { isPaused, height, title })
      } else {
        stop = startNarrow(el.querySelector('.dg8.narrow'), { isPaused })
      }
    }
    fit()
    let settle = 0
    const onResize = () => {
      clearTimeout(settle)
      settle = setTimeout(fit, 120)
    }
    addEventListener('resize', onResize)
    return () => {
      clearTimeout(settle)
      removeEventListener('resize', onResize)
      stop()
    }
  }, [isPaused])

  return (
    <section className="hero" id="top" ref={hero} tabIndex={-1}>
      <button type="button" className="pz8" onClick={() => setPaused(!paused)}>
        <span className="sr">{paused ? 'Play the cards' : 'Pause the cards'}</span>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d={
              paused
                ? 'M8 5.2v13.6c0 .8.9 1.3 1.6.8l9.6-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.4 8 5.2z'
                : 'M7 5h3.2v14H7zM13.8 5H17v14h-3.2z'
            }
            fill="currentColor"
          />
        </svg>
      </button>
      <div className="fit">
        <div className="mid">
          <h1>
            Read less.
            <br /> Miss nothing.
          </h1>
          <p className="lead">
            Norm is a daily news app. You get one short edition each morning, and when you finish it, you’re done.
          </p>
          <SignupForm id="email" list={list} />
        </div>
        <WideDeck />
      </div>
      <NarrowDeck />
    </section>
  )
}

/* --------------------------------------------------------------- the stories */

const Sources = ({ of }) => (
  <ul className="so7">
    {of.map((n) => (
      <li key={n}>{n}</li>
    ))}
  </ul>
)

function SaveButton({ saved, onClick }) {
  return (
    <button
      type="button"
      className={saved ? 'sv7 on' : 'sv7'}
      aria-label={saved ? 'Remove from saved' : 'Save story'}
      aria-pressed={saved}
      onClick={onClick}
    >
      <Bookmark filled={saved} />
    </button>
  )
}

function Stories({ sourcesAsked }) {
  const [saved, toggleSaved] = useOpen()
  const [open, toggle, setOpen] = useOpen()
  const [picked, pick, swap] = useSwap(0)
  const scroller = useRef(null)
  const s = STORIES[picked]

  const show = (i) => {
    pick(i)
    setOpen((o) => ({ ...o, background: false, sources: false }))
    if (scroller.current) scroller.current.scrollTop = 0
  }

  /* "See the sources" in Explore opens them here. */
  useEffect(() => {
    if (!sourcesAsked) return
    pick(0)
    setOpen((o) => ({ ...o, sources: true, 0: true, '0-sources': true }))
    const t = setTimeout(() => {
      if (isNarrow()) {
        document.getElementById('story-0-sources')?.scrollIntoView({ block: 'center', behavior: smooth() })
      } else {
        goTo('stories')
        scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: smooth() })
      }
    }, 360)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourcesAsked])

  return (
    <section id="stories" tabIndex={-1}>
      <h2>Know what happened, and why it matters.</h2>

      <div className="h2c only-wide">
        <ul className="lst">
          {STORIES.map((x, i) => (
            <li key={x.title}>
              <button
                type="button"
                className={i === picked ? 'rw on' : 'rw'}
                aria-pressed={i === picked}
                onClick={() => show(i)}
              >
                <Topic name={x.topic} />
                <span className="r1">{x.title}</span>
                <span className="r2t">{x.meta}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="card rdr">
          <SaveButton saved={!!saved[picked]} onClick={() => toggleSaved(picked)} />
          <div className="scr7" ref={scroller} tabIndex={0} role="region" aria-label="The story">
            <div className={swap}>
              <Topic name={s.topic} />
              <h3 className="t36">{s.title}</h3>
              <p className="r2t">{s.meta}, Nov 14</p>
              <h4>What happened</h4>
              <p className="srf">{s.happened}</p>
              <h4>Why it matters</h4>
              <p className="srf">{s.matters}</p>
              <Fold id="background" label="Background" open={!!open.background} onToggle={() => toggle('background')}>
                <p className="srf">{s.background}</p>
              </Fold>
              <Fold id="sources" label="Sources" open={!!open.sources} onToggle={() => toggle('sources')}>
                <Sources of={s.sources} />
              </Fold>
            </div>
          </div>
        </div>
      </div>

      <div className="st10 only-narrow">
        {STORIES.map((x, i) => (
          <Fold
            key={x.title}
            id={`story-${i}`}
            className="it10"
            bare
            label={
              <span className="tx">
                <Topic name={x.topic} />
                <span className="r1">{x.title}</span>
                <span className="r2t">{x.meta}</span>
              </span>
            }
            open={!!open[i]}
            onToggle={() => toggle(i)}
          >
            <div className="in10">
              <SaveButton saved={!!saved[i]} onClick={() => toggleSaved(i)} />
              <h3>What happened</h3>
              <p className="srf">{x.happened}</p>
              <h3>Why it matters</h3>
              <p className="srf">{x.matters}</p>
              <Fold
                id={`story-${i}-background`}
                label="Background"
                open={!!open[`${i}-background`]}
                onToggle={() => toggle(`${i}-background`)}
              >
                <p className="srf">{x.background}</p>
              </Fold>
              <Fold
                id={`story-${i}-sources`}
                label="Sources"
                open={!!open[`${i}-sources`]}
                onToggle={() => toggle(`${i}-sources`)}
              >
                <Sources of={x.sources} />
              </Fold>
            </div>
          </Fold>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- the edition */

function Edition() {
  return (
    <section className="ed7" id="edition" tabIndex={-1}>
      <h2>A morning edition with a last page.</h2>
      <p className="body">You choose the topics and how many stories.</p>
      <div className="q4">
        <div>
          <h3 className="t24">Headline</h3>
          <div className="hc7">
            <p className="t24">{HEADLINE}</p>
            <p className="r2t">{STORIES[0].meta}</p>
          </div>
        </div>
        <div>
          <h3 className="t24">At a glance</h3>
          {GLANCE.map((s) => (
            <Row key={s.title} s={s} />
          ))}
        </div>
        <div>
          <h3 className="t24">Your stories</h3>
          {YOUR_STORIES.map((s) => (
            <Row key={s.title} s={s} />
          ))}
        </div>
        <div>
          <h3 className="t24">The end</h3>
          <div className="en7">
            <span className="dot">
              <Tick size={20} />
            </span>
            <p className="t24">You’re caught up</p>
            <p className="r2t">Next edition tomorrow at 6:00 am</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- explore */

const EXPLORE = ['Major news', 'The week at a glance', 'Heating up', 'Everyone’s covering']

/* On a narrow window the four cards are one row to swipe. The browser does the
   swiping; this adds the dots, and dragging for a mouse. */
function useCarousel() {
  const ref = useRef(null)
  const [at, setAt] = useState(0)

  useEffect(() => {
    const row = ref.current
    const cards = [...row.children]
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft
    const swipes = () => row.scrollWidth > row.clientWidth + 8
    const read = () => {
      const end = row.scrollLeft >= row.scrollWidth - row.clientWidth - 8
      setAt(!swipes() ? 0 : end ? cards.length - 1 : Math.round(row.scrollLeft / step()))
    }
    let grab = null
    let moved = false
    let settle = 0
    const down = (e) => {
      moved = false
      if (e.pointerType === 'mouse' && !e.button && swipes()) grab = { x: e.clientX, left: row.scrollLeft }
    }
    const move = (e) => {
      if (!grab) return
      const d = e.clientX - grab.x
      if (!moved && Math.abs(d) < 6) return
      moved = true
      row.classList.add('dg')
      row.scrollLeft = grab.left - d
    }
    const up = () => {
      if (!grab) return
      const from = grab.left
      grab = null
      if (!moved) return
      const d = row.scrollLeft - from
      const i = Math.round(from / step()) + (Math.abs(d) > 40 ? Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / step())) : 0)
      row.scrollTo({ left: Math.max(0, Math.min(cards.length - 1, i)) * step(), behavior: smooth() })
      clearTimeout(settle)
      settle = setTimeout(() => row.classList.remove('dg'), 420)
    }
    /* Letting go of a drag over a card is not a click on it. */
    const click = (e) => {
      if (!moved) return
      e.preventDefault()
      e.stopPropagation()
      moved = false
    }
    row.addEventListener('scroll', read, { passive: true })
    row.addEventListener('pointerdown', down)
    row.addEventListener('click', click, true)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      clearTimeout(settle)
      row.removeEventListener('scroll', read)
      row.removeEventListener('pointerdown', down)
      row.removeEventListener('click', click, true)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [])

  const show = (i) => {
    const { children } = ref.current
    ref.current.scrollTo({ left: children[i].offsetLeft - children[0].offsetLeft, behavior: smooth() })
  }
  return [ref, at, show]
}

function Explore({ onSources }) {
  const [top, setTop] = useState([0, -1]) // the story on the pile, and the one just dealt
  const [bubble, setBubble] = useState(-1)
  const [row, at, show] = useCarousel()

  return (
    <section className="pan" id="explore" tabIndex={-1}>
      <h2>Still curious? There’s more to explore.</h2>
      <div className="q4 x7" ref={row}>
        <button
          type="button"
          className="card"
          onClick={() => setTop(([i]) => [(i + 1) % MAJOR.length, i])}
          aria-label={`Major news: ${MAJOR[top[0]].title}. Show the next story`}
        >
          <span className="ct7">Major news</span>
          <span className="pile">
            <i />
            <i />
            {MAJOR.map((s, i) => (
              <span key={s.title} className={i === top[0] ? 'mj' : i === top[1] ? 'mj gone' : 'mj wait'}>
                <span className="t24">{s.title}</span>
                <span className="r2t">{s.meta}</span>
              </span>
            ))}
          </span>
          <span className="go7">
            Next story <Right />
          </span>
        </button>

        <div className="card ink">
          <span className="ct7">The week at a glance</span>
          <div className="mapw">
            <div className="map">
              {WEEK.map((b, i) => (
                <button
                  key={b.title}
                  type="button"
                  className={`bub b${i}${i === bubble ? ' on' : ''}`}
                  onClick={() => setBubble(i)}
                  aria-label={`${b.topic}, score ${b.score}: ${b.title}`}
                >
                  {b.score}
                </button>
              ))}
            </div>
          </div>
          <p className="r1 bt7" role="status">
            {bubble < 0 ? 'Bigger circles are bigger stories. Tap one.' : WEEK[bubble].title}
          </p>
        </div>

        <button type="button" className="card" onClick={() => goTo('ask')}>
          <span className="ct7">Heating up</span>
          <span className="dc">
            {[0, 0, 0, 0, 0, 1, 3].map((n, i) => (
              <i key={i} className={n ? undefined : 'z'} style={{ height: n * 44 || 3 }} />
            ))}
          </span>
          <span className="dx">
            <span>Nov 9</span>
            <span>Nov 15</span>
          </span>
          <span className="t24 pb7">US flight ground stop</span>
          <span className="go7">
            Follow the story <Right />
          </span>
        </button>

        <button type="button" className="card" onClick={onSources}>
          <span className="ct7">Everyone’s covering</span>
          <span className="n7">
            <b className="t36">{STORIES[0].sources.length}</b>
            <span className="r2t">outlets</span>
          </span>
          <span className="t24">{HEADLINE}</span>
          <span className="go7">
            See the sources <Right />
          </span>
        </button>
      </div>
      <div className="dt10 only-narrow">
        {EXPLORE.map((name, i) => (
          <button
            key={name}
            type="button"
            className={i === at ? 'on' : undefined}
            aria-label={`Show ${name}`}
            aria-current={i === at}
            onClick={() => show(i)}
          >
            <i />
          </button>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ ask norm */

function RunningStory() {
  const [following, setFollowing] = useState(true)
  const [day, setDay, swap] = useSwap(RUNNING_DAYS.length - 1)
  const d = RUNNING_DAYS[day]
  return (
    <div className="card dk">
      <div className="rst">
        <h3 className="t24">US flight ground stop</h3>
        <button
          type="button"
          className={following ? 'fol on' : 'fol'}
          aria-pressed={following}
          aria-label="Follow this story"
          onClick={() => setFollowing(!following)}
        >
          <span className="fa">Follow</span>
          <span className="fb">
            <Tick size={15} />
            Following
          </span>
        </button>
      </div>
      <div className="days">
        {RUNNING_DAYS.map((x, i) => (
          <button
            key={x.day}
            type="button"
            className={i === day ? 'on' : i < day ? 'past' : 'no'}
            aria-pressed={i === day}
            onClick={() => setDay(i)}
          >
            {x.day}
            <i />
          </button>
        ))}
      </div>
      <div className={swap}>
        <p className="t24 cu7">{d.summary}</p>
        <p className="nl">{d.count}</p>
        <p className="r1">{d.title}</p>
        <p className="r2t">{d.meta}</p>
      </div>
    </div>
  )
}

/* Searching, found, reading, read, answered: the app's own steps. */
const STEPS = [[2, 850], [3, 1050], [4, 1900], [5, 2350]]

function Chat() {
  const card = useRef(null)
  const timers = useRef([])
  const [asked, setAsked] = useState(0)
  const [step, setStep] = useState(5)
  const [fresh, setFresh] = useState(false) // answers arrive word by word once one has been asked for
  const a = ASKS[asked]

  const ask = useCallback((i) => {
    timers.current.forEach(clearTimeout)
    setAsked(i)
    if (reducedMotion()) return setStep(5)
    setFresh(true)
    setStep(1)
    timers.current = STEPS.map(([n, ms]) => setTimeout(() => setStep(n), ms))
  }, [])

  /* The first question asks itself when the card is reached. */
  useEffect(() => {
    if (reducedMotion()) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        if (!timers.current.length) ask(0)
      },
      { threshold: 0.4 },
    )
    io.observe(card.current)
    return () => {
      io.disconnect()
      timers.current.forEach(clearTimeout)
    }
  }, [ask])

  const words = a.a.split(' ')
  return (
    <div className="card dk chat" ref={card}>
      <h3 className="t24">Ask Norm</h3>
      <div className="cb7">
        <p className="uq">{a.q}</p>
        {step < 5 ? (
          <div className="sts">
            <p className={step < 2 ? 'run' : 'dn'}>
              <i className="spn" />
              <Tick size={18} />
              <span>
                {step < 2 ? 'Searching' : 'Searched'} for “{a.find}”<small>{step < 2 ? '' : '6 stories found'}</small>
              </span>
            </p>
            {step >= 3 && (
              <p className={step < 4 ? 'run' : 'dn'}>
                <i className="spn" />
                <Tick size={18} />
                <span>
                  {step < 4 ? 'Reading' : 'Read'} US flight ground stop
                  <small>{step < 4 ? '' : 'Running story, 6 stories'}</small>
                </span>
              </p>
            )}
          </div>
        ) : (
          <Fragment key={asked}>
            <p className="fold">
              <Tick size={13} />
              Looked through 6 stories
            </p>
            <p className="ans">
              {words.map((w, i) => (
                <span key={i} className={fresh ? 'wd' : undefined} style={fresh ? { animationDelay: `${i * 45}ms` } : undefined}>
                  {w}{' '}
                </span>
              ))}
            </p>
            <div className="cts">
              {a.cites.map((c, i) => (
                <div
                  key={c.title}
                  className="ct"
                  style={fresh ? { animationDelay: `${words.length * 45 + 120 + i * 40}ms`, animationDuration: '300ms' } : { animation: 'none' }}
                >
                  <small>{c.kind}</small>
                  <b>{c.title}</b>
                </div>
              ))}
            </div>
          </Fragment>
        )}
      </div>
      <div className="qs">
        {ASKS.map((x, i) => (
          <button key={x.q} type="button" className={i === asked ? 'on' : 'no'} aria-pressed={i === asked} onClick={() => ask(i)}>
            {x.q}
          </button>
        ))}
      </div>
    </div>
  )
}

function AskNorm() {
  return (
    <section className="kn" id="ask" tabIndex={-1}>
      <h2>Pick up any story where it left off.</h2>
      <div className="h2c">
        <RunningStory />
        <Chat />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ the newsletter */

/* The newsletter site's address for a day is its date. */
const ReadEdition = ({ e }) => (
  <a className="btn sec" href={`${THE_BRIEF}${e.date.replaceAll('-', '/')}/`} target="_blank" rel="noopener">
    Read this edition
  </a>
)

function Newsletter() {
  const [picked, pick, swap] = useSwap(5)
  const [open, toggle] = useOpen()
  const e = EDITIONS[picked]
  return (
    <section id="newsletter" tabIndex={-1}>
      <h2>It started with one reader.</h2>
      <div className="h2c or7">
        <p>
          In July, Aryan Zodge started making one short edition a day about the four topics he cared about, so he could
          put his phone down. Then a friend started reading it too.
        </p>
        <p>
          But everyone got the same four topics, and nobody could ask it a question. So it became an app.{' '}
          <a href="/blog/put-my-phone-down">Read why he built it</a>
        </p>
      </div>
      <h3 className="t36 rb7">Read it free before you join.</h3>

      <div className="h2c only-wide">
        <ul className="lst">
          {EDITIONS.map((x, i) => (
            <li key={x.date}>
              <button
                type="button"
                className={i === picked ? 'rw dtd on' : 'rw dtd'}
                aria-pressed={i === picked}
                onClick={() => pick(i)}
              >
                <span className="r2t">{x.label}</span>
                <span className="r1">{x.headline}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="card ed7c">
          <div className={swap}>
            <h3 className="t36">{e.label}</h3>
            {e.stories.map((s) => (
              <Row key={s.title} s={s} />
            ))}
          </div>
          <ReadEdition e={e} />
        </div>
      </div>

      <div className="st10 se10 only-narrow">
        {EDITIONS.map((x) => (
          <Fold
            key={x.date}
            id={`edition-${x.date}`}
            className="it10"
            bare
            label={
              <span className="tx">
                <span className="r2t">{x.label}</span>
                <span className="r1">{x.headline}</span>
              </span>
            }
            open={!!open[x.date]}
            onToggle={() => toggle(x.date)}
          >
            <div className="in10 ie10">
              {x.stories.map((s) => (
                <Row key={s.title} s={s} />
              ))}
              <ReadEdition e={x} />
            </div>
          </Fold>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ the foot */

function Questions() {
  const [open, toggle] = useOpen()
  return (
    <section className="h2c qa7" id="questions" tabIndex={-1}>
      <h2>Questions</h2>
      <div>
        {QUESTIONS.map(({ q, a }, i) => (
          <Fold key={q} id={`question-${i}`} label={q} open={!!open[i]} onToggle={() => toggle(i)}>
            <p>{a}</p>
          </Fold>
        ))}
      </div>
    </section>
  )
}

function Join({ list }) {
  return (
    <section className="dn7" id="join" tabIndex={-1}>
      <h2>You’re caught up</h2>
      <p className="body">This page has an end. So does your news.</p>
      <SignupForm id="email-again" list={list} />
      <footer>
        <p className="ft7">
          <a href="/blog">Blog</a>
          <a href="/faq">All questions</a>
          <a href={THE_BRIEF} target="_blank" rel="noopener">
            The daily newsletter
          </a>
          <a href="mailto:norm@norm.news">norm@norm.news</a>
        </p>
        <p className="fp7">
          Built by Aryan Zodge. Your email is only used to tell you about Norm, and it’s never sold or shared. Reply
          OFF to any message and you’re removed.
        </p>
      </footer>
    </section>
  )
}

export default function Home() {
  const list = useWaitlist()
  const [sourcesAsked, setSourcesAsked] = useState(0)
  return (
    <div className="home">
      <Bar />
      <main>
        <Hero list={list} />
        <Stories sourcesAsked={sourcesAsked} />
        <Edition />
        <Explore onSources={() => setSourcesAsked((n) => n + 1)} />
        <AskNorm />
        <Newsletter />
        <Questions />
        <Join list={list} />
      </main>
    </div>
  )
}
