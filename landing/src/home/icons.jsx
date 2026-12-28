/* The page's own drawn icons, one stroke style. All decorative: the control
   around each one carries the name. */

const chevron = { stroke: 'currentColor', strokeWidth: 2.3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }

export const Down = () => (
  <svg className="chr" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
    <path d="M4.5 9l7.5 7.5L19.5 9" {...chevron} />
  </svg>
)

export const Right = () => (
  <svg className="chr" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
    <path d="M9 4.5l7.5 7.5L9 19.5" {...chevron} />
  </svg>
)

export const Tick = ({ size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path className="tk" pathLength="1" d="M4.5 12.5l5 5 10-11" {...chevron} strokeWidth={2.6} />
  </svg>
)

export const Bookmark = ({ filled = false }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M6.5 3.5h11v17l-5.5-4.2-5.5 4.2z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'}
    />
  </svg>
)

/* The mug, the same drawing as public/favicon.svg. */
export const Mug = ({ size = 26 }) => (
  <svg viewBox="16 -2 96 106" width={size} height={Math.round((size * 28) / 26)} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
      <path d="M41,50 Q33,38 41,30 Q49,22 41,14" />
      <path d="M58,50 Q50,36 58,26 Q66,14 58,4" />
      <path d="M75,50 Q67,38 75,30 Q83,22 75,14" />
    </g>
    <path d="M84,68 C102,68 102,90 84,90" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    <rect x="28" y="58" width="56" height="42" rx="6" fill="currentColor" />
  </svg>
)

/* The mug beside the wordmark. The same drawing with its box cropped to the
   ink, so the box's bottom edge is the bottom of the cup and the cup stands on
   the line the letters stand on (.logo in home.css aligns by baseline). */
export const MugMark = () => (
  <svg className="mark" viewBox="27 0 76 100" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
      <path d="M41,50 Q33,38 41,30 Q49,22 41,14" />
      <path d="M58,50 Q50,36 58,26 Q66,14 58,4" />
      <path d="M75,50 Q67,38 75,30 Q83,22 75,14" />
    </g>
    <path d="M84,68 C102,68 102,90 84,90" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    <rect x="28" y="58" width="56" height="42" rx="6" fill="currentColor" />
  </svg>
)

/* The mug while Norm is looking something up: the app's thinking steam. */
export const ThinkingMug = () => (
  <svg className="mg8" viewBox="16 -6 96 110" width="24" height="27" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
      <path className="w1" d="M56,52 C44,42 68,34 54,22 C46,14 62,9 57,1" />
      <path className="w2" strokeWidth="5" d="M74,50 C82,42 70,36 76,28" />
      <path className="w3" strokeWidth="5" d="M39,50 C32,43 43,37 38,30" />
    </g>
    <path d="M84,68 C102,68 102,90 84,90" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
    <rect x="28" y="58" width="56" height="42" rx="6" fill="currentColor" />
  </svg>
)
