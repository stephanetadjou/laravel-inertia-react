// English version of lib/whatsapp.ts (WhatsApp guide, /en/whatsapp).

import type { Status } from '../site';

export const questions = [
  { q: '“Are you open on Sunday?”', who: 'Every trade', text: 'Opening hours, public holidays, lunch break. The most frequent question, and the one that arrives in the evening when you are closed.' },
  { q: '“Any space left on Saturday?”', who: 'Salons, spas, coaches', text: 'A booking request. Without an answer within the hour, the customer writes to the salon next door.' },
  { q: '“How much for braids?”', who: 'Beauty and care', text: 'Prices. A clear list saves ten back-and-forths and brings the customer in with the right expectations.' },
  { q: '“Can I move it to 3 pm?”', who: 'Health, garages, practices', text: 'An appointment to move. If nobody updates the calendar, the slot stays blocked for nothing.' },
  { q: '“Where are you exactly?”', who: 'Every trade', text: 'The neighbourhood, the landmark (“after the pharmacy”), the location. Simple, but repeated ten times a day.' },
  { q: '“Can I pay with Airtel Money?”', who: 'Every trade', text: 'Payment methods. Mobile Money, cash or card: to say before the visit.' },
];

export const columns = ['WhatsApp Business app', 'ClientlyX, without the API', 'ClientlyX, with the API'];
export const rows: { label: string; cells: [string, string, string] }[] = [
  { label: 'Who answers', cells: ['You, by hand', 'You, with the message already ready', 'You, then soon the AI assistant'] },
  { label: 'Booking reminders', cells: ['Typed one by one', 'Listed every day, sent in one click', 'Sent in bulk, delivered and read statuses'] },
  { label: 'Booking', cells: ['You note it yourself', 'Booking link in your status', 'Booking link, and soon through the assistant'] },
  { label: 'Customers to follow up', cells: ['Nobody tells you', 'Leaving alert and daily list', 'Campaigns targeted by stage and group'] },
  { label: 'Customer tracking', cells: ['Nothing recorded', 'Every follow-up noted on their record', 'Message history on their record'] },
  { label: 'Cost', cells: ['Free', 'Included in your ClientlyX plan', 'ClientlyX plan + messages billed by Meta'] },
];

export const rules = [
  { t: 'The 24-hour window', d: 'When a customer writes to you, you can reply freely for 24 hours.' },
  { t: 'The approved template', d: 'To write first, or after 24 hours, the API requires a message template approved in advance by Meta.' },
  { t: 'Consent', d: 'A promotion requires the customer’s consent, dated and recorded. A booking reminder they expect is not a promotion.' },
  { t: 'The word “Stop”', d: 'The customer must be able to stop messages at any time, with a single word. They receive nothing afterwards.' },
  { t: 'Sensitive data', d: 'A prescription or a medical file should not sit in a phone, nor be kept longer than necessary.' },
  { t: 'The assistant introduces itself', d: 'An automatic assistant says it is one, and hands over to a person when asked.' },
];

export const clientlyxPoints: { title: string; text: string; status: Status }[] = [
  { title: 'Today’s follow-up lists', text: 'Appointments to remind, no-shows to rebook, customers at risk, birthdays: each with its message ready and editable.', status: 'dispo' },
  { title: 'One-click sending from your phone', text: 'The message opens in WhatsApp, already filled in. No Meta account needed.', status: 'dispo' },
  { title: 'Booking link', text: 'For your status and your profile. The customer books on their own and receives a summary on WhatsApp.', status: 'dispo' },
  { title: 'Consent by QR code', text: 'A poster at the till: the customer scans, writes “YES”, and their consent is dated and sourced.', status: 'dispo' },
  { title: 'Campaigns through the official API', text: 'With your WhatsApp Business API account: Meta templates, batch sending, delivered and read statuses, estimated cost before sending.', status: 'dispo' },
  { title: '“Stop” replies respected', text: 'A customer who replies “Stop” loses their consent automatically and receives no more campaigns.', status: 'dispo' },
  { title: 'Automatic reminders', text: 'The day before and 2 hours before, with the reply “1 = I confirm, 2 = I cancel”.', status: 'bientot' },
  { title: 'AI assistant on WhatsApp', text: 'It answers day and night from your profile (hours, address, prices), offers your real slots and hands over to you when it doesn’t know.', status: 'bientot' },
];

export const faq = [
  { q: 'Can I use ClientlyX without the WhatsApp API?', a: 'Yes, it is even the default mode at sign-up. ClientlyX prepares the messages and you send them in one click from your business’s WhatsApp.' },
  { q: 'What is the difference between the app and the API?', a: 'The WhatsApp Business app is free and used by hand on a phone. Meta’s official API lets software like ClientlyX send messages in bulk, track their status and, soon, answer on its own.' },
  { q: 'How much does the WhatsApp API cost?', a: 'Meta bills messages sent outside the 24-hour window, depending on their category and the customer’s country. ClientlyX shows the estimated cost before each campaign.' },
  { q: 'Does the customer have to give consent?', a: 'For a promotion, yes. ClientlyX records the date and source of each consent (QR code, online booking, import) and sends no campaign to a customer without consent.' },
  { q: 'Do I need a dedicated number?', a: 'Without the API, you keep your current number. For the API, we recommend a number reserved for the business; depending on your situation, Meta sometimes lets you keep the app on the same number too. We check this with you during set-up.' },
  { q: 'Can the AI assistant make mistakes?', a: 'It only answers from your profile and calendar. When it doesn’t know, it says so and passes the question to you. It arrives with an upcoming version.' },
];

export const connectPrereqs = [
  'A dedicated phone number, not already used in the WhatsApp app (or one you remove from it)',
  'A Facebook account to log in to Meta Business',
  'Your business name as your customers know it',
  'A ClientlyX account (the free trial is enough)',
];

export const connectSteps: { where: 'Meta' | 'ClientlyX'; t: string; d: string }[] = [
  { where: 'Meta', t: 'Create the Meta Business account', d: 'On business.facebook.com, create your business portfolio. It will hold your WhatsApp account.' },
  { where: 'Meta', t: 'Create the app and add WhatsApp', d: 'On developers.facebook.com, create a Business-type app and add the WhatsApp product to it.' },
  { where: 'Meta', t: 'Add and verify your number', d: 'Enter your number, receive the code by SMS or call, then choose the name shown to your customers.' },
  { where: 'Meta', t: 'Generate a permanent token', d: 'Create a system user, give it access to the app and the WhatsApp account, then generate its access token.' },
  { where: 'ClientlyX', t: 'Paste your credentials into ClientlyX', d: 'In Settings › WhatsApp, paste the phone number ID, the WhatsApp account ID, the token and the app secret, then click “Test”.' },
  { where: 'Meta', t: 'Connect the webhook', d: 'Copy the address and verification code shown by ClientlyX into Meta’s WhatsApp configuration, and subscribe to the “messages” field. ClientlyX then receives statuses and replies.' },
  { where: 'ClientlyX', t: 'Approve your templates and send', d: 'Sync your message templates (reminder, welcome, promotion). Once approved by Meta, send your first campaign.' },
];
