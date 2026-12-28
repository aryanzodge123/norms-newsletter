import { useEffect, useRef, useState } from 'react'
import { THE_BRIEF } from './faq-content.js'

/* What /faq, /blog and the posts share: the bar, the footer and the reveal.
 * The front page uses none of it. */

const REDUCED =
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

function useReveal(delay = 0) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (REDUCED) return el.classList.add('seen')
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => el.classList.add('seen'), delay)
          io.unobserve(el)
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [delay])
  return ref
}

export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useReveal(delay)
  return (
    <Tag ref={ref} className={`reveal ${className}`}>
      {children}
    </Tag>
  )
}

/* ----------------------------------------------------------------- header */

/* The mark beside the wordmark is the favicon's drawing: the same three steam
   curls, handle and body as public/favicon.svg, with currentColor in place of
   the hard-coded ink. DESIGN.md section 10 wants one mug across both front
   ends, and the favicon is where that mug lives.

   Nothing here animates. The steam is drawn, not breathing.

   The viewBox is cropped to the artwork rather than kept at the favicon's
   0 0 128 128 square: 27 to 103 across, from the body's left edge to the far
   side of the handle's 8px stroke, and 0 to 100 down, from the top of the
   tallest curl to the bottom of the body. That makes the box the mark itself,
   so a height in em sizes the mark, and the box's bottom edge is the bottom
   of the cup, which is what the baseline alignment in the CSS hangs on. */
function MugMark() {
  return (
    <svg viewBox="27 0 76 100" aria-hidden="true" className="wordmark-mug">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <path d="M41,50 Q33,38 41,30 Q49,22 41,14" />
        <path d="M58,50 Q50,36 58,26 Q66,14 58,4" />
        <path d="M75,50 Q67,38 75,30 Q83,22 75,14" />
      </g>
      <path
        d="M84,68 C102,68 102,90 84,90"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect x="28" y="58" width="56" height="42" rx="6" ry="6" fill="currentColor" />
    </svg>
  )
}

/* The nav, written once. The bar and the phone sheet render the same three,
   so a fourth destination is one line rather than two. */
const NAV = [
  { label: 'FAQ', href: '/faq' },
  /* The published brief this app grew out of, on GitHub Pages. THE_BRIEF is
     the same constant the footer and the FAQ answer use: the origin is named
     in one place, and a second copy here would be the thing that goes stale. */
  { label: 'OG Newsletter', href: THE_BRIEF, external: true },
  { label: 'Blog', href: '/blog' },
]

function NavLinks({ className, linkClassName, onNavigate }) {
  return NAV.map(({ label, href, external }) => (
    <a
      key={label}
      href={href}
      className={linkClassName}
      onClick={onNavigate}
      {...(external ? { target: '_blank', rel: 'noopener' } : null)}
    >
      {label}
    </a>
  ))
}

/* The form is on the front page and nowhere else, so this leaves the page. */
function JoinLink({ className, onClick }) {
  return (
    <a href="/#join" className={className} onClick={onClick}>
      Join the beta
    </a>
  )
}

function NavBars() {
  return (
    <svg
      width="24"
      height="16"
      viewBox="0 0 24 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M1 1.5h22" />
      <path d="M1 8h22" />
      <path d="M1 14.5h13" />
    </svg>
  )
}

function NavClose() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M2 2 20 20M20 2 2 20" />
    </svg>
  )
}

/* The bar on /faq, /blog and the posts. The front page has its own (home/Home.jsx).
 *
 * Sticky rather than fixed, so it keeps its place in the flow and no page
 * needs a spacer under it. Nothing here carries .impress: animating the one
 * element that is always on screen made it read as content rather than as
 * furniture.
 */
export function Header() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const panelRef = useRef(null)
  /* False when the sheet is closing because the reader is going somewhere.
     Pulling focus back to a hamburger they just navigated away from would
     undo the move. */
  const restoreFocus = useRef(true)

  const closeForNav = () => {
    restoreFocus.current = false
    setOpen(false)
  }

  /* Escape closes, focus lands in the panel and comes back to the toggle, and
     Tab cannot leave. The same shape as the TopicStudio overlay, plus the two
     things that only a viewport-sized panel needs: the page behind it has to
     stop scrolling, and widening past the breakpoint has to dismiss it, or a
     rotated phone is left with a full-screen sheet over a working nav. */
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    panel?.querySelector('[data-nav-close]')?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      if (e.key !== 'Tab' || !panel) return
      const stops = panel.querySelectorAll('a[href], button')
      if (!stops.length) return
      const first = stops[0]
      const last = stops[stops.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    const wide = matchMedia('(min-width: 768px)')
    const onWide = (e) => {
      if (e.matches) setOpen(false)
    }

    addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
      document.body.style.overflow = previousOverflow
      if (restoreFocus.current) toggleRef.current?.focus()
      restoreFocus.current = true
    }
  }, [open])

  /* The mug sits inside the link rather than beside it, so the glyph carries
     whatever the word carries: one target, one hover, one entrance, and a
     click on the mug goes home like a click on the letters. The svg is
     aria-hidden, so the accessible name is still "Norm" rather than the mark
     read out twice. */
  const wordmark = (
    <a href="/" className="site-wordmark display">
      <MugMark />
      <span className="site-wordmark-word">Norm</span>
    </a>
  )

  return (
    <header className="site-header pad-x">
      {/* 1600px rather than the 1140px the sections below hold. The bar is the
          full width of the window on any ordinary screen, so the wordmark sits
          out at the left margin and the nav at the right one instead of both
          pulling into a column with a quarter of the screen empty either side.
          The cap is there for a very wide monitor, where an unbounded bar puts
          the two ends too far apart to read as one object. The margin the two
          ends stop at is .site-header's own, wider than the page gutter, and
          the rule over it says why. */}
      <div className="site-header-row mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        {wordmark}

        <nav className="site-nav" aria-label="Primary">
          <NavLinks linkClassName="nav-link" />
          <JoinLink className="btn-oxide nav-cta" />
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
        >
          <span className="sr-only">Open menu</span>
          <NavBars />
        </button>
      </div>

      {open && (
        <div
          id="site-menu"
          ref={panelRef}
          className="nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          {/* The one rule in the header, and it belongs to the sheet rather
              than to the bar: it separates the panel's own top row from the
              list under it. The bar itself carries none. */}
          <div className="nav-sheet-top pad-x">
            <div className="mx-auto flex w-full max-w-[1140px] items-center justify-between">
              {wordmark}
              <button data-nav-close type="button" className="nav-toggle" onClick={() => setOpen(false)}>
                <span className="sr-only">Close menu</span>
                <NavClose />
              </button>
            </div>
          </div>

          <div className="nav-sheet-body pad-x">
            <div className="mx-auto w-full max-w-[1140px]">
              <NavLinks linkClassName="nav-sheet-link display" onNavigate={closeForNav} />
              <JoinLink className="btn-oxide nav-sheet-cta" onClick={closeForNav} />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

/* The page collects email addresses, so the footer has to say who is collecting
   them and what happens to them. Every claim below is one the page or the
   confirmation mail already makes elsewhere: the use limitation restates the
   form's own note, and removal by reply is what functions/api/subscribe.js
   sends in its footer and its List-Unsubscribe header.

   What is deliberately absent is a retention period. PROPOSED-SPEC.md question
   2 records that there is not one yet, and a footer is not the place to invent
   policy. That is the line this footer still owes. */
export function Footer() {
  return (
    <footer className="pad-x pb-16">
      <div className="mx-auto max-w-[1140px]">
        <hr className="rule-double" />

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-6">
          <p className="display text-[22px]">Norm&rsquo;s Newsletter</p>
          <p className="eyebrow">
            Built by Aryan Zodge &middot;{' '}
            <a href="mailto:norm@norm.news" className="footer-link">
              norm@norm.news
            </a>
          </p>
        </div>

        {/* Set in .eyebrow, the same weight as the credit line above, so this
            reads as one more caption rather than a navigation block. The brief
            is the same project rather than a third party and nothing else on
            the page opens a tab, so it is a plain link. */}
        <p className="eyebrow mt-4">
          <a href="/faq" className="footer-link">
            FAQ
          </a>{' '}
          &middot;{' '}
          {/* New tab, like the header's OG Newsletter. This leaves the site,
              and a reader who follows it should still have the page they were
              on when they come back. */}
          <a href={THE_BRIEF} className="footer-link" target="_blank" rel="noopener">
            The Original Daily Brief
          </a>
        </p>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
          <p className="max-w-[62ch] text-[13px] leading-[1.65] text-[var(--muted)]">
            Your email address is used only to tell you how Norm&rsquo;s Newsletter is coming along
            and when it opens. It is never sold, shared, or used to advertise anything. Reply to any
            message with the word <span className="font-medium text-[var(--ink-soft)]">OFF</span> and
            you are removed.
          </p>
          {/* No shrink-0 here. The line is 45 characters of letter-spaced mono,
              which is wider than a phone gutter allows, and holding it rigid is
              the one thing on the page that made the body scroll sideways. */}
          <p className="eyebrow">&copy; 2026 &middot; Est. 2026 &middot; set nightly at 6:00 am ET</p>
        </div>
      </div>
    </footer>
  )
}
