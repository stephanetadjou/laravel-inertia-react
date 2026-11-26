// English version of lib/pillars.ts (same slugs).

import type { PillarPage } from '../pillars';

export const pillarPages: PillarPage[] = [
  {
    slug: 'ai-powered-crm',
    tag: 'AI-Powered CRM',
    icon: 'users',
    title: 'Know every customer',
    hook: 'One record per customer, filled in automatically at every appointment, message and purchase. ClientlyX tells you who comes back, who leaves and who deserves attention.',
    problem: {
      headline: 'Your customers are scattered between the phone, the notebook and spreadsheets.',
      text: 'Nobody knows who is a good customer, who hasn’t been in for three months or who has already been followed up. Customers leave quietly, and you notice too late.',
    },
    features: [
      { title: 'The single customer record', text: 'One record per person for the whole business, even with several locations or brands: contact details, visit history, purchases, appointments, messages and WhatsApp consent.' },
      { title: 'The automatic customer journey', text: 'Contact, lead, new customer, active customer, at risk, inactive: the stage is worked out every night, with no data entry, with the history of changes.' },
      { title: 'RFM segments', text: 'Recency, frequency and amount: your customers are sorted into clear segments (champions, loyal, to wake up…), with rules you can adjust.' },
      { title: 'The score and the leaving alert', text: 'Each record gets a score from 0 to 100 and a leaving risk. Customers who drift away rise into “To do” before it is too late.' },
      { title: 'VIP customers', text: 'The best buyers of each location are spotted automatically, using thresholds you choose.' },
      { title: 'Groups and targeting', text: 'Filter by stage, segment, location, purchases, product family or trade criterion, then save the group for a follow-up or a campaign.' },
      { title: 'Import and duplicates', text: 'Import your Excel file: numbers are normalised, duplicates detected, and two records of the same person can be merged.' },
    ],
    sectors: [
      { slug: 'beaute', label: 'Beauty and salons' },
      { slug: 'sante', label: 'Health and wellness' },
      { slug: 'pro', label: 'Professional services and agencies' },
      { slug: 'vehicules', label: 'Vehicle rental' },
    ],
  },
  {
    slug: 'dynamic-booking',
    tag: 'Dynamic Booking',
    icon: 'calendar',
    title: 'Fill your calendar',
    hook: 'Your customers book on their own, 24 hours a day, and get their WhatsApp reminder the day before. You see the empty slots to fill before they are lost.',
    problem: {
      headline: 'Bookings are made by message, written by hand… and some customers don’t turn up.',
      text: 'Double bookings, oversights and empty slots cost revenue every week, and nobody measures it.',
    },
    features: [
      { title: 'Online booking', text: 'A booking page in your name, with no account to create: the customer picks the service, the staff member (or “anyone”) and a slot that is really free.' },
      { title: 'Calendar per location and per staff member', text: 'Everyone’s hours, lunch break, public holidays and leave: only available slots are offered, and never twice.' },
      { title: 'The day-before WhatsApp reminder', text: 'A message the day before with “I confirm” and “I reschedule” buttons, to reduce missed appointments.' },
      { title: 'Classes and group sessions', text: 'Regular classes with places, sign-ups and attendance, cancellations and make-up sessions.' },
      { title: 'Rooms, equipment and vehicles', text: 'A resource is never booked twice at the same time. For rental businesses: bookings per vehicle, down payment, deposit and check-in/check-out at departure and return.' },
      { title: 'Slots to fill', text: 'The occupancy engine spots quiet hours, poorly filled classes and idle vehicles, and puts them in “To do”.' },
    ],
    sectors: [
      { slug: 'beaute', label: 'Beauty and salons' },
      { slug: 'sante', label: 'Health and wellness' },
      { slug: 'sport', label: 'Fitness and wellness' },
      { slug: 'formation', label: 'Education and training' },
      { slug: 'vehicules', label: 'Vehicle rental' },
    ],
  },
  {
    slug: 'growth-marketing',
    tag: 'Growth Marketing',
    icon: 'message',
    title: 'Bring your customers back',
    hook: 'Every day, ClientlyX tells you who to follow up and with which message. On WhatsApp, the channel your customers actually read.',
    problem: {
      headline: 'Your happy customers don’t come back… because nobody follows them up.',
      text: 'Campaigns go to everyone, with no targeting or consent, and dormant customers are never woken up.',
    },
    features: [
      { title: 'Today’s actions', text: 'The list of customers to follow up today (away for a long time, quotes unanswered, payments due), with a message ready to send by WhatsApp link.' },
      { title: 'Targeted WhatsApp campaigns', text: 'With the official WhatsApp API: an approved template, a targeted group, batch sending, delivered and read statuses. Only customers who gave their consent receive marketing messages.' },
      { title: 'Follow-up at the right rhythm', text: 'Reminder of the next service, check-up or haircut based on each service’s interval; quotes followed up at 24 h then 72 h.' },
      { title: 'The loyalty programme', text: 'Points on every purchase, tiers and rewards redeemed from the customer record, per brand if needed.' },
      { title: 'Automatic replies', text: 'Welcome message, out-of-hours message and button menu (prices, hours, booking, talk to someone). Optionally, AI agents answer questions.' },
      { title: 'Tracking your ads', text: 'Every customer who came from a “Click to WhatsApp” ad keeps their source: you see what each campaign brings in.' },
    ],
    sectors: [
      { slug: 'beaute', label: 'Beauty and salons' },
      { slug: 'sport', label: 'Fitness and wellness' },
      { slug: 'pro', label: 'Professional services and agencies' },
      { slug: 'vehicules', label: 'Vehicle rental' },
    ],
  },
  {
    slug: 'advanced-analytics',
    tag: 'Advanced Analytics',
    icon: 'chart',
    title: 'Decide with your figures',
    hook: 'The figures that matter, without a spreadsheet: what pays, what is dropping and the customers to watch. And a report that arrives on its own every evening.',
    problem: {
      headline: 'Revenue is discovered at the end of the month, with no idea where it comes from.',
      text: 'No way to compare two locations, to know which service really pays or which customers are leaving.',
    },
    features: [
      { title: 'The home page in 4 figures', text: 'Your trade’s key figures as soon as you open it: today’s appointments, customers to follow up, revenue, and what to optimise.' },
      { title: 'The evening report', text: 'Every evening, the manager receives the day’s summary: sales, appointments, new customers and follow-ups done.' },
      { title: 'Management dashboards', text: 'Six dashboards filtered by period, location, segment or family, compared with the previous period and last year.' },
      { title: 'PDF reports', text: 'Management, loyalty, location, follow-up by segment and customer record reports, to download or receive every month.' },
      { title: 'Sales analysis', text: 'Import your till’s sales: net revenue, average basket, product families, multi-brand customers and cross-selling.' },
      { title: 'Trade dashboards', text: 'Occupancy and revenue per vehicle for rental businesses, learner tracking for schools, active members for fitness.' },
    ],
    sectors: [
      { slug: 'pro', label: 'Professional services and agencies' },
      { slug: 'vehicules', label: 'Vehicle rental' },
      { slug: 'formation', label: 'Education and training' },
      { slug: 'sante', label: 'Health and wellness' },
    ],
  },
];
