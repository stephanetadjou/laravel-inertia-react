import { Icon } from '@/components/Icon';
import { CtaBand } from '@/components/sections';
import { Button, Container, SectionTitle, StatusBadge } from '@/components/ui';
import { href, linksFor, tr, type Lang } from '@/lib/i18n';
import type { Status } from '@/lib/site';

// Page « Assistant IA » : l'assistant WhatsApp qui remplit l'agenda.
// Règle : « dispo » seulement pour ce qui tourne dans l'app ; le reste est marqué « Bientôt ».
// Le vocal est prévu en V2 : il n'est pas présenté ici.

type Feature = { icon: string; title: string; text: string; status: Status };

const C = {
  fr: {
    badge: 'Assistant IA ClientlyX',
    h1a: 'Chaque message devient',
    h1b: 'un rendez-vous.',
    lead: 'L’assistant répond à vos clients sur WhatsApp, jour et nuit, avec vos prix, vos horaires et vos vrais créneaux libres. Il réserve, il note le besoin du client, et il vous passe la main quand il le faut.',
    trust: ['Sans carte bancaire', 'Gratuit pour commencer', 'Vous gardez la main'],
    stats: [['24/7', 'Réponses le soir et le week-end'], ['Quelques s', 'Pour répondre au client'], ['2 créneaux', 'Proposés, vraiment libres'], ['1 clic', 'Pour reprendre la conversation']],
    chat: {
      shop: 'Salon Kalia',
      sub: 'Assistant ClientlyX · en ligne',
      q: 'Bonjour, une coupe samedi matin c’est possible ?',
      a1: 'Bonjour ! Oui, deux créneaux sont libres samedi :',
      slots: ['9 h 30', '11 h'],
      me: '11 h',
      a2: 'C’est réservé : samedi à 11 h ✅ Vous recevrez un rappel la veille.',
      panel: 'Ce que l’assistant a compris',
      rows: [['Demande', 'Prendre RDV'], ['Prestation', 'Coupe'], ['Moment', 'Samedi matin'], ['Résultat', 'RDV confirmé']],
    },
    flowEye: 'Le parcours d’un message',
    flowTitle: 'Du message reçu au rendez-vous, sans attendre.',
    flowLead: 'Chaque message suit le même chemin. L’assistant comprend, vérifie vos règles et votre base, puis répond, réserve ou passe la main à votre équipe.',
    flow: [
      ['message', 'Message du client', 'Texte ou bouton, à toute heure'],
      ['sparkles', 'Compréhension', 'Prix, horaires, RDV, devis, rappel…'],
      ['book', 'Vos règles et votre base', 'Fiches, catalogue, horaires, interdits'],
      ['calendar', 'Réponse ou RDV', 'Créneaux réels, confirmation immédiate'],
      ['users', 'Passage à l’équipe', 'Avec tout l’historique, si besoin'],
    ],
    featEye: 'Fonctionnalités',
    featTitle: 'L’assistant absorbe le volume. Vous gardez la main.',
    featLead: 'Chaque réglage a été pensé pour que votre équipe intervienne moins souvent, mais toujours au bon moment.',
    features: [
      { icon: 'calendar', title: 'Rendez-vous dans WhatsApp', text: 'Il propose vos vrais créneaux libres par boutons, confirme, et sait annuler ou décaler un rendez-vous existant. Jamais de double réservation.', status: 'dispo' },
      { icon: 'message', title: 'Plusieurs questions, une réponse', text: '« C’est combien et vous êtes ouverts dimanche ? » : il répond à tout ce qu’il sait, et transmet le reste à l’équipe.', status: 'dispo' },
      { icon: 'users', title: 'Reprise en main en un clic', text: 'Depuis Discussions, vous répondez vous-même quand vous voulez. Le client qui demande un humain vous est passé avec l’historique.', status: 'dispo' },
      { icon: 'inbox', title: 'Le besoin noté sur la fiche', text: 'Devis, démo, essai ou rappel : il demande le besoin et le nom, crée la fiche client et la tâche dans « À faire ».', status: 'dispo' },
      { icon: 'route', title: 'Prospects suivis par étapes', text: 'Chaque nouveau contact entre dans votre suivi des prospects, avec la pub qui l’a amené et la relance au bon moment.', status: 'dispo' },
      { icon: 'pie', title: 'Instinct prospects', text: 'Chaud, à suivre ou froid : chaque conversation est classée pour savoir qui rappeler en premier.', status: 'bientot' },
      { icon: 'layers', title: 'Résumé de conversation', text: 'Une longue conversation résumée en quelques lignes avant que vous repreniez la main.', status: 'bientot' },
      { icon: 'clock', title: 'Heures creuses en priorité', text: 'Quand c’est possible, il propose d’abord les créneaux des jours calmes pour équilibrer votre agenda.', status: 'bientot' },
    ] as Feature[],
    kbEye: 'Base de connaissances',
    kbTitle: 'Il répond avec vos mots, pas avec des inventions.',
    kbLead: 'Présentation, prestations, horaires, règles et questions fréquentes : vous remplissez votre base à l’écran ou depuis un modèle Excel. Le catalogue et les horaires sont ajoutés d’office.',
    kbPoints: [
      'Il ne donne jamais un prix, une adresse ou une disponibilité absente de votre base',
      'Une question sans réponse devient une tâche pour l’équipe',
      'La réponse de l’équipe est gardée, et n’entre dans la base qu’après votre validation',
      'Sujets interdits : il ne les aborde pas et passe la main',
    ],
    kbCard: [['« Vous faites les tresses ? »', 'Prestations · 15 000 FCFA, 2 h'], ['« Vous êtes où ? »', 'Présentation · Louis, après la pharmacie'], ['« Je peux payer par Airtel ? »', 'Règles · Mobile Money accepté']],
    afterEye: 'Notre différence',
    afterTitle: 'Après la conversation, tout continue dans ClientlyX.',
    afterLead: 'Un assistant seul s’arrête à la réponse. Avec ClientlyX, le rendez-vous, le client et la suite sont au même endroit.',
    after: [['calendar', 'Agenda', 'Le RDV arrive dans l’agenda, avec le rappel de la veille'], ['send', 'Devis et factures', 'Acceptés en ligne sur WhatsApp'], ['gift', 'Fidélité', 'Points et récompenses à chaque visite'], ['bell', 'Relances', 'Clients à faire revenir, chaque jour'], ['chart', 'Rapport du soir', 'Les chiffres du jour envoyés au dirigeant']],
    statsEye: 'Suivi en direct',
    statsTitle: 'Votre service client, mesuré.',
    statsLead: 'Dans l’onglet Suivi de l’assistant : ce qu’il a réglé seul, ce qu’il vous a passé, et ce que ça rapporte.',
    statsCards: [['Réponses seules', 'Questions réglées sans l’équipe'], ['Passages à l’équipe', 'Conversations reprises par un humain'], ['RDV obtenus', 'Rendez-vous pris par l’assistant'], ['Demandes', 'Devis, démos, essais et rappels notés']],
    secEye: 'Sécurité',
    secTitle: 'Vos données restent les vôtres.',
    sec: [['shield', 'Données séparées', 'Chaque entreprise ne voit que ses données, vérifié par des tests automatiques'], ['wallet', 'Identifiants chiffrés', 'Vos identifiants WhatsApp sont chiffrés en base'], ['users', 'Rôles et droits', 'Chacun ne voit que ce qui le concerne'], ['layers', 'Journal et export', 'Journal des actions sensibles, export CSV de vos données']],
    ctaTry: 'Essayer gratuitement',
    ctaWa: 'Tester sur WhatsApp',
    ctaDemo: 'Réserver une démo',
    connect: 'Connexion par l’API officielle de WhatsApp (Meta), guidée pas à pas.',
    help: 'Voir le guide de mise en ligne',
  },
  en: {
    badge: 'ClientlyX AI assistant',
    h1a: 'Every message becomes',
    h1b: 'an appointment.',
    lead: 'The assistant answers your customers on WhatsApp, day and night, with your prices, your hours and your real free slots. It books, records the customer’s need, and hands over to you when needed.',
    trust: ['No bank card', 'Free to start', 'You stay in control'],
    stats: [['24/7', 'Answers in the evening and at weekends'], ['Seconds', 'To answer the customer'], ['2 slots', 'Offered, really free'], ['1 click', 'To take the conversation back']],
    chat: {
      shop: 'Salon Kalia',
      sub: 'ClientlyX assistant · online',
      q: 'Hello, is a haircut possible on Saturday morning?',
      a1: 'Hello! Yes, two slots are free on Saturday:',
      slots: ['9:30 am', '11 am'],
      me: '11 am',
      a2: 'Booked: Saturday at 11 am ✅ You’ll get a reminder the day before.',
      panel: 'What the assistant understood',
      rows: [['Request', 'Book'], ['Service', 'Haircut'], ['When', 'Saturday morning'], ['Result', 'Appointment confirmed']],
    },
    flowEye: 'The journey of a message',
    flowTitle: 'From message to appointment, with no waiting.',
    flowLead: 'Every message follows the same path. The assistant understands, checks your rules and knowledge base, then answers, books or hands over to your team.',
    flow: [
      ['message', 'Customer message', 'Text or button, at any hour'],
      ['sparkles', 'Understanding', 'Prices, hours, booking, quote, call back…'],
      ['book', 'Your rules and base', 'Entries, catalogue, hours, forbidden topics'],
      ['calendar', 'Answer or booking', 'Real slots, instant confirmation'],
      ['users', 'Hand-over to the team', 'With the full history, if needed'],
    ],
    featEye: 'Features',
    featTitle: 'The assistant takes the volume. You stay in control.',
    featLead: 'Every setting is designed so your team steps in less often, but always at the right time.',
    features: [
      { icon: 'calendar', title: 'Appointments in WhatsApp', text: 'It offers your real free slots with buttons, confirms, and can cancel or move an existing appointment. Never a double booking.', status: 'dispo' },
      { icon: 'message', title: 'Several questions, one answer', text: '“How much is it and are you open on Sunday?”: it answers everything it knows, and passes the rest to the team.', status: 'dispo' },
      { icon: 'users', title: 'Take back control in one click', text: 'From Conversations, you answer yourself whenever you want. A customer who asks for a human is handed to you with the history.', status: 'dispo' },
      { icon: 'inbox', title: 'The need noted on the record', text: 'Quote, demo, trial or call back: it asks for the need and the name, creates the customer record and the task in “To do”.', status: 'dispo' },
      { icon: 'route', title: 'Leads tracked by stage', text: 'Every new contact enters your lead tracking, with the ad that brought them and the follow-up at the right time.', status: 'dispo' },
      { icon: 'pie', title: 'Lead instinct', text: 'Hot, to follow or cold: every conversation is ranked so you know who to call first.', status: 'bientot' },
      { icon: 'layers', title: 'Conversation summary', text: 'A long conversation summed up in a few lines before you take over.', status: 'bientot' },
      { icon: 'clock', title: 'Quiet hours first', text: 'When possible, it offers slots on quiet days first to balance your calendar.', status: 'bientot' },
    ] as Feature[],
    kbEye: 'Knowledge base',
    kbTitle: 'It answers with your words, not with guesses.',
    kbLead: 'Presentation, services, hours, rules and frequent questions: you fill your base on screen or from an Excel template. The catalogue and hours are added automatically.',
    kbPoints: [
      'It never gives a price, an address or an availability missing from your base',
      'An unanswered question becomes a task for the team',
      'The team’s answer is kept, and only enters the base after you approve it',
      'Forbidden topics: it doesn’t discuss them and hands over',
    ],
    kbCard: [['“Do you do braids?”', 'Services · 15,000 FCFA, 2 h'], ['“Where are you?”', 'Presentation · Louis, after the pharmacy'], ['“Can I pay with Airtel?”', 'Rules · Mobile Money accepted']],
    afterEye: 'What makes us different',
    afterTitle: 'After the conversation, everything continues in ClientlyX.',
    afterLead: 'An assistant on its own stops at the answer. With ClientlyX, the appointment, the customer and what comes next are in one place.',
    after: [['calendar', 'Calendar', 'The appointment lands in the calendar, with the day-before reminder'], ['send', 'Quotes and invoices', 'Accepted online on WhatsApp'], ['gift', 'Loyalty', 'Points and rewards at every visit'], ['bell', 'Follow-ups', 'Customers to bring back, every day'], ['chart', 'Evening report', 'Today’s figures sent to the manager']],
    statsEye: 'Live tracking',
    statsTitle: 'Your customer service, measured.',
    statsLead: 'In the assistant’s Tracking tab: what it handled alone, what it passed to you, and what it brings in.',
    statsCards: [['Answered alone', 'Questions handled without the team'], ['Hand-overs', 'Conversations taken back by a human'], ['Bookings', 'Appointments made by the assistant'], ['Requests', 'Quotes, demos, trials and call backs recorded']],
    secEye: 'Security',
    secTitle: 'Your data stays yours.',
    sec: [['shield', 'Separated data', 'Each business only sees its own data, checked by automated tests'], ['wallet', 'Encrypted credentials', 'Your WhatsApp credentials are encrypted in the database'], ['users', 'Roles and rights', 'Everyone only sees what concerns them'], ['layers', 'Log and export', 'Log of sensitive actions, CSV export of your data']],
    ctaTry: 'Try it free',
    ctaWa: 'Try it on WhatsApp',
    ctaDemo: 'Book a demo',
    connect: 'Connected through the official WhatsApp API (Meta), guided step by step.',
    help: 'See the go-live guide',
  },
};

export function AssistantPage({ lang }: { lang: Lang }) {
  const c = C[lang];
  const links = linksFor(lang);
  return (
    <>
      {/* Héros */}
      <section className="relative overflow-hidden border-b border-line bg-soft">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_80%_35%,rgba(232,89,12,.10),transparent)]" />
        <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="flex min-w-0 flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
              <Icon name="sparkles" className="h-4 w-4 text-green-text" /> {c.badge}
            </span>
            <h1 className="font-display text-[2.5rem] font-bold leading-[1.04] tracking-[-0.025em] text-navy sm:text-[3.4rem]">
              {c.h1a} <span className="text-green-text">{c.h1b}</span>
            </h1>
            <p className="max-w-xl text-[1.12rem] leading-relaxed text-muted">{c.lead}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={links.signup} className="inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-green px-7 font-semibold text-white hover:bg-green-text">{c.ctaTry} <Icon name="arrow" className="h-4 w-4" /></a>
              <a href={links.whatsapp} target="_blank" rel="noopener" data-source="site_whatsapp" className="inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-7 font-semibold text-navy hover:border-navy/40"><Icon name="message" className="h-5 w-5 text-[#128C7E]" /> {c.ctaWa}</a>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-muted">
              {c.trust.map((g) => (
                <li key={g} className="inline-flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-green-text" strokeWidth={2.5} />{g}</li>
              ))}
            </ul>
          </div>
          <DemoChat lang={lang} />
        </Container>
        <Container className="relative pb-12">
          <dl className="grid overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-4 sm:divide-x sm:divide-line">
            {c.stats.map(([v, l]) => (
              <div key={l} className="flex flex-col gap-1 border-b border-line p-5 last:border-b-0 sm:border-b-0">
                <dt className="font-display text-[1.8rem] font-bold text-navy">{v}</dt>
                <dd className="text-[14px] text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Parcours d'un message */}
      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.flowEye} title={c.flowTitle} lead={c.flowLead} />
          <ol className="grid gap-3 md:grid-cols-5">
            {c.flow.map(([icon, t, d], i) => (
              <li key={t} className={`relative flex flex-col gap-2 rounded-2xl border p-5 ${i === 3 ? 'border-navy bg-navy text-white' : 'border-line bg-white'}`}>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${i === 3 ? 'bg-white/10 text-green' : 'bg-blue-soft text-navy'}`}><Icon name={icon} className="h-5 w-5" /></span>
                <span className={`text-[12px] font-bold tabular-nums tracking-[0.14em] ${i === 3 ? 'text-white/70' : 'text-muted'}`}>{String(i + 1).padStart(2, '0')}</span>
                <p className={`font-display text-[17px] font-bold ${i === 3 ? 'text-white' : 'text-navy'}`}>{t}</p>
                <p className={`text-[14px] leading-snug ${i === 3 ? 'text-[#E2D8EC]' : 'text-muted'}`}>{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Fonctionnalités */}
      <section className="border-y border-line bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.featEye} title={c.featTitle} lead={c.featLead} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.features.map((f) => (
              <div key={f.title} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-soft text-navy"><Icon name={f.icon} className="h-5 w-5" /></span>
                  <StatusBadge status={f.status} lang={lang} />
                </div>
                <h3 className="font-display text-[17px] font-bold text-navy">{f.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Base de connaissances */}
      <section className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <SectionTitle eyebrow={c.kbEye} title={c.kbTitle} lead={c.kbLead} />
            <ul className="flex flex-col gap-3">
              {c.kbPoints.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[16px] leading-snug text-ink"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-green-text" strokeWidth={2.6} /> {p}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            {c.kbCard.map(([q, a]) => (
              <div key={q} className="flex flex-col gap-1 p-5">
                <p className="font-display text-[16px] font-bold text-navy">{q}</p>
                <p className="text-[14px] text-muted">{a}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Après la conversation */}
      <section className="bg-navy py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle light eyebrow={c.afterEye} title={c.afterTitle} lead={c.afterLead} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {c.after.map(([icon, t, d]) => (
              <div key={t} className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-green text-white"><Icon name={icon} className="h-5 w-5" /></span>
                <p className="font-display text-[17px] font-bold text-white">{t}</p>
                <p className="text-[14px] leading-relaxed text-[#D3C7DF]">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Suivi */}
      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.statsEye} title={c.statsTitle} lead={c.statsLead} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.statsCards.map(([t, d], i) => (
              <div key={t} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6">
                <span className={`h-1.5 w-10 rounded-full ${['bg-green', 'bg-sun', 'bg-blue', 'bg-navy'][i]}`} />
                <p className="font-display text-[18px] font-bold text-navy">{t}</p>
                <p className="text-[14.5px] text-muted">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Sécurité */}
      <section className="border-y border-line bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.secEye} title={c.secTitle} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.sec.map(([icon, t, d]) => (
              <div key={t} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5">
                <Icon name={icon} className="h-6 w-6 text-blue-text" />
                <p className="font-display text-[17px] font-bold text-navy">{t}</p>
                <p className="text-[14.5px] text-muted">{d}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-white p-6 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-ink">{c.connect}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button href={href(lang, '/aide/mettre-assistant-en-ligne')} variant="outline">{c.help}</Button>
              <Button href={links.demo} variant="dark">{c.ctaDemo}</Button>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

function DemoChat({ lang }: { lang: Lang }) {
  const c = C[lang].chat;
  return (
    <div className="grid min-w-0 gap-4 sm:grid-cols-[1fr_220px] lg:grid-cols-1 xl:grid-cols-[1fr_220px]">
      <div className="overflow-hidden rounded-[2rem] border-[8px] border-navy bg-[#EFEAE2] shadow-float">
        <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Icon name="bot" className="h-5 w-5" /></span>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold">{c.shop}</p>
            <p className="text-[11px] text-white/75">{c.sub}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 px-3 py-4 text-[13.5px] leading-snug" aria-label={tr(lang, 'Exemple de conversation', 'Sample conversation')}>
          <p className="hx-msg ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#D9FDD3] px-3 py-2 shadow-sm" style={{ animationDelay: '0.3s' }}>{c.q}</p>
          <div className="hx-msg flex flex-col items-start gap-1.5" style={{ animationDelay: '1.2s' }}>
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">{c.a1}</p>
            <div className="flex gap-1.5">
              {c.slots.map((s) => (
                <span key={s} className={`rounded-full border px-3 py-1 text-[12.5px] font-semibold ${s === c.me ? 'border-[#075E54] bg-[#075E54] text-white' : 'border-[#075E54]/30 bg-white text-[#075E54]'}`}>{s}</span>
              ))}
            </div>
          </div>
          <p className="hx-msg ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#D9FDD3] px-3 py-2 shadow-sm" style={{ animationDelay: '2.1s' }}>{c.me}</p>
          <p className="hx-msg max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm" style={{ animationDelay: '3s' }}>{c.a2}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 shadow-card">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-green-text">{c.panel}</p>
        <dl className="flex flex-col divide-y divide-line text-[13.5px]">
          {c.rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 py-2">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-semibold text-navy">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
