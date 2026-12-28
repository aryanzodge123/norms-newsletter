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
const NOTE = 'For iPhone. We’ll email your invite.'
const INVALID = 'That email doesn’t look complete. Check it and try again.'
const FAILED = 'That didn’t go through. Try again, or write to norm@norm.news.'

export function useWaitlist() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle, sending, done, invalid, failed

  async function submit(e) {
    e.preventDefault()
    if (state === 'sending') return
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
    note: state === 'invalid' ? INVALID : state === 'failed' ? FAILED : NOTE,
    submit,
    change(e) {
      setEmail(e.target.value)
      if (state === 'invalid' || state === 'failed') setState('idle')
    },
  }
}
