import { Fold, Page, useOpen } from './chrome.jsx'
import { FAQ_ITEMS } from './faq-content.js'

/* /faq, the page.
 *
 * A second document rather than a second route: SPEC 15.1 (proposed) wants a
 * client that runs no JavaScript to receive the whole page.
 * scripts/prerender.mjs writes this into dist/faq.html.
 *
 * Every answer is in the markup whether its row is open or not. The answers
 * are what a crawler, or a reader with no script, comes here for, so Fold
 * shuts a row with CSS and never by leaving it out.
 */
export default function FaqPage() {
  const [open, toggle] = useOpen()
  return (
    <Page>
      <section className="h2c qa7 faq">
        <div className="ttl">
          <h1>What Norm does, and what it does not.</h1>
          <p className="body">
            Ten questions, answered plainly. If yours is not here, write to{' '}
            <a href="mailto:norm@norm.news">norm@norm.news</a> and it probably should be.
          </p>
        </div>
        <div>
          {FAQ_ITEMS.map((item, i) => (
            <Fold
              key={item.q}
              id={`faq-${i}`}
              label={<h2 className="fq">{item.q}</h2>}
              open={!!open[i]}
              onToggle={() => toggle(i)}
            >
              <p>{answer(item)}</p>
            </Fold>
          ))}
        </div>
      </section>
    </Page>
  )
}

/* An answer is one plain string, so that the structured data and llms.txt can
   carry exactly what a reader sees. Where an item names a link, the string is
   split on that substring and only the middle piece becomes an anchor. */
function answer({ a, link }) {
  const at = link ? a.indexOf(link.text) : -1
  if (at === -1) return a
  return (
    <>
      {a.slice(0, at)}
      <a href={link.href} target="_blank" rel="noopener">
        {link.text}
      </a>
      {a.slice(at + link.text.length)}
    </>
  )
}
