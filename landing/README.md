# landing/

The marketing landing page for the **app**. React and Vite.

## What governs this

**Nothing yet, and that is the point of this note.**

Under CLAUDE.md rule 1, a behavior not covered by SPEC.md or DESIGN.md needs a
proposed spec addition before it is implemented. This page has no such
coverage:

- **DESIGN.md is the site's design system, not the app's.** CLAUDE.md lists
  "the app's visual system" under *Not yet specified*.
- **The stack is not the site's stack.** The site is Astro with zero client
  JavaScript except the two scripts named in DESIGN.md section 7. This is a
  React SPA. It is a second front end in a repo that had one. It is now
  prerendered, so the served HTML holds every word of the page, but the words
  are still painted by React in the browser.
- It **deploys to `norm.news`**, the app's own domain, and still has no spec
  section. This used to read "not wired to any deploy", which was part of why an
  unspecified page was acceptable. That defence is gone; the page is public.
  `astro.config` is still untouched and the Astro site still publishes to GitHub
  Pages, so rule 6 is unaffected. Five files name the domain and no others:
  `index.html`, `faq.html` and `blog.html`, whose Open Graph tags and canonical
  links have to be absolute, `wrangler.toml`, which holds the origin the confirmation email
  loads the mug from, and `scripts/prerender.mjs`, which holds the `SITE_ORIGIN`
  that robots.txt, sitemap.xml, llms.txt and every JSON-LD graph derive from.
  A page's own `.html` names the domain because the format demands it; anything
  generated derives it. No component file contains the origin. `home/Home.jsx`, `home/useWaitlist.js` and `chrome.jsx` carry `norm@norm.news` in the
  footers and in a form error, which is a contact address rather than a URL and does not move
  if the domain does.
- **It now holds personal data**, which nothing else in this project does. The
  waiting list is a real database with real email addresses in it, and that
  reaches decision #36 and section 14.12 rather than only the design.
  `PROPOSED-SPEC.md` in this directory is the addition it owes, and it is the
  one gap here worth closing before the others.

It lives in the repo because it is worth keeping and iterating on, not because
it has been approved. Treat it as a working draft until a spec section covers
it.

## Where the design came from

The front page is "Version 7" from the Norm design canvas, drawn at 1440 and at
402 and built here as one responsive page. It uses the app's own colours, with
Newsreader and IBM Plex Sans. `/faq`, `/blog` and the posts are made of the
same parts and share its stylesheet.

`public/og.png`, the shared-link card, is a supplied image and nothing
generates it. `public/favicon.svg` and `favicon.ico` are byte copies of the
site's: the mug is one glyph across both front ends (DESIGN.md section 10).
`scripts/build-og.mjs` renders only `apple-touch-icon.png`.

## The front page

| File | What it holds |
| --- | --- |
| `src/home/Home.jsx` | every section, in page order |
| `src/home/content.js` | every word that is example news, the questions, and `FEATURES` for `llms.txt` |
| `src/home/HeroCards.jsx` | the cards in the opening, once for a wide window and once for a narrow one |
| `src/home/cards-motion.js` | which card comes on, where, and for how long |
| `src/home/useWaitlist.js` | the form's states, shared by the form at the top and the one at the end |
| `src/home/home.css` | the styles of every page, scoped to `.home`; what only the other pages use is at the end, under `.sub` |

`src/chrome.jsx` is what every page shares: the bar, the form, the last screen
with the form and the footer on it, and a row that drops open.

**The last screen is at least as tall as the window.** Shorter, and it stops
below the bar at the end of the page with a pale strip showing between them.

**Two breakpoints.** Below 1180px the opening stops being a scaled 1440-wide
stage and becomes a column. Below 900px the rest takes the phone layout: the
stories and past editions drop open in place, and Explore is a row to swipe.
Both shapes of a section that changes are in the markup and CSS shows one, so
the prerendered page is right before any script runs.

**The cards never overlap each other or the title.** Placement measures each
card when it comes on and only uses a spot that is free, so a longer headline
in `HeroCards.jsx` is safe. The pause button stops them, and with reduced
motion on they are laid out once and stay still.

**The news on it is example news.** The headlines, scores and outlet counts
were published in editions in `site/content/editions`, and the past editions
link to the real ones. The names of the running stories are the page's own.
None of it updates by itself.

## The waiting list

The waiting list form is the only thing on the page that is not a page. It posts
to `functions/api/subscribe.js`, a Cloudflare Pages Function, which writes the
address to a D1 table (`schema.sql`) and sends one confirmation through Resend.

Three things about it are deliberate and are each one edit away from being
undone:

1. **The row is written before the mail is sent, and a failed send still
   returns success.** The signup is what cannot be lost; the confirmation can be
   sent again. A null `emailed_at` is how a failed one stays visible.
2. **A duplicate address sends nothing.** `email` is the primary key and the
   insert is `ON CONFLICT DO NOTHING`, so one address receives at most one
   message from the endpoint ever. That is what stops a public form that sends
   email being a way to mail a stranger repeatedly.
3. **The address is never logged.** Failures record the Resend status and not
   the recipient, because Cloudflare's logs are not one of the places a deletion
   request can reach.

Reading it:

```
npm run waitlist              # CSV to stdout, count to stderr
npm run waitlist > list.csv
npm run waitlist -- --local   # the copy `npm run dev:api` writes to
```

There is no HTTP read path. `subscribe.js` exports `onRequestPost` and a 405 for
everything else, so seeing the list needs an authenticated Cloudflare account.

`PROPOSED-SPEC.md` is what this owes SPEC.md. It matters more than the page's
other gaps, because this is personal data rather than a design decision, and it
carries the one hard rule: **nothing is broadcast to this list until a real
unsubscribe exists.** The confirmation is transactional and reply-based removal
is enough for it. A launch announcement is marketing and is not the same thing.


## What a machine sees

`npm run build` runs `vite build` and then `scripts/prerender.mjs`. The second
step is why the served HTML is not empty.

Until 2026-08-24 the page shipped 3,166 bytes and an empty root div. Every word
arrived from React at runtime, so Google saw the page and almost nothing else
did: not Bing, not a reader-mode parser, not any crawler that feeds a language
model. `prerender.mjs` renders the app to static markup at build time and writes
it into `dist/index.html`, which is now about 72 KB with the `<h1>` in it, and
into `dist/faq.html`, which holds all ten answers whether or not anything ever
clicks to open them.

Four things follow from that one step, and all four are `dist/` only. Do not
look for them in `public/`.

| File | Where it comes from |
| --- | --- |
| `robots.txt` | Written by the script. Cloudflare merges its own managed block into it at the edge, so the served file is not this file |
| `sitemap.xml` | Written by the script, one entry per page in `PAGES` |
| `llms.txt` | Composed from `src/home/content.js` and `faq-content.js`, so it cannot drift from the pages |
| JSON-LD | Injected into each head. `/` gets `Organization` + `WebSite` + `WebPage` + `SoftwareApplication`; `/faq` gets `FAQPage` + `BreadcrumbList` and references the first two by `@id` |

Three things about it are deliberate.

1. **React re-renders over the markup rather than hydrating it.** `main.jsx`
   still calls `createRoot().render()`, which replaces the container's children.
   Switching that to `hydrateRoot()` would turn every future edit into a
   server and client matching problem for no gain on a static page.
2. **The build fails rather than shipping an empty page.** The script asserts
   the markup exists and clears a size floor. The failure mode here is silent:
   an empty root looks exactly like a working build until somebody runs `curl`
   against production, which is how the page sat that way unnoticed.
3. **`index.html` carries a `<noscript>` rule.** The stories, past editions and
   answers are in the markup but shut, and nothing can open them without
   script. The rule opens them all and leaves out the cards.

Fonts are self-hosted through `@fontsource`, the same three families the site
imports in `site/src/styles/global.css`, at the weights this page actually uses
(400 and 500, upright, no italic). The page now makes no third-party request at
all.

`DISCOVERY-SETUP.md` is the operator guide for the two halves of this that are
not in the repo: the Cloudflare crawler policy, and registering the site with
Google and Bing. Neither can be done from here.

`PROPOSED-SPEC-DISCOVERY.md` is what this owes SPEC.md, and it is the second
proposal in this directory rather than an extension of the first. It also
records the crawler question, which is worth knowing before reading
`robots.txt`: Cloudflare blocked the major AI crawlers on this zone by default,
nobody chose that, and it was turned off in the dashboard on 2026-08-24. The
served file is now the one this build writes. Shipping a `robots.txt` is not
what removed the block and could not have been.

## The confirmation email

`src/email/confirmation.js` holds its subject, its plain text and its HTML, and
`functions/api/subscribe.js` sends it. To look at it without signing up, run
`node scripts/preview-email.mjs` and open `email-preview.html`.

The picture in it is a ten second GIF of Norm being followed, light and dark,
with a still of each for a reader who asks for less motion.

It loads its images and four font files from `/email/` on this site. Mail already
sent keeps asking for those names, so add a new name rather than replace one.
Without them, and in a client that blocks images, it falls back to Georgia and
still reads whole. It follows a phone's dark mode where the mail app allows it.

## Things a reader should not mistake for spec

- **The front page says "We'll email you when Norm launches."** That is one message to
  everyone on the waiting list, which makes it the first broadcast, and the rule
  in `PROPOSED-SPEC.md` applies to it: a real unsubscribe has to exist first.
- **The front page shows running stories, Explore and asking for a story to be
  followed.** They are the app's screens, designed in the app's repository.
  SPEC.md here does not describe them.
- **There is deliberately no past-chats list.** Decision #54 defers it and #41
  forbids storing agent output. The prototype shows one; it is not adopted.
- **The FAQ says the archive stays searchable.** "Length changes the paper, not
  the archive. Everything Norm has ever filed stays searchable" is in the answer
  about changing topics and length. SPEC 14 specifies no archive search: 14.4
  assembles a newsletter and 14.7 is the app API, and neither carries a query
  over past editions. The copy was given directly and describes intended
  behaviour. It is the newest thing on either page that the spec does not carry.
- **The FAQ says "add a new section any time".** That means choosing from the
  topics the app offers. It does not
  mean free-text topics, which 14.10 explicitly defers along with the Sunday
  retrospective. The sentence is fine as long as nobody reads it as a
  requirement for the deferred feature.
- **The FAQ says sources are checked every hour.** SPEC 6.2 and `collect.yml`
  say every three hours. Hourly is the app's intended design, in copy given
  directly.
- **The page names no price, no plan and no tier.** It is a waiting list, and
  SPEC 14.10's tier table is not settled enough to sell from. Any future
  pricing block is a copy decision that has to be checked against 14.10 rather
  than lifted from the prototype's plan screen, which governs nothing.
- **The footer commits the project to a use limitation.** It states that a
  subscriber's address is used only for updates about Norm's Newsletter and is
  never sold, shared, or used to advertise. That is true of the code as written
  and it matches what the form and the confirmation mail already promise, but no
  spec section carries it, so nothing enforces it either. It is a promise the
  page makes on the project's behalf. `PROPOSED-SPEC.md` question 4 is where it
  has to be honoured, and question 3's rule still stands: the first broadcast to
  this list is marketing and needs a real unsubscribe before it is sent.
- **The footer states no retention period, deliberately.** `PROPOSED-SPEC.md`
  question 2 records that there is not one yet. A footer is not the place to
  invent policy, so it is the one thing the legal line is missing rather than
  something that was overlooked.

## The FAQ copy

`src/faq-content.js` is the only place the questions and answers are written.
Three things read it: the `/faq` page, the `FAQPage` structured data, and the
"Common questions" block in `llms.txt`. The front page has five shorter
questions of its own, in `src/home/content.js`. The last two are composed from those strings at build time rather
than restated beside them, for the same reason `llms.txt` is composed from the
page's copy constants: a second copy of text that changes is a copy that stops
being true, and nothing in the build would catch it.

So a copy edit happens in that one file. Two things about it are worth knowing
before editing:

- **The answers are plain strings, not JSX.** They are rendered as React text
  children, where an HTML entity would appear literally, so the curly quotes and
  apostrophes are real characters. It is also what lets the same string go into
  JSON-LD and a plain-text file untouched. Where an answer needs a link, the item
  carries a `link` and the renderer turns that one substring into an anchor.
- **No em dashes.** CLAUDE.md rule 7. The supplied copy carried eleven and each
  one is a full stop or a comma here, which is the same divergence already
  recorded for the empty-section label and the two ported sentences.

The answers are also in the markup at every state, collapsed by CSS rather than
by React. That is the point of the page and it is one edit away from being
undone: see the comment at the top of `src/FaqPage.jsx`.

## Running it

```
cd landing
npm install
npm run dev          # http://localhost:5201, no Functions
npm run dev:api      # http://localhost:8788, builds first, Functions included
npm run icon         # regenerate apple-touch-icon.png only (rarely needed)
```

`npm run dev` serves the page without the Function behind it, so the waiting list
form lands in its error state. That is correct rather than broken: nothing was
recorded, so the form has to stay. Use `npm run dev:api` to exercise the real
endpoint, and set up its local database once with

```
npx wrangler d1 execute norm-waitlist --local --file=schema.sql
```

`DEPLOY.md` in this directory is the one-time setup for `norm.news`: the DNS
move, the Cloudflare Pages setup, and the waiting list's Resend and D1 setup.
`RUNBOOK.md` is the recurring half: shipping a change, the weekly and monthly
checks, looking after the list, and what to do when mail stops going out.

`public/view.html` is a development harness, not a page: it frames the site at
1440, 900 and 390 side by side so responsive behavior can be checked in one
view. `window.setW`, `setFrameScroll` and `scrollAll` are available on it.


Chrome suspends rendering in hidden tabs, so the cards stop while the tab is not
visible. That is the browser, not the page.
