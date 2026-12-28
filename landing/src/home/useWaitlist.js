import { useState } from 'react'

/* The waiting list, shared by the form at the top of the page and the one at
 * the bottom, so signing up in either settles both.
 *
 * functions/api/subscribe.js answers 200 for a new address, for one already on
 * the list, and for a signup whose confirmation failed to send, because in all
 * three the person is on the list. Only a failure to record them is an error
 * here. It keeps its own idea of a valid address; the check below only saves a
 * round trip for an obvious slip.
 */
const NOTE = 'Stay connected with Norm as we get ready for launch.'
/* What pressing the button says when there is nothing in the box yet. */
const ASK = 'Enter your email to stay connected as we get ready for launch.'
const INVALID = 'That email doesn’t look complete. Check it and try again.'
const FAILED = 'That didn’t go through. Try again, or write to norm@norm.news.'

export function useWaitlist() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle, asked, sending, done, invalid, failed

  async function submit(e) {
    e.preventDefault()
    if (state === 'sending') return
    if (!email.trim()) {
      setState('asked')
      return e.currentTarget.elements.email.focus()
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setState('invalid')
    /* The honeypot (see SignupForm). Sent as it is; the endpoint decides. */
    const company = new FormData(e.currentTarget).get('company') || ''
    setState('sending')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), company }),
      })
      setState(response.ok ? 'done' : 'failed')
    } catch {
      setState('failed')
    }
  }

  return {
    email,
    done: state === 'done',
    sending: state === 'sending',
    wrong: state === 'invalid' || state === 'failed',
    note: { asked: ASK, invalid: INVALID, failed: FAILED }[state] ?? NOTE,
    submit,
    change(e) {
      setEmail(e.target.value)
      if (state !== 'idle') setState('idle')
    },
  }
}
