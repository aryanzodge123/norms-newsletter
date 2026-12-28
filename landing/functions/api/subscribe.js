// The waiting list endpoint. POST /api/subscribe.
//
// A Cloudflare Pages Function, so it runs on the same origin as the page and
// there is no CORS to configure. It does two things: write the address to D1
// (schema.sql) and send one confirmation.
//
// **The order of those two is load-bearing.** The row is written first, and a
// failed send still returns success to the browser with `emailed_at` left
// null. The signup is the thing that cannot be lost; the confirmation can be
// sent again later, and the null column is what makes a failed one visible in
// `npm run waitlist` rather than silent. This is CLAUDE.md rule 3's
// containment principle applied to a form: contain the failure at the smallest
// scope, and never let a mail provider outage cost a subscriber.
//
// POST is the only method with an implementation, and onRequest below turns
// everything else into a 405. Leaving it unhandled is not the same thing: an
// unmatched path in Pages falls through to the static assets and answers a GET
// /api/subscribe with 200 and the landing page, which reads like an endpoint
// that exists and does nothing. There is no read path here at all. The list is
// seen through `npm run waitlist`, which needs a Cloudflare account.
//
// This endpoint is not covered by SPEC.md. It is the first thing in the
// project to hold personal data, and PROPOSED-SPEC.md in this directory is the
// addition it owes. Read that before extending it.

import { SUBJECT, TEXT, html } from '../../src/email/confirmation.js'

const RESEND_API = 'https://api.resend.com/emails'

// Enough for any address plus the honeypot. A body larger than this is not a
// signup, so it is refused before it is parsed rather than after.
const MAX_BODY = 1024

// RFC 5321's limit. Longer than this cannot be delivered anywhere.
const MAX_EMAIL = 254

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    // The binding is missing, which is a deploy problem and not the visitor's.
    // 500 rather than a quiet success: the form's error state tells them to
    // write to us directly, which is the only path that still works.
    console.error('subscribe: no DB binding')
    return json({ ok: false }, 500)
  }

  const body = await readJson(request)
  if (!body) return json({ ok: false }, 400)

  // The honeypot. The real form renders `company` off screen and leaves it
  // empty; a bot filling every field trips it. Answer 200 and write nothing,
  // because telling a bot it failed only teaches it to try again differently.
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return json({ ok: true })
  }

  const email = normalize(body.email)
  if (!email) return json({ ok: false }, 400)

  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')

  // Insert-or-nothing in one statement. `changes` is 0 when the address was
  // already on the list, and that is the whole duplicate story: no second row
  // and, below, no second mail. One address receives at most one message from
  // this endpoint ever, which is what stops the form being an email cannon
  // pointed at whoever an attacker types in. It also makes a repeat submission
  // indistinguishable from a first one, so the endpoint cannot be used to test
  // whether a given person signed up.
  let inserted
  try {
    const result = await env.DB.prepare(
      'INSERT INTO waitlist (email, created_at, source) VALUES (?1, ?2, ?3) ' +
        'ON CONFLICT(email) DO NOTHING',
    )
      .bind(email, now, 'landing')
      .run()
    inserted = result.meta.changes > 0
  } catch (err) {
    // Note what failed, never who. Cloudflare's logs are not one of the places
    // enumerated for deletion, so an address must not end up in them.
    console.error(`subscribe: insert failed: ${err}`)
    return json({ ok: false }, 500)
  }

  if (!inserted) return json({ ok: true })

  // From here the person is on the list and the answer is 200 whatever
  // happens next.
  const sent = await sendConfirmation(env, email)
  if (sent) {
    try {
      await env.DB.prepare('UPDATE waitlist SET emailed_at = ?1 WHERE email = ?2')
        .bind(new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'), email)
        .run()
    } catch (err) {
      // The mail went out and the row exists. All this loses is the record
      // that it went out, which makes the export overstate the backlog rather
      // than understate it. Not worth failing the request over.
      console.error(`subscribe: emailed_at update failed: ${err}`)
    }
  }

  return json({ ok: true })
}

/** Everything that is not a POST. Pages routes a method to its own handler
 *  first and only falls back to this one, so onRequestPost above still owns
 *  POST and this never sees it. */
export function onRequest() {
  return new Response(null, { status: 405, headers: { allow: 'POST' } })
}

/* ------------------------------------------------------------------ input */

async function readJson(request) {
  const declared = Number(request.headers.get('content-length'))
  if (Number.isFinite(declared) && declared > MAX_BODY) return null

  let text
  try {
    text = await request.text()
  } catch {
    return null
  }
  // Checked again against the real length, because content-length is a claim.
  if (text.length > MAX_BODY) return null

  try {
    const parsed = JSON.parse(text)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

/** Lowercased and trimmed, or null if it is not plausibly an address.
 *
 *  Deliberately not a full RFC 5322 grammar. The only question worth asking
 *  here is whether this can be delivered at all; the real test of an address
 *  is whether the confirmation arrives, and no regex substitutes for it. */
function normalize(value) {
  if (typeof value !== 'string') return null

  const email = value.trim().toLowerCase()
  if (email.length < 6 || email.length > MAX_EMAIL) return null
  if (/\s/.test(email)) return null

  const parts = email.split('@')
  if (parts.length !== 2) return null

  const [local, domain] = parts
  if (!local || local.length > 64) return null
  if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.')) return null
  if (domain.includes('..')) return null

  return email
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

/* ------------------------------------------------------------------- mail */

/** Returns true if Resend accepted the message. Never throws: the caller has
 *  already committed the signup and a send failure must not undo it. */
async function sendConfirmation(env, email) {
  if (!env.RESEND_API_KEY) {
    console.error('subscribe: no RESEND_API_KEY, confirmation not sent')
    return false
  }

  let response
  try {
    response = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [email],
        reply_to: env.MAIL_REPLY_TO,
        subject: SUBJECT,
        text: TEXT,
        html: html(env.MAIL_IMAGE_ORIGIN),
        // Removal is by reply (see the footer), and this header is that same
        // path in the form Gmail and Apple Mail can offer as a button. It
        // costs nothing and it means the native unsubscribe control does the
        // thing the copy promises rather than nothing at all.
        headers: {
          'List-Unsubscribe': `<mailto:${env.MAIL_REPLY_TO}?subject=off>`,
        },
      }),
    })
  } catch (err) {
    console.error(`subscribe: resend unreachable: ${err}`)
    return false
  }

  if (response.ok) return true

  // Status and Resend's own message, which names the cause (an unverified
  // domain, a rejected key). The recipient is not logged.
  const detail = await response.text().catch(() => '')
  console.error(`subscribe: resend ${response.status} ${detail}`)
  return false
}
