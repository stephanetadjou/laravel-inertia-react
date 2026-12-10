import { Icon } from '@/components/Icon';
import { CtaBand } from '@/components/sections';
import { Container, SectionTitle } from '@/components/ui';
import { href, linksFor, type Lang, withBase } from '@/lib/i18n';

// Page « Démo » : ce que montre la démo (captures de l'app), et trois façons de
// voir ClientlyX : réserver un créneau, tester l'assistant sur WhatsApp, essayer seul.

const C = {
  fr: {
    eyebrow: 'Démo',
    h1: 'Voyez ClientlyX tourner sur votre activité.',
    lead: '30 minutes avec nous, sur votre téléphone, avec vos prestations et vos clients. À Libreville sur place, ailleurs en appel vidéo WhatsApp.',
    book: 'Choisir mon créneau',
    wa: 'Tester l’assistant sur WhatsApp',
    trial: 'Essayer seul, gratuitement',
    waysEye: 'Trois façons de découvrir',
    waysTitle: 'Choisissez celle qui vous va.',
    ways: [
      ['calendar', 'Démo accompagnée', 'Réservez 30 minutes. Nous montrons l’application sur votre cas et répondons à vos questions.', 'Choisir un créneau'],
      ['message', 'Tester l’assistant', 'Écrivez-nous sur WhatsApp comme un client : l’assistant répond, propose un créneau et réserve.', 'Écrire sur WhatsApp'],
      ['sparkles', 'Essai gratuit', 'Créez votre compte en 2 minutes, sans carte bancaire, et explorez à votre rythme.', 'Créer mon compte'],
    ],
    seeEye: 'Ce que vous verrez',
    seeTitle: 'Les écrans que vous utiliserez chaque jour.',
    shots: [
      ['ma-journee', 'Ma journée', 'Les clients du jour, les rendez-vous et ce qui demande votre attention.'],
      ['discussions', 'Discussions', 'Toutes les conversations WhatsApp, l’assistant et l’équipe au même endroit.'],
      ['fiches-clients', 'Fiches clients', 'Visites, achats, segment et source de la pub sur une seule fiche.'],
      ['actions-du-jour', 'À faire', 'Les clients à relancer aujourd’hui, avec le message prêt à envoyer.'],
    ],
    stepsEye: 'Déroulé',
    stepsTitle: 'Comment se passe la démo.',
    steps: [
      ['Diagnostic', '10 minutes sur votre activité et ce que vous voulez améliorer.'],
      ['Démonstration', 'L’application sur votre problème principal : rendez-vous, relances ou données.'],
      ['Essai de 14 jours', 'Avec vos clients importés et votre numéro WhatsApp connecté.'],
      ['Point ensemble', 'Après 2 semaines, nous regardons les résultats avec vous.'],
    ],
    other: 'Vous préférez qu’on vous rappelle ?',
    otherLink: 'Laisser vos coordonnées',
  },
  en: {
    eyebrow: 'Demo',
    h1: 'See ClientlyX running on your business.',
    lead: '30 minutes with us, on your phone, with your services and your customers. On site in Libreville, elsewhere by WhatsApp video call.',
    book: 'Pick my slot',
    wa: 'Try the assistant on WhatsApp',
    trial: 'Try it alone, for free',
    waysEye: 'Three ways to discover',
    waysTitle: 'Choose the one that suits you.',
    ways: [
      ['calendar', 'Guided demo', 'Book 30 minutes. We show the app on your case and answer your questions.', 'Pick a slot'],
      ['message', 'Try the assistant', 'Write to us on WhatsApp like a customer: the assistant answers, offers a slot and books it.', 'Write on WhatsApp'],
      ['sparkles', 'Free trial', 'Create your account in 2 minutes, no credit card, and explore at your own pace.', 'Create my account'],
    ],
    seeEye: 'What you will see',
    seeTitle: 'The screens you will use every day.',
    shots: [
      ['ma-journee', 'My day', 'Today’s customers, appointments and what needs your attention.'],
      ['discussions', 'Conversations', 'Every WhatsApp conversation, the assistant and the team in one place.'],
      ['fiches-clients', 'Customer records', 'Visits, purchases, segment and ad source on one record.'],
      ['actions-du-jour', 'To do', 'Customers to follow up today, with the message ready to send.'],
    ],
    stepsEye: 'How it works',
    stepsTitle: 'How the demo goes.',
    steps: [
      ['Diagnosis', '10 minutes on your business and what you want to improve.'],
      ['Demo', 'The app on your main problem: bookings, follow-ups or data.'],
      ['14-day trial', 'With your customers imported and your WhatsApp number connected.'],
      ['Review together', 'After 2 weeks, we look at the results with you.'],
    ],
    other: 'Would you rather we call you back?',
    otherLink: 'Leave your details',
  },
};

export function DemoPage({ lang }: { lang: Lang }) {
  const c = C[lang];
  const links = linksFor(lang);
  const wayHref = [links.demo, links.whatsapp, links.signup];

  return (
    <>
      <section className="border-b border-line bg-soft">
        <Container className="flex flex-col gap-6 py-16 sm:py-20">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
            <Icon name="play" className="h-4 w-4 text-green-text" /> {c.eyebrow}
          </span>
          <h1 className="max-w-4xl font-display text-[2.4rem] font-bold leading-[1.06] tracking-[-0.02em] text-navy sm:text-[3.2rem]">{c.h1}</h1>
          <p className="max-w-2xl text-[1.15rem] leading-relaxed text-muted">{c.lead}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={links.demo} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg bg-green px-7 font-semibold text-white hover:brightness-110"><Icon name="calendar" className="h-4 w-4" /> {c.book}</a>
            <a href={links.whatsapp} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg border border-line bg-white px-7 font-semibold text-navy hover:border-navy/40"><Icon name="message" className="h-4 w-4" /> {c.wa}</a>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.waysEye} title={c.waysTitle} />
          <div className="grid gap-5 md:grid-cols-3">
            {c.ways.map(([icon, title, text, cta], i) => (
              <a key={title} href={withBase(wayHref[i])} className="group flex flex-col gap-3 rounded-3xl border border-line p-7 hover:border-navy/30 hover:shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-soft text-navy ring-1 ring-line"><Icon name={icon} className="h-5 w-5" /></span>
                <p className="font-display text-[20px] font-bold text-navy">{title}</p>
                <p className="text-[15px] leading-relaxed text-muted">{text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-2 font-semibold text-green-text">{cta} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
              </a>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-line bg-soft py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.seeEye} title={c.seeTitle} />
          <div className="grid gap-6 md:grid-cols-2">
            {c.shots.map(([img, title, text]) => (
              <figure key={img} className="overflow-hidden rounded-3xl border border-line bg-white">
                <img src={`/images/app/${img}.webp`} alt={title} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                <figcaption className="flex flex-col gap-1 p-5">
                  <span className="font-display text-[18px] font-bold text-navy">{title}</span>
                  <span className="text-[15px] text-muted">{text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.stepsEye} title={c.stepsTitle} />
          <ol className="grid gap-5 md:grid-cols-4">
            {c.steps.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-3xl border border-line p-6">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-green text-[14px] font-bold text-white">{i + 1}</span>
                <p className="font-display text-[17px] font-bold text-navy">{title}</p>
                <p className="text-[15px] text-muted">{text}</p>
              </li>
            ))}
          </ol>
          <p className="text-[15px] text-muted">
            {c.other}{' '}
            <a href={href(lang, '/contact')} className="font-semibold text-green-text hover:underline">{c.otherLink}</a>
          </p>
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

