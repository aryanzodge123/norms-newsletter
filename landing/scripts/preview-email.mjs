/* Draws the confirmation email without signing anyone up.
 *
 *   node scripts/preview-email.mjs          writes email-preview.html, images from norm.news
 *   node scripts/preview-email.mjs ORIGIN   the same, with images from ORIGIN
 */
import { writeFileSync } from 'node:fs'
import { html } from '../src/email/confirmation.js'

writeFileSync('email-preview.html', html(process.argv[2] ?? 'https://norm.news'))
console.log('Wrote email-preview.html')
