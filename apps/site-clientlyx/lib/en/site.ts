// English content of the showcase site: same shape as lib/site.ts (French),
// selected by lib/i18n.ts. Keep both files in step when the offer changes.

import type { FeatureGroup, MenuItem, Plan } from '../site';
import { MARKETPLACE_URL } from '../site';

export const brand = {
  name: 'ClientlyX',
  promise: 'Know your customers. Talk to them at the right time. Grow your business.',
  category: 'The WhatsApp co-pilot for small businesses',
  signature: 'Connect · Retain · Grow',
  description:
    'ClientlyX turns your WhatsApp into a sales tool: every message becomes a customer record with the ad that brought it, every lead is tracked and followed up, every past customer is reminded at the right time. For salons, gyms, agencies, shops and training centres.',
};

export const problems = [
  {
    icon: 'calendarX',
    title: 'Appointments that slip away',
    text: 'Forgotten bookings, last-minute changes, empty slots. Every no-show is a lost service.',
    stat: 'Reminder the day before, confirmation in one message',
  },
  {
    icon: 'userX',
    title: 'Customers you lose track of',
    text: 'A regular stops coming and nobody notices for months.',
    stat: 'Leaving alert set on each customer’s own rhythm',
  },
  {
    icon: 'wallet',
    title: 'Late payments',
    text: 'Forgotten deposits, balances never collected, “I’ll come and pay tomorrow”: money owed piles up and nobody follows up.',
    stat: 'Amount due on every record, WhatsApp reminder ready',
  },
  {
    icon: 'compass',
    title: 'Decisions made blind',
    text: 'You know today’s takings, not the trends, nor the services that really pay.',
    stat: 'A report in your inbox every evening',
  },
];

export const pillars = [
  {
    key: 'communiquer',
    eyebrow: 'Engage',
    title: 'Write to your customers where they answer: on WhatsApp.',
    text: 'Appointment reminders, no-shows to rebook, customers to win back: ClientlyX prepares the message, you send it in one click. Once your WhatsApp Business account is approved, reminders go out on their own.',
    points: [
      'Message pre-filled with first name, date and service',
      'Campaigns targeted by segment, with delivered and read status',
      'Dated consent, and STOP handled automatically',
    ],
  },
  {
    key: 'comprendre',
    eyebrow: 'Understand',
    title: 'Know who your best customers are, and who is about to leave.',
    text: 'ClientlyX sorts every customer into 8 RFM segments, gives each a score from 0 to 100 and warns you when they go past their usual time between visits.',
    points: [
      'Segments: Champions, Loyal, At risk, To win back…',
      'Leaving alert based on each customer’s own cycle',
      'VIPs per location, CSV export in one click',
      'Coming soon: automatic groups created by AI',
    ],
  },
  {
    key: 'suivre',
    eyebrow: 'Convert & Retain',
    title: 'The whole customer relationship in one place, from first booking to loyalty.',
    text: 'Team calendar, online booking, checkout from the appointment, loyalty points and an evening report: you follow every customer and the whole business, without a notebook.',
    points: [
      'Day / Week / Month calendar, no double booking',
      'Checkout from the appointment, revenue per service',
      'Loyalty programme with Discovery, Silver, Gold and Premium tiers',
    ],
  },
] as const;

export const featureGroups: FeatureGroup[] = [
  {
    id: 'agenda',
    icon: 'calendar',
    title: 'Calendar and booking',
    lead: 'A clear calendar for the whole team, and a booking page your customers open from WhatsApp.',
    items: [
      { title: 'Day, Week, Month calendar', text: 'Appointment statuses (to confirm, planned, confirmed, attended, no-show, cancelled), capacity per slot, zero double booking.', status: 'dispo' },
      { title: 'Online booking, no account needed', text: 'A mobile page with your free slots. The customer picks a service and a staff member, receives the summary on WhatsApp and can cancel by link. Manual or automatic approval, your choice.', status: 'dispo' },
      { title: 'Availability per staff member', text: 'Hours and services for each person. Online, the customer picks a staff member or “anyone”: ClientlyX picks the least busy.', status: 'dispo' },
      { title: 'Breaks, public holidays and leave', text: 'Slots close on their own during breaks, public holidays and leave, for one location or the whole business.', status: 'dispo' },
    ],
  },
  {
    id: 'clients',
    icon: 'users',
    title: 'Customer file',
    lead: 'Your notebook becomes a living customer base, up to date and complete.',
    items: [
      { title: 'Excel and CSV import', text: 'Your contacts and purchase history in minutes: you pick the columns, duplicates are spotted, phone numbers are put in the right format.', status: 'dispo' },
      { title: '360° customer record', text: 'Visits, purchases, spending, preferences, consent, notes: everything on one page.', status: 'dispo' },
      { title: 'Customer journey', text: 'Contact, Lead, Customer, At risk, Inactive: everyone in their place, updated on their own.', status: 'dispo' },
      { title: 'Groups and exports', text: 'Your own customer groups (members, partner companies…) and all your lists as CSV, in one click.', status: 'dispo' },
    ],
  },
  {
    id: 'segmentation',
    icon: 'pie',
    title: 'Customer segmentation',
    lead: 'Know who your best customers are, who is drifting away, and who to write to about what.',
    items: [
      { title: '8 RFM segments', text: 'Champions, Loyal customers, Potential, New customers, Can’t lose them, At risk, Hibernating, Lost: recalculated every night from recency, frequency and amount, with the recommended action for each.', status: 'dispo' },
      { title: 'Customer score from 0 to 100', text: 'A simple score (40 % recency, 30 % frequency, 30 % amount) to rank your customers and spot those who matter most.', status: 'dispo' },
      { title: 'Leaving alert', text: 'Based on each customer’s own rhythm: medium risk past one and a half times their usual gap, high past twice.', status: 'dispo' },
      { title: 'VIPs per location', text: 'Your best customers spotted site by site.', status: 'dispo' },
      { title: 'Targeted campaign', text: 'Targeting by journey stage, group, VIP or gender, with the number of recipients shown live. Direct targeting by RFM segment comes next.', status: 'dispo' },
      { title: 'Automatic AI groups', text: 'AI groups customers who look alike (habits, spending, services) and names each group.', status: 'bientot' },
      { title: 'Customer lifetime value', text: 'What each customer brings you over time.', status: 'bientot' },
    ],
  },
  {
    id: 'whatsapp',
    icon: 'message',
    title: 'WhatsApp and follow-ups',
    lead: 'The channel your customers actually read, without changing their habits.',
    items: [
      { title: 'Automatic record and ad source', text: 'A new contact’s first message creates their record, with the Facebook or Instagram ad that brought them. You finally know which ad pays.', status: 'dispo' },
      { title: 'Welcome and out-of-hours reply', text: 'An instant welcome message, and a suitable message when you are closed.', status: 'dispo' },
      { title: 'Automatic replies for your sector', text: 'A button menu: prices, hours, book, talk to someone. Ready for your trade, editable in a few clicks. A customer who wants a human is handed to you with the full history.', status: 'dispo' },
      { title: 'Today’s follow-up lists', text: 'Appointments to remind, missed appointments to rebook, customers at risk, new customers to retain, inactive ones to win back, best customers to thank, birthdays of the week: each with its message ready and editable.', status: 'dispo' },
      { title: 'One-click follow-up', text: 'The message opens in WhatsApp on your phone, already filled in. Every follow-up is logged on the customer record.', status: 'dispo' },
      { title: 'WhatsApp campaigns', text: 'With your WhatsApp Business API account: Meta-approved templates, batch sending, delivered and read status, estimated cost before sending, “Stop” replies respected.', status: 'dispo' },
      { title: 'Booking confirmation by button', text: 'The day before, the customer gets a reminder with “I confirm” or “I reschedule”. The appointment updates itself.', status: 'dispo' },
      { title: 'Drag-and-drop lead tracking', text: 'Your sector’s stages as columns, a follow-up delay per stage and the task created in To do.', status: 'dispo' },
      { title: 'Shared inbox', text: 'The whole team reads and answers WhatsApp messages from the same number, with the customer record next to the conversation: segment, loyalty points, next appointment.', status: 'dispo' },
      { title: 'Conversation routing', text: 'Each customer has an owner in the team. A new message goes straight to them, otherwise to the person you choose.', status: 'dispo' },
      { title: 'Guided WhatsApp connection', text: 'During the trial, ClientlyX guides you step by step to connect your number, then sends a test message on day one.', status: 'bientot' },
    ],
  },
  {
    id: 'ventes',
    icon: 'wallet',
    title: 'Sales and checkout',
    lead: 'Services and products in one catalogue, checked out from the appointment.',
    items: [
      { title: 'Single catalogue', text: 'Services and products with categories, durations and prices in FCFA.', status: 'dispo' },
      { title: 'Checkout from the appointment', text: 'A finished appointment becomes a sale in two taps.', status: 'dispo' },
      { title: 'Detailed revenue', text: 'Services and products apart, best services, average basket per visit.', status: 'dispo' },
      { title: 'Payment method', text: 'Cash, Airtel Money, Moov Money, MTN, Orange Money, card or bank transfer, noted at each checkout.', status: 'dispo' },
      { title: 'Mobile Money deposit', text: 'A deposit at booking to reduce no-shows.', status: 'bientot' },
    ],
  },
  {
    id: 'fidelite',
    icon: 'gift',
    title: 'Loyalty',
    lead: 'Reward your regulars without a cardboard card.',
    items: [
      { title: 'Points per FCFA spent', text: 'Points are added at each checkout from the launch date, visible on the customer record.', status: 'dispo' },
      { title: 'Tiers over 12 months', text: 'Names and thresholds you can set. The tier is based on points earned over 12 months; redeeming a reward never makes you lose it.', status: 'dispo' },
      { title: 'Rewards from the record', text: 'A discount or a free service, redeemed in one click.', status: 'dispo' },
    ],
  },
  {
    id: 'pilotage',
    icon: 'chart',
    title: 'Management',
    lead: 'Your business figures, without an Excel sheet.',
    items: [
      { title: 'Dashboard', text: 'Revenue, contacts, WhatsApp opt-ins, buyers, customers to handle.', status: 'dispo' },
      { title: 'Return per ad source', text: 'Leads, appointments, sales and revenue per source, compared with your ad budget.', status: 'dispo' },
      { title: 'Daily report to the manager', text: 'Every evening at the time you choose (9 pm by default), by email: revenue, appointments and no-shows of the day, tomorrow’s schedule, customers at risk and suggested actions.', status: 'dispo' },
      { title: 'Several locations', text: 'Separate brands and sites, roles limited to one location.', status: 'dispo' },
    ],
  },
  {
    id: 'ia',
    icon: 'sparkles',
    title: 'Artificial intelligence',
    lead: 'An AI that works for you, on your own figures. It explains and suggests; you stay in control.',
    items: [
      { title: 'AI booking agent', text: 'On WhatsApp, it answers your customers day and night (prices, hours, address) and books straight into your real slots and staff, with no outside tool. It hands over to a human when needed.', status: 'bientot' },
      { title: 'Campaign writing', text: 'AI writes the right message for each segment, in your tone. You review it before sending.', status: 'bientot' },
      { title: 'Figures explained', text: 'Why revenue is dropping, which customers to follow up first: explained in plain words.', status: 'bientot' },
      { title: 'Footfall forecast', text: 'Next week’s quiet days and hours, to launch an offer at the right time.', status: 'bientot' },
    ],
  },
  {
    id: 'securite',
    icon: 'shield',
    title: 'Security and data',
    lead: 'Your data stays yours.',
    items: [
      { title: 'Data separated per business', text: 'Automated tests check that no business can see another’s data.', status: 'dispo' },
      { title: 'Consent and STOP', text: 'Dated and sourced consent for every customer, a QR code poster at the till to collect it, a public privacy page, unsubscribes respected.', status: 'dispo' },
      { title: 'Roles and rights', text: 'Each team member only sees what concerns them.', status: 'dispo' },
    ],
  },
];

export const featureMenu: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Engage',
    items: [
      { icon: 'send', label: 'One-click WhatsApp follow-ups', href: '/fonctionnalites#whatsapp', desc: 'The message ready, sent from your phone' },
      { icon: 'mobile', label: 'Digital card', href: '/carte-digitale', desc: 'Free: QR code, vCard and booking in one scan' },
      { icon: 'message', label: 'Targeted campaigns', href: '/fonctionnalites#whatsapp', desc: 'One message for each customer segment' },
      { icon: 'inbox', label: 'Shared inbox', href: '/fonctionnalites#whatsapp', desc: 'The whole team answers from one number' },
      { icon: 'route', label: 'Conversation routing', href: '/fonctionnalites#whatsapp', desc: 'Every conversation goes to the right person' },
      { icon: 'sparkles', label: 'AI booking agent', href: '/assistant-ia', desc: 'Answers and books on WhatsApp, day and night' },
    ],
  },
  {
    title: 'Understand',
    items: [
      { icon: 'users', label: '360° customer file', href: '/fonctionnalites#clients', desc: 'Visits, purchases, preferences on one record' },
      { icon: 'pie', label: 'RFM segments and score', href: '/fonctionnalites#segmentation', desc: 'Your customers in 8 groups, updated on their own' },
      { icon: 'bell', label: 'Leaving alert', href: '/fonctionnalites#segmentation', desc: 'Spot customers who stop coming' },
      { icon: 'chart', label: 'Evening report', href: '/fonctionnalites#pilotage', desc: 'Today’s figures sent to the manager' },
    ],
  },
  {
    title: 'Convert & retain',
    items: [
      { icon: 'calendar', label: 'Calendar and booking', href: '/fonctionnalites#agenda', desc: 'Day, week, month, per staff member' },
      { icon: 'wallet', label: 'Sales and checkout', href: '/fonctionnalites#ventes', desc: 'Check out from the appointment' },
      { icon: 'book', label: 'Quick quotes', href: '/devis', desc: 'Quotes signed online, sent on WhatsApp' },
      { icon: 'gift', label: 'Loyalty programme', href: '/fonctionnalites#fidelite', desc: 'Points, tiers and rewards' },
      { icon: 'layers', label: 'Several locations', href: '/fonctionnalites#pilotage', desc: 'All your shops and brands together' },
    ],
  },
];

export const discoverMenu: MenuItem[] = [
  { icon: 'grid', label: 'All features', href: '/fonctionnalites' },
  { icon: 'play', label: 'Guided WhatsApp connection', href: '/whatsapp#connexion' },
  { icon: 'help', label: 'Why ClientlyX', href: '/#pourquoi' },
  { icon: 'shield', label: 'Security and data', href: '/fonctionnalites#securite' },
  { icon: 'store', label: 'Marketplace', href: MARKETPLACE_URL },
];

export { families } from './families';

export const plans: Plan[] = [
  {
    id: 'gratuit',
    name: 'Free',
    who: 'To be visible and bookable, without a website',
    price: '0',
    priceCm: '0',
    onSite: true,
    features: ['Your ConnectlyX showcase in 5 minutes', 'Online booking 24/7', 'Messaging with your customers on the site', 'Deals for your quiet hours', 'Short link and QR code to share', 'No time limit'],
    card: ['1 card, QR code and link', 'Save contact, Book button', 'Customer record created for every contact', 'Manual WhatsApp follow-up', '7-day statistics', '“Made with ClientlyX” mention'],
  },
  {
    id: 'solo',
    name: 'Solo',
    who: 'The coach or small business that wants a full calendar',
    price: '9 900',
    priceCm: '7 500',
    onSite: true,
    features: ['Everything in Free', 'Automatic WhatsApp reminders: confirmation and the day before', 'AI assistant answering your customers on the showcase', '“Check my schedule”: deals suggested for your quiet slots', 'Bookings and customer journey tracking, follow-ups by messaging'],
    card: ['10 cards', 'Automatic replies to WhatsApp messages received', '30-day statistics', '“Made with ClientlyX” mention'],
  },
  {
    id: 'equipe',
    name: 'Team',
    who: 'The SME that wants to manage customers, sales and money',
    price: '25 000',
    priceCm: '19 000',
    highlight: true,
    features: ['Everything in Solo + the full software (customers, calendar, sales)', '5 users, unlimited customers, RFM segments', 'Quotes and invoices accepted on WhatsApp', 'Daily till and expenses', 'Lead tracking and targeted campaigns', 'Loyalty programme'],
    card: ['30 cards, no mention', 'Statistics per team member over 90 days', 'Business card printing 85 × 55 mm'],
  },
  {
    id: 'premium',
    name: 'Premium',
    who: 'Several sites, several brands or a sales team',
    price: '50 000',
    priceCm: '39 000',
    features: ['Everything in Team, 15 users, 5 locations', 'AI analysis: score, leaving alert, segments', 'AI agents on WhatsApp', 'PDF reports and evening report', '1 hour of training'],
    card: ['Unlimited cards', '12-month statistics', 'Contacts split by location'],
  },
  {
    id: 'entreprise',
    name: 'Enterprise',
    who: 'Networks, franchises and large teams',
    price: 'On quote',
    priceCm: 'On quote',
    features: ['Everything in Premium, users and sites to measure', 'On-site support and training', 'Connection to your other software', 'Dedicated contact person'],
    card: ['On quote: like Premium', 'Assisted set-up for the whole network'],
  },
];

export const apps: [icon: string, name: string, text: string, pack: string][] = [
  ['users', 'Customers', '360° record, RFM segments, loyalty, leads', 'Free'],
  ['mobile', 'Digital card', 'Business cards with QR code: every contact becomes a customer record; 3, 10, 30 or unlimited cards depending on the plan', 'Free'],
  ['calendar', 'Calendar', 'Appointments, classes, day-before reminders', 'Free'],
  ['message', 'Conversations', 'WhatsApp, automatic replies, AI agents', 'Solo'],
  ['route', 'Fleet management', 'Vehicles, schedule, contracts, maintenance, insurance and inspection alerts; for every sector', 'Solo'],
  ['layers', 'Stock', 'Products sold with your services, restock alerts', 'Solo'],
  ['send', 'Quotes and invoices', 'Accepted online on WhatsApp, deposits, reminders', 'Team'],
  ['wallet', 'Daily till', 'Takings per payment method, evening close', 'Team'],
  ['upload', 'Expenses', 'By category, with a photo of the receipt, monthly profit', 'Team'],
  ['pie', 'AI analysis', 'Score, leaving alert, segments, management dashboards', 'Premium'],
];

export const offers: [icon: string, title: string, text: string][] = [
  ['gift', 'Free plan', 'Customer file and follow-ups by WhatsApp link, with no time limit'],
  ['sparkles', '10 pilot businesses', 'First month free, then 50 % off for 12 months on Team'],
  ['shield', '14-day trial', 'No bank card, self set-up in a few minutes'],
  ['users', 'Referral', '1 month free for the referrer and the new customer'],
  ['wallet', 'Annual payment', '2 months free, by Mobile Money'],
];

export const pricingNote =
  'Monthly prices per business, not per user: need more users, move up a plan. Prices for Gabon. Cameroon: about 25 % less. WhatsApp marketing messages are billed directly by Meta, on your business’s bank card. Booking reminders are included.';

export const objections = [
  { q: 'I already have my notebook and WhatsApp.', a: 'ClientlyX keeps WhatsApp and replaces the notebook: every morning it tells you who to confirm, who to follow up and who has stopped coming.' },
  { q: 'It’s too expensive for me.', a: 'Start with the Free plan. Solo then costs 9,900 FCFA a month, less than one service: a single customer won back each month pays for it.' },
  { q: 'I don’t have a bank card.', a: 'The 14-day trial needs no card, and the subscription is paid by Mobile Money.' },
  { q: 'I don’t have time to enter everything.', a: 'You import your Excel file or your contacts, and we do the set-up with you on site.' },
  { q: 'My customers won’t install an app.', a: 'They have nothing to install: everything goes through WhatsApp and a booking page that opens in the browser.' },
  { q: 'Will my customers talk to a robot?', a: 'Automatic replies only handle simple questions: prices, hours, booking. For everything else, the conversation comes back to you with the full history.' },
  { q: 'What about my data?', a: 'Each business only sees its own data. Every customer’s consent is dated, and STOP is respected.' },
];
