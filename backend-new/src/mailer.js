import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const oneLine = s => String(s || '').replace(/[\r\n]+/g, ' ').trim()

async function send(payload) {
  if (!resend) throw new Error('RESEND_API_KEY is not set')
  if (!process.env.MAIL_FROM) throw new Error('MAIL_FROM is not set')
  // Resend returns errors instead of throwing them
  const { data, error } = await resend.emails.send({ from: process.env.MAIL_FROM, ...payload })
  if (error) throw new Error(error.message)
  return data
}

const rows = f => [
  ['Request type', f.requestLabel],
  ['Full name', f.name],
  ['Company', f.company],
  ['Email', f.email],
  ['WhatsApp / Telephone', f.phone],
  ['Country', f.country],
  ['Product', f.product],
  ['Quantity', f.quantity],
  ['Destination port', f.port],
  ['Incoterm', f.incoterm],
  ['Specifications', f.specifications],
  ['Message', f.message],
  ['Marketing consent', f.marketingConsent ? 'Yes' : 'No'],
].map(([label, value]) => `${label}: ${value || '-'}`).join('\n')

// To your team. Replying goes straight to the visitor.
export async function sendTeamEmail(f) {
  if (!process.env.NOTIFY_EMAIL) throw new Error('NOTIFY_EMAIL is not set')
  return send({
    to: process.env.NOTIFY_EMAIL,
    replyTo: f.email,
    subject: oneLine(`${f.requestLabel}: ${f.product || 'General enquiry'} from ${f.name}`),
    text: rows(f),
  })
}

// To the visitor. Replying goes to your team inbox.
export async function sendVisitorEmail(f) {
  const next = f.isCoa
    ? 'We will email you the Certificate of Analysis as a PDF.'
    : 'Our export team will reply with a quotation within 24 hours.'
  const about = f.product ? ` about ${f.product}` : ''
  return send({
    to: f.email,
    replyTo: process.env.NOTIFY_EMAIL || undefined,
    subject: oneLine(`We received your request${about}`),
    text: `Hello ${f.name},\n\nThank you for contacting Klaxon Ford Resources${about}. ${next}\n\nIf you need to add anything, just reply to this email.\n`,
  })
}