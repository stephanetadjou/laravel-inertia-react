import { Icon } from '@/components/Icon';
import { CtaBand, Faq, PricingCards, ProblemGrid } from '@/components/sections';
import { AppCarousel } from '@/components/AppCarousel';
import { SectorTabs } from '@/components/SectorTabs';
import { DataMarketing } from '@/components/DataMarketing';
import { CrmSpotlight, WhatsAppSpotlight } from '@/components/Spotlights';
import { Button, Container, SectionTitle } from '@/components/ui';
import { content, href, tr, type Lang } from '@/lib/i18n';

// Accueil (français à /, anglais à /en). Ordre de mise en avant (24/11/2026) :
// WhatsApp et Assistant IA, CRM, data marketing, puis le reste.
export function HomePage({ lang }: { lang: Lang }) {
  const { families, links } = content(lang);
  const h = (p: string) => href(lang, p);
  return (
    <>
      <Hero lang={lang} />

      <section className="py-10">
        <Container>
          <div className="flex flex-col items-start gap-5 rounded-3xl bg-navy px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sun text-navy"><Icon name="mobile" className="h-6 w-6" /></span>
              <div className="flex flex-col gap-1">
                <p className="font-display text-xl font-bold text-white">{tr(lang, 'Nouveau : la carte de visite digitale gratuite', 'New: the free digital business card')}</p>
                <p className="text-[15px] text-[#E2D8EC]">{tr(lang, 'Prête en 5 minutes, avec QR code. Chaque contact reçu devient une fiche client dans ClientlyX.', 'Ready in 5 minutes, with a QR code. Every contact you receive becomes a customer record in ClientlyX.')}</p>
              </div>
            </div>
            <Button href={h('/carte-digitale')} variant="brand" size="lg" className="w-full md:w-auto">{tr(lang, 'Créer ma carte gratuite', 'Create my free card')}</Button>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle
            eyebrow={tr(lang, 'Le constat', 'The problem')}
            title={tr(lang, 'Vos journées sont chargées. Votre gestion ne devrait pas l’être.', 'Your days are busy. Your management shouldn’t be.')}
            lead={tr(
              lang,
              'Dans la plupart des PME, l’agenda est dans un cahier, les clients dans un téléphone et les ventes dans la tête du patron. Résultat : on perd des clients sans le savoir.',
              'In most small businesses, the calendar is in a notebook, the customers in a phone and the sales in the owner’s head. The result: customers are lost without anyone knowing.',
            )}
          />
          <ProblemGrid lang={lang} />
        </Container>
      </section>

      <WhatsAppSpotlight lang={lang} />
      <CrmSpotlight lang={lang} />
      <DataMarketing lang={lang} />
      <GrowthPlatform lang={lang} />

      <section className="py-16">
        <Container className="flex flex-col gap-8">
          <SectionTitle
            eyebrow={tr(lang, 'Votre secteur', 'Your industry')}
            title={tr(lang, 'Beauté, bien-être, santé et sport d’abord. Et tous les établissements de services.', 'Beauty, wellness, health and fitness first. And every service business.')}
            lead={tr(
              lang,
              'Choisissez votre activité puis votre métier : ClientlyX arrive réglé, avec le vocabulaire, les réservations, les relances et les tableaux de bord qui vous concernent.',
              'Choose your industry and then your trade: ClientlyX comes set up, with the vocabulary, bookings, follow-ups and dashboards that matter to you.',
            )}
          />
          <SectorTabs families={families} pitch={{}} trialHref={links.signup} lang={lang} />
        </Container>
      </section>

      <section className="py-20" id="tarifs">
        <Container className="flex flex-col gap-10">
          <SectionTitle
            center
            eyebrow={tr(lang, 'Tarifs', 'Pricing')}
            title={tr(lang, 'Un prix en FCFA, payable par Mobile Money.', 'Prices in FCFA, payable by Mobile Money.')}
            lead={tr(lang, 'Solo coûte moins qu’une prestation par mois. Une seule cliente récupérée le rembourse.', 'Solo costs less than one service a month. A single customer won back pays for it.')}
          />
          <PricingCards lang={lang} />
          <p className="text-center text-[14px] text-muted">
            {tr(lang, 'Essai de 14 jours sans carte bancaire · Paiement annuel : 2 mois offerts', '14-day trial with no bank card · Annual payment: 2 months free')} ·{' '}
            <a href={h('/tarifs')} className="font-semibold text-blue-text underline-offset-4 hover:underline">{tr(lang, 'Comparer les offres', 'Compare plans')}</a>
          </p>
        </Container>
      </section>

      <section className="bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle center eyebrow={tr(lang, 'Questions fréquentes', 'FAQ')} title={tr(lang, 'Ce que les gérants nous demandent.', 'What business owners ask us.')} />
          <Faq lang={lang} />
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

const cycle = {
  fr: [
    { n: '1', k: 'Attirer', t: 'Campagnes WhatsApp, offres et suivi des pubs', ring: 'border-green' },
    { n: '2', k: 'Réserver', t: 'Rendez-vous en ligne et rappels automatiques', ring: 'border-sun' },
    { n: '3', k: 'Connaître', t: 'Fiche client complète, segments RFM et score client', ring: 'border-blue' },
    { n: '4', k: 'Fidéliser', t: 'Relances, fidélité et clients à risque repérés', ring: 'border-navy' },
  ],
  en: [
    { n: '1', k: 'Attract', t: 'WhatsApp campaigns, offers and ad tracking', ring: 'border-green' },
    { n: '2', k: 'Book', t: 'Online booking and automatic reminders', ring: 'border-sun' },
    { n: '3', k: 'Know', t: 'Full customer record, RFM segments and customer score', ring: 'border-blue' },
    { n: '4', k: 'Retain', t: 'Follow-ups, loyalty and at-risk customers spotted', ring: 'border-navy' },
  ],
};

const piliers = {
  fr: [
    { tag: 'Growth Marketing', icon: 'message', t: 'Faire revenir vos clients', d: 'Campagnes et relances WhatsApp ciblées, programme de fidélité et réactivation des clients endormis.', href: '/piliers/growth-marketing', c: 'text-green-text' },
    { tag: 'AI-Powered CRM', icon: 'users', t: 'Connaître chaque client', d: 'Fiche unique, historique des visites et achats, segments RFM, score client et alertes sur les clients qui risquent de partir.', href: '/piliers/ai-powered-crm', c: 'text-blue-text' },
    { tag: 'Advanced Analytics', icon: 'chart', t: 'Décider avec vos chiffres', d: 'Tableau de bord clair, chiffre d’affaires par prestation et par collaborateur, rapport automatique chaque soir.', href: '/piliers/advanced-analytics', c: 'text-navy' },
    { tag: 'Dynamic Booking', icon: 'calendar', t: 'Remplir votre agenda', d: 'Réservation en ligne, agenda par collaborateur, rappels WhatsApp pour réduire les rendez-vous manqués.', href: '/piliers/dynamic-booking', c: 'text-[#7A5C00]' },
  ],
  en: [
    { tag: 'Growth Marketing', icon: 'message', t: 'Bring your customers back', d: 'Targeted WhatsApp campaigns and follow-ups, a loyalty programme and win-back of dormant customers.', href: '/piliers/growth-marketing', c: 'text-green-text' },
    { tag: 'AI-Powered CRM', icon: 'users', t: 'Know every customer', d: 'Single record, visit and purchase history, RFM segments, customer score and alerts on customers likely to leave.', href: '/piliers/ai-powered-crm', c: 'text-blue-text' },
    { tag: 'Advanced Analytics', icon: 'chart', t: 'Decide with your figures', d: 'A clear dashboard, revenue per service and per team member, an automatic report every evening.', href: '/piliers/advanced-analytics', c: 'text-navy' },
    { tag: 'Dynamic Booking', icon: 'calendar', t: 'Fill your calendar', d: 'Online booking, a calendar per team member, WhatsApp reminders to cut missed appointments.', href: '/piliers/dynamic-booking', c: 'text-[#7A5C00]' },
  ],
};

function GrowthPlatform({ lang }: { lang: Lang }) {
  return (
    <>
      <section id="plateforme" className="border-y border-line bg-white py-20">
        <Container className="flex flex-col gap-12">
          <SectionTitle
            center
            eyebrow={tr(lang, 'Une plateforme, quatre piliers', 'One platform, four pillars')}
            title={tr(lang, 'Une seule base client. Tout est connecté.', 'One customer base. Everything connected.')}
            lead={tr(
              lang,
              'Chaque rendez-vous, chaque message et chaque vente enrichit la même fiche client. Vous voyez enfin qui revient, qui part et pourquoi.',
              'Every appointment, every message and every sale enriches the same customer record. You finally see who comes back, who leaves and why.',
            )}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {piliers[lang].map((p) => (
              <a key={p.tag} href={href(lang, p.href)} className="group flex flex-col gap-3 rounded-2xl border border-line bg-soft p-7 transition hover:border-navy/30 hover:shadow-card">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-navy ring-1 ring-line"><Icon name={p.icon} className="h-6 w-6" /></span>
                <span className={`text-[12px] font-bold uppercase tracking-[0.1em] ${p.c}`}>{p.tag}</span>
                <h3 className="font-display text-xl font-bold text-navy">{p.t}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{p.d}</p>
                <span className="mt-auto pt-1 text-[15px] font-semibold text-navy group-hover:text-green-text">{tr(lang, 'En savoir plus', 'Learn more')} →</span>
              </a>
            ))}
          </div>
        </Container>
      </section>
      <section id="apercu" className="bg-navy py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle
            center
            light
            eyebrow={tr(lang, 'Aperçu de l’application', 'Inside the app')}
            title={tr(lang, 'Voyez l’application en action', 'See the app in action')}
            lead={tr(lang, 'Une interface simple, en français, utilisable sur ordinateur comme sur téléphone.', 'A simple interface, in French and English, that works on computer and phone.')}
          />
          <AppCarousel lang={lang} />
        </Container>
      </section>
    </>
  );
}

function Hero({ lang }: { lang: Lang }) {
  const { brand, links } = content(lang);
  return (
    <section className="bg-soft">
      <Container className="flex flex-col items-center gap-6 pb-16 pt-16 text-center sm:pt-24">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
          <span className="h-2 w-2 rounded-full bg-green" /> {tr(lang, 'Lancement à Libreville le 15 décembre 2026', 'Launching in Libreville on 15 December 2026')}
        </span>
        <h1 className="max-w-4xl font-display text-[2.5rem] font-bold leading-[1.05] tracking-[-0.025em] text-navy sm:text-[3.5rem] lg:text-[4rem]">
          {tr(lang, 'Reprenez le contrôle de vos clients.', 'Take back control of your customers.')} <span className="text-muted">{tr(lang, 'Décidez avec vos données.', 'Decide with your data.')}</span>
        </h1>
        <p className="max-w-2xl text-[1.15rem] leading-relaxed text-muted sm:text-[1.2rem]">
          {brand.name}{' '}
          {tr(
            lang,
            'réunit vos clients, vos rendez-vous, vos relances WhatsApp et vos chiffres dans une seule plateforme, pensée pour les PME de services en Afrique.',
            'brings your customers, appointments, WhatsApp follow-ups and figures together in one platform, built for service businesses in Africa.',
          )}
        </p>
        <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <a href={links.whatsapp} target="_blank" rel="noopener" data-source="site_whatsapp" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg bg-green px-7 text-base font-semibold text-white hover:bg-green-text"><Icon name="message" className="h-5 w-5" /> {tr(lang, 'Tester sur WhatsApp', 'Try it on WhatsApp')}</a>
          <a href={links.cardSignup} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg bg-navy px-7 text-base font-semibold text-white hover:brightness-110">{tr(lang, 'Créer ma Carte digitale gratuite', 'Create my free digital card')} <Icon name="arrow" className="h-4 w-4" /></a>
          <a href={links.demo} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg border border-line bg-white px-7 text-base font-semibold text-navy hover:border-navy/40"><Icon name="calendar" className="h-4 w-4" /> {tr(lang, 'Réserver une démo', 'Book a demo')}</a>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-muted">
          {(lang === 'en' ? ['Free plan, forever', 'No bank card', 'Mobile Money payment', 'Support on WhatsApp'] : ['Offre gratuite permanente', 'Sans carte bancaire', 'Paiement Mobile Money', 'Accompagnement sur WhatsApp']).map((g) => (
            <li key={g} className="inline-flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-green-text" strokeWidth={2.5} />{g}</li>
          ))}
        </ul>
        <div className="mt-8 w-full max-w-5xl rounded-2xl border border-line bg-white p-6 sm:p-8">
          <p className="mb-6 text-[13px] font-bold uppercase tracking-[0.14em] text-muted">{tr(lang, 'Le cycle client, de bout en bout', 'The customer cycle, end to end')}</p>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {cycle[lang].map((c) => (
              <li key={c.k} className="flex flex-col items-center gap-2.5">
                <span className={`grid h-14 w-14 place-items-center rounded-full border-2 bg-white font-display text-xl font-bold text-navy ${c.ring}`}>{c.n}</span>
                <span className="font-display text-xl font-bold text-navy">{c.k}</span>
                <span className="text-[14px] leading-snug text-muted">{c.t}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
