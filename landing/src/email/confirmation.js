/* The one email a signup gets. functions/api/subscribe.js sends it.
 *
 * It lives here rather than beside the endpoint so scripts/preview-email.mjs
 * can draw it without a signup, and because every file under functions/ is a
 * candidate for a route.
 *
 * Voice standard (prompts/voice.md): short sentences, one idea each, no hype,
 * and no em dashes anywhere (CLAUDE.md rule 7).
 */

export const SUBJECT = 'You’re on the list'

const PREVIEW = 'Norm is coming soon. Here’s something to read until then.'

/* The daily edition's site. The same address as THE_BRIEF in faq-content.js. */
const EDITION = 'https://aryanzodge123.github.io/norms-newsletter/'

export const TEXT = `You’re on the list

Norm is coming soon. Thanks for staying connected as we get ready for launch.
We’ll email you when it’s here.

Until then, we won’t fill your inbox. You’ll only hear from us when something
real changes.

Read it before the app opens

Norm’s daily edition is free on the web, and so is every past one.
${EDITION}

You signed up at norm.news. Reply with the word off and you’re
removed.
`

/* The app's colours, light and dark (apps/mobile/src/theme/colors.js in the
 * app's repository), and the design sheet's sizes: 36/41 for the title, 24/29
 * for a heading, 18/28 for reading, 14/20 for a button, 13/18 for small text.
 * Newsreader is for titles and reading, IBM Plex Sans for the rest. */
const PAGE = '#FAF8F5'
const INK = '#1A1917'
const MUTED = '#5E5C58'
const GREEN = '#3F6A50'
const RULE = '#E6E3DD'

const SERIF = "Newsreader,Georgia,'Times New Roman',serif"
const SANS = "'IBM Plex Sans',-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"

/* What the <style> block adds, for clients that read one. Every rule in it is
 * an improvement on inline styles that already stand on their own.
 *
 * The fonts are loaded by Apple Mail, which is where most of a list for an
 * iPhone app will open this. They come from norm.news itself. `@media screen`
 * hides them from Outlook on Windows, which would otherwise answer a font it
 * cannot load with Times. */
const face = (origin, family, weight, file) =>
  `@font-face{font-family:${family};font-style:normal;font-weight:${weight};src:url(${origin}/email/${file}.woff2) format('woff2')}`

const styles = (origin) => `
:root{color-scheme:light dark;supported-color-schemes:light dark}
${
  origin
    ? `@media screen{
${face(origin, 'Newsreader', 400, 'newsreader-400')}
${face(origin, 'Newsreader', 500, 'newsreader-500')}
${face(origin, "'IBM Plex Sans'", 400, 'plex-400')}
${face(origin, "'IBM Plex Sans'", 600, 'plex-600')}
}`
    : ''
}
@media (max-width:480px){
.wrap{padding:28px 20px 40px!important}
}
@media (prefers-color-scheme:dark){
.page{background:#121211!important}
.ink{color:#EAE8E3!important}
.muted{color:#9E9B95!important}
.rule{border-color:#2E2E2B!important}
.btn{background:#8DB59B!important}
.btn a{color:#121211!important}
}`

/* The front page's mug and name, as a picture so both are drawn right in every
 * mail app. Its edge is a hairline of the page's colour, unseen on the page: it
 * keeps the ink readable where Gmail darkens the page and not the picture. */
const logo = (origin) =>
  origin
    ? `<picture>
<source media="(prefers-color-scheme:dark)" srcset="${origin}/email/logo-dark.png">
<img src="${origin}/email/logo.png" width="95" height="36" alt="Norm" style="display:block;border:0;width:95px;height:36px">
</picture>`
    : 'Norm'

/* Norm being followed, the way the app follows a running story. A GIF, because
 * that is the one moving picture mail apps play. It is ten seconds and loops.
 * The mug is still until it is followed, and then its steam is the one the app
 * runs while Norm is thinking. ?v= goes up when the pictures change, since mail
 * apps hold on to the old ones.
 *
 * Apple Mail picks from the <source>s: the dark one, and a still for a reader
 * who has asked for less motion. Gmail drops them and shows the <img>. Outlook
 * on Windows shows the first frame, which is the mug and the name. */
const follow = (origin) => {
  if (!origin) return ''
  const src = (media, file) => `<source media="${media}" srcset="${origin}/email/${file}">`
  const DARK = '(prefers-color-scheme:dark)'
  const CALM = '(prefers-reduced-motion:reduce)'
  return `<tr><td style="padding-top:28px"><picture>
${src(`${DARK} and ${CALM}`, 'follow-dark-still.png?v=3')}
${src(DARK, 'follow-dark.gif?v=3')}
${src(CALM, 'follow-still.png?v=3')}
<img src="${origin}/email/follow.gif?v=3" width="520" alt="You’re following Norm" style="display:block;border:0;width:100%;max-width:520px;height:auto;border-radius:24px">
</picture></td></tr>
`
}

/** Table layout and inline styles throughout, because that is the only thing
 *  every mail client agrees on.
 *
 *  The images are served from the deployed site. `origin` unset leaves them
 *  out, and nothing the words need goes with them. */
export function html(origin) {
  const read = `margin:0;font-family:${SERIF};font-weight:400;font-size:18px;line-height:28px;color:${INK}`

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${SUBJECT}</title>
<style>${styles(origin)}
</style></head>
<body class="page" style="margin:0;padding:0;background:${PAGE};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${PREVIEW}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE}">
<tr><td class="wrap" align="center" style="padding:48px 24px 56px">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:520px;text-align:left">

<tr><td class="ink" style="font-family:${SERIF};font-weight:500;font-size:24px;line-height:29px;color:${INK}">${logo(origin)}</td></tr>

<tr><td style="padding-top:36px">
<h1 class="ink" style="margin:0 0 14px;font-family:${SERIF};font-weight:500;font-size:36px;line-height:41px;letter-spacing:-0.02em;color:${INK}">You’re on the list</h1>
<p class="ink" style="${read}">Norm is coming soon. Thanks for staying connected as we get ready for launch. We’ll email you when it’s here.</p>
</td></tr>

${follow(origin)}
<tr><td style="padding-top:28px">
<p class="ink" style="${read}">Until then, we won’t fill your inbox. You’ll only hear from us when something real changes.</p>
</td></tr>

<tr><td style="padding-top:40px">
<h2 class="ink" style="margin:0 0 8px;font-family:${SERIF};font-weight:500;font-size:24px;line-height:29px;letter-spacing:-0.01em;color:${INK}">Read it before the app opens</h2>
<p class="ink" style="${read}">Norm’s daily edition is free on the web, and so is every past one.</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr>
<td class="btn" bgcolor="${GREEN}" style="background:${GREEN};border-radius:24px"><a href="${EDITION}" style="display:inline-block;padding:14px 24px;font-family:${SANS};font-weight:600;font-size:14px;line-height:20px;color:${PAGE};text-decoration:none">Read the latest edition</a></td>
</tr></table>
</td></tr>

<tr><td style="padding-top:44px">
<p class="muted rule" style="margin:0;padding-top:18px;border-top:1px solid ${RULE};font-family:${SANS};font-size:13px;line-height:18px;color:${MUTED}">You signed up at norm.news. Reply with the word off and you’re removed.</p>
</td></tr>

</table>
</td></tr>
</table>
</body></html>`
}
