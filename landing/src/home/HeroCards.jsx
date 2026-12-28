import { memo } from 'react'
import { Bookmark, Mug, ThinkingMug, Tick } from './icons.jsx'
import { CARDS, TOPIC_COLOR, WEEK } from './content.js'

/* The cards around the title.
 *
 * Every card is drawn in its finished state. cards-motion.js owns everything
 * that moves: which card is on, where, and the one thing each does while it is
 * there (`data-act` names it). React renders these once and never again, which
 * is what makes it safe for that file to write to the DOM directly, and why
 * both decks are memoised with no props.
 *
 * They illustrate the page rather than carry it, so the deck is hidden from
 * assistive technology and nothing in it takes a tab stop. The same features
 * are described, and usable, in the sections below.
 */

const { stories } = CARDS

const Ready = () => (
  <div className="rd9" data-act="ready" data-p="2">
    <div className="pc ink x1">
      <p className="ck">
        <span className="a">5:59</span>
        <span className="b">6:00</span>
      </p>
      <div className="psh1">
        <span className="ic">
          <Mug size={20} />
        </span>
        <p>
          <b>Norm</b>
          <i>now</i>
          <span>Your edition is ready</span>
        </p>
      </div>
    </div>
  </div>
)

const Headline = () => (
  <div className="pc ink">
    <p className="t24">{CARDS.headline.title}</p>
    <p className="sm8">{CARDS.headline.text}</p>
    <p className="r2t">{CARDS.headline.meta}</p>
  </div>
)

const Major = () => (
  <div className="pc mj8" data-act="major">
    <p className="r1">Major news</p>
    <div className="pl8">
      {CARDS.major.map((s, i) => (
        <div key={s.title} className={`q${i}`}>
          <p className="t24">{s.title}</p>
          <p className="r2t">{s.meta}</p>
        </div>
      ))}
    </div>
  </div>
)

const Running = ({ story }) => {
  const last = story.days.length - 1
  return (
    <div className="pc rn8" data-act="running">
      <p className="t24">{story.title}</p>
      <p className="r2t">{story.meta}</p>
      <div className="tl8">
        <b />
        {story.days.map((d, i) => (
          <span key={d.day} className={i === last ? 'on now' : 'on'}>
            <i />
            {d.day}
          </span>
        ))}
      </div>
      <div className="tx8">
        {story.days.map((d, i) => (
          <p key={d.day} className={i === last ? 'r1 now' : 'r1'}>
            {d.title}
          </p>
        ))}
      </div>
    </div>
  )
}

const HeatingUp = () => (
  <div className="pc" data-act="css">
    <p className="r1">Heating up</p>
    <span className="dc">
      {[0, 0, 0, 0, 0, 1, 1].map((n, i) => (
        <i key={i} className={n ? undefined : 'z'} style={{ height: n ? 62 : 3 }} />
      ))}
    </span>
    <p className="t24">The World Series</p>
  </div>
)

const Story = ({ s, long = false }) => (
  <div className="pc st8">
    <button type="button" className="bk8" tabIndex={-1} aria-label="Save story" aria-pressed="false">
      <Bookmark />
    </button>
    <p className="tp" style={{ color: TOPIC_COLOR[s.topic] }}>
      {s.topic}
    </p>
    <p className={long ? 't24' : 'r1'}>{s.title}</p>
    {long && <p className="sm8">{s.text}</p>}
    <p className="r2t">{s.meta}</p>
  </div>
)

const Week = () => (
  <div className="pc ink wm" data-act="css">
    <p className="r1">The week at a glance</p>
    <div className="map">
      {WEEK.map((b, i) => (
        <span key={i} className={`bub b${i}`}>
          {b.score}
        </span>
      ))}
    </div>
  </div>
)

const Covering = () => (
  <div className="pc cv8" data-act="covering">
    <p className="r1">Everyone’s covering</p>
    <p className="ct8">
      <b>{CARDS.covering.outlets.length}</b> <span>outlets</span>
    </p>
    <p className="t24">{CARDS.covering.title}</p>
    <ul>
      {CARDS.covering.outlets.map((o) => (
        <li key={o}>{o}</li>
      ))}
    </ul>
  </div>
)

const Follow = () => (
  <div className="pc fl8" data-act="follow">
    <p className="t24">Formula 1 title race</p>
    <p className="r2t">3 stories in 9 days</p>
    <p className="sm8">Kimi Antonelli won the title at 20, the youngest champion ever.</p>
    <button type="button" className="fb8 on" tabIndex={-1} aria-pressed="true">
      <span>Follow</span>
      <span>
        <Tick size={15} />
        Following
      </span>
    </button>
  </div>
)

const Ask = ({ a }) => (
  <div className="pc ak8" data-act="ask" data-p="3">
    <p className="uq">
      <span>{a.q}</span>
    </p>
    <div className="th8">
      <ThinkingMug />
      <p>
        <span className="a">Searching for “{a.find}”</span>
        <span className="b">
          <Tick size={15} />
          {a.found} found
        </span>
      </p>
    </div>
    <div className="an8">
      <p className="r2t fo8">
        <Tick size={13} />
        Looked through {a.found}
      </p>
      <p className="aw8">
        {a.a.split(' ').map((w, i) => (
          <span key={i}>{w} </span>
        ))}
      </p>
      <div className="ci8">
        <small>{a.citeKind}</small>
        <b>{a.citeTitle}</b>
      </div>
    </div>
    <div className="cm8">
      <span className="pl">Ask Norm</span>
      <span className="ty" data-q={a.q} />
      <i>
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M12 19V5M6 11l6-6 6 6"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </i>
    </div>
  </div>
)

const CaughtUp = () => (
  <div className="pc cu8" data-act="css">
    <span className="dot">
      <Tick size={20} />
    </span>
    <div>
      <p className="t24">You’re caught up</p>
      <p className="r2t">Next edition tomorrow at 6:00 am</p>
    </div>
  </div>
)

/* The wide deck, in the order the cards are first dealt. `g` is a group:
   cards about the same kind of thing, capped so the page never shows three
   sports cards at once. */
const WIDE = [
  { w: 312, el: <Ready /> },
  { w: 330, g: 'rocket', el: <Ask a={CARDS.asks[0]} /> },
  { w: 294, el: <Week /> },
  { w: 262, g: 'sport', el: <HeatingUp /> },
  { w: 312, el: <Story s={stories.dams} /> },
  { w: 312, el: <Story s={stories.phob} /> },
  { w: 304, el: <Headline /> },
  { w: 316, el: <Major /> },
  { w: 320, g: 'sport', el: <Running story={CARDS.usOpen} /> },
  { w: 306, el: <Story s={stories.trex} long /> },
  { w: 318, g: 'sport', el: <Covering /> },
  { w: 300, el: <Story s={stories.sand} /> },
  { w: 306, g: 'sport', el: <Follow /> },
  { w: 300, el: <Story s={stories.math} /> },
  { w: 312, g: 'rocket', el: <Running story={CARDS.starship} /> },
  { w: 330, el: <Ask a={CARDS.asks[1]} /> },
  { w: 322, el: <CaughtUp /> },
]

/* The narrow deck: one group of cards at a time, and how long it stays in ms.
   Each is long enough for its own animation to finish and be read. */
const NARROW = [
  [5200, <><Ready /><Story s={stories.dams} /></>],
  [10000, <Ask a={CARDS.asks[0]} />],
  [4800, <><Headline /><Story s={stories.sand} /></>],
  [4500, <Week />],
  [6800, <Running story={CARDS.usOpen} />],
  [4700, <Covering />],
  [7600, <Major />],
  [4900, <><Follow /><Story s={stories.phob} /></>],
  [9500, <Ask a={CARDS.asks[1]} />],
  [4600, <><HeatingUp /><CaughtUp /></>],
]

export const WideDeck = memo(function WideDeck() {
  return (
    <div className="dg8 wide" aria-hidden="true" data-nosnippet="">
      {WIDE.map(({ w, g, el }, i) => (
        <div key={i} className="pw" data-g={g} style={{ width: w }}>
          <div className="pi">{el}</div>
        </div>
      ))}
    </div>
  )
})

export const NarrowDeck = memo(function NarrowDeck() {
  return (
    <div className="dg8 narrow" aria-hidden="true" data-nosnippet="">
      {NARROW.map(([life, el], i) => (
        <div key={i} className="pw" data-life={life}>
          <div className="pi">{el}</div>
        </div>
      ))}
    </div>
  )
})
