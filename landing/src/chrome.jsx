import { useEffect, useState } from 'react'
import { THE_BRIEF } from './faq-content.js'
import { Down, MugMark } from './home/icons.jsx'
import { reducedMotion } from './home/cards-motion.js'
import { useWaitlist } from './home/useWaitlist.js'

/* What every page shares: the bar, the form, the last screen, and a row that
 * drops open. Styled by home/home.css. */

export const smooth = () => (reducedMotion() ? 'auto' : 'smooth')
export const isNarrow = () => matchMedia('(max-width: 899px)').matches

/* ------------------------------------------------------------------ the bar */

/* The front page's sections. Every other page names the other pages. */
const FRONT_NAV = [
  ['stories', 'Stories'],
  ['edition', 'Edition'],
  ['explore', 'Explore'],
  ['ask', 'Ask Norm'],
  ['newsletter', 'Newsletter'],
]

const SITE_NAV = [
  ['/blog', 'Blog'],
  ['/faq', 'Questions'],
  [THE_BRIEF, 'The daily newsletter'],
]

/* The bar takes the colour of the section under it. */
const TINTS = { top: 'l', explore: 'p', ask: 'k', newsletter: 'l', join: 'g' }

export function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + scrollY - (isNarrow() ? 24 : 0)
  scrollTo({ top: id === 'top' ? 0 : top, behavior: smooth() })
  /* Without this the page moves and the keyboard does not. */
  const box = id === 'join' && el.querySelector('input[type=email]')
  ;(box || el).focus({ preventScroll: true })
}

/* The hrefs stay real for a page whose script has not run, and for a
   middle-click. The click is taken so the address stays the bare origin. */
const jump = (id) => (e) => {
  e.preventDefault()
  goTo(id)
}

export function Bar({ front = false }) {
  const [tint, setTint] = useState('l')
  const [formNear, setFormNear] = useState(front)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      let now = 'l'
      for (const [id, t] of Object.entries(TINTS)) {
        if (document.getElementById(id)?.getBoundingClientRect().top <= 40) now = t
      }
      const join = document.getElementById('join')?.getBoundingClientRect().top ?? Infinity
      setTint(now)
      /* A phone shows the document's own colour when it is pulled past the
         end, and behind its toolbar. */
      document.documentElement.classList.toggle('at-end', now === 'g')
      /* No second Join button while a form is already in view. */
      setFormNear((front && scrollY < 430) || join < innerHeight - 120)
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
  }, [front])

  return (
    <header className={`hb h-${tint}`}>
      <a className="logo" href={front ? '#top' : '/'} aria-label="Norm, home" onClick={front ? jump('top') : undefined}>
        <MugMark />
        <span>Norm</span>
      </a>
      <nav aria-label="Main">
        {front
          ? FRONT_NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={jump(id)}>
                {label}
              </a>
            ))
          : SITE_NAV.map(([href, label]) => (
              <a key={href} href={href} {...(href === THE_BRIEF && { target: '_blank', rel: 'noopener' })}>
                {label}
              </a>
            ))}
      </nav>
      <a className={formNear ? 'btn sm hid' : 'btn sm'} href="#join" onClick={jump('join')}>
        Coming soon
      </a>
    </header>
  )
}

/* ----------------------------------------------------------------- the form */

export function SignupForm({ id, list }) {
  if (list.done) {
    return (
      <p className="ok" role="status">
        You’re on the list. We’ll email you when Norm launches.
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
          Coming soon
        </button>
      </form>
      <p className="note" id={`${id}-note`} role="status">
        {list.note}
      </p>
    </>
  )
}

/* ------------------------------------------------------------ the last screen */

/* The last screen of every page, with the form on it. It is at least as tall
   as the window (home.css), so it always meets the bar with nothing between. */
export function Join({ list }) {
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

/* /faq, /blog and the posts. The front page builds its own (home/Home.jsx),
   because its first form shares a state with this last one. */
export function Page({ children }) {
  const list = useWaitlist()
  return (
    <div className="home sub">
      <Bar />
      <main id="top">
        {children}
        <Join list={list} />
      </main>
    </div>
  )
}

/* -------------------------------------------------------------------- a row */

export function useOpen(first = {}) {
  const [open, setOpen] = useState(first)
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }))
  return [open, toggle, setOpen]
}

/* A row that opens under itself. The panel stays in the document while shut,
   so find-in-page and a crawler both see it; home.css hides it from everyone
   else with visibility, which also takes its controls out of the tab order. */
export function Fold({ id, label, open, onToggle, children, className = 'ac', bare = false }) {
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
