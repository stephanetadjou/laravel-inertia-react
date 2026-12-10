import { Icon } from '@/components/Icon';
import { CtaBand } from '@/components/sections';
import { Container, SectionTitle } from '@/components/ui';
import { href, type Lang } from '@/lib/i18n';
import { WHATSAPP_DISPLAY } from '@/lib/site';

// Page « À propos » : ClientlyX, by Mercure Solutions (Libreville).

const C = {
  fr: {
    eyebrow: 'À propos',
    h1: 'Nous aidons les PME africaines à mieux connaître leurs clients.',
    lead: 'ClientlyX est né à Libreville d’un constat simple, fait sur le terrain auprès des salons, des salles de sport, des agences et des boutiques.',
    pbEye: 'Le problème constaté',
    pbTitle: 'Trois problèmes, partout les mêmes.',
    problems: [
      ['pie', 'Manque d’analyse des données clients', 'Pas de segments ni d’analyse RFM : on ne sait pas qui sont les meilleurs clients, quand ils vont revenir, ni lesquels sont sur le point de partir. Et sans analyse, pas de campagnes SMS ou WhatsApp personnalisées : tout le monde reçoit le même message, ou personne.'],
      ['users', 'Mauvais suivi des clients', 'Pas de fiche client, pas de relance au bon moment : un bon client arrête de venir et personne ne s’en rend compte avant qu’il soit chez un concurrent.'],
      ['message', 'Pas d’assistant client', 'Les messages WhatsApp arrivent toute la journée, le soir et le week-end. Sans assistant, les questions restent sans réponse et les rendez-vous se perdent.'],
    ],
    pbEnd: 'Notre conviction : chaque salon, salle de sport, agence ou boutique doit pouvoir connaître et fidéliser ses clients comme une grande enseigne.',
    missionEye: 'Notre mission',
    missionTitle: 'Connaître vos clients. Leur parler au bon moment. Faire grandir votre activité.',
    missionText: 'Une seule application, pensée pour le téléphone, qui transforme chaque message WhatsApp en fiche client, chaque prospect en rendez-vous et chaque ancien client en visite de retour.',
    valuesEye: 'Ce qui nous guide',
    valuesTitle: 'Simple, utile, honnête.',
    values: [
      ['mobile', 'Pensé pour le téléphone', 'Tout se fait depuis un smartphone, même avec une connexion moyenne.'],
      ['message', 'WhatsApp officiel', 'Uniquement l’API officielle de Meta : votre numéro ne risque pas d’être bloqué.'],
      ['shield', 'Vos données restent les vôtres', 'Données séparées par entreprise, identifiants chiffrés, export à tout moment.'],
      ['wallet', 'Prix africains', 'Paiement par Mobile Money, une offre gratuite et des prix en FCFA.'],
    ],
    teamEye: 'Qui sommes-nous',
    teamTitle: 'ClientlyX, by Mercure Solutions.',
    teamText: 'Mercure Solutions est une entreprise de Libreville spécialisée dans les solutions digitales, le data marketing et le cloud. Elle s’appuie sur Microsoft Azure et sur la plateforme WhatsApp Business de Meta. ClientlyX est son application de gestion de la relation client.',
    facts: [['Libreville', 'Gabon'], ['Français et anglais', 'Application et support'], ['Mobile Money', 'Paiement local']],
    contact: 'Nous écrire',
  },
  en: {
    eyebrow: 'About',
    h1: 'We help African SMEs know their customers better.',
    lead: 'ClientlyX was born in Libreville from a simple observation, made on the ground with salons, gyms, agencies and shops.',
    pbEye: 'The problem we saw',
    pbTitle: 'Three problems, the same everywhere.',
    problems: [
      ['pie', 'No customer data analysis', 'No segments, no RFM analysis: nobody knows who the best customers are, when they will come back, or which ones are about to leave. And without analysis, there are no personalised SMS or WhatsApp campaigns: everyone gets the same message, or nobody does.'],
      ['users', 'Poor customer follow-up', 'No customer record, no follow-up at the right time: a good customer stops coming and nobody notices until they are with a competitor.'],
      ['message', 'No customer assistant', 'WhatsApp messages arrive all day, in the evening and at weekends. Without an assistant, questions go unanswered and bookings are lost.'],
    ],
    pbEnd: 'Our belief: every salon, gym, agency or shop should be able to know and keep its customers like a big brand.',
    missionEye: 'Our mission',
    missionTitle: 'Know your customers. Talk to them at the right time. Grow your business.',
    missionText: 'One app, built for the phone, that turns every WhatsApp message into a customer record, every prospect into an appointment and every past customer into a return visit.',
    valuesEye: 'What guides us',
    valuesTitle: 'Simple, useful, honest.',
    values: [
      ['mobile', 'Built for the phone', 'Everything works from a smartphone, even on an average connection.'],
      ['message', 'Official WhatsApp', 'Only Meta’s official API: your number is not at risk of being blocked.'],
      ['shield', 'Your data stays yours', 'Data separated per business, encrypted credentials, export at any time.'],
      ['wallet', 'African pricing', 'Mobile Money payment, a free plan and prices in FCFA.'],
    ],
    teamEye: 'Who we are',
    teamTitle: 'ClientlyX, by Mercure Solutions.',
    teamText: 'Mercure Solutions is a Libreville company specialised in digital solutions, data marketing and cloud. It builds on Microsoft Azure and Meta’s WhatsApp Business platform. ClientlyX is its customer relationship app.',
    facts: [['Libreville', 'Gabon'], ['French and English', 'App and support'], ['Mobile Money', 'Local payment']],
    contact: 'Write to us',
  },
};

export function AboutPage({ lang }: { lang: Lang }) {
  const c = C[lang];
  return (
    <>
      <section className="border-b border-line bg-soft">
        <Container className="flex flex-col gap-6 py-16 sm:py-20">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
            <Icon name="heart" className="h-4 w-4 text-green-text" /> {c.eyebrow}
          </span>
          <h1 className="max-w-4xl font-display text-[2.4rem] font-bold leading-[1.06] tracking-[-0.02em] text-navy sm:text-[3.2rem]">{c.h1}</h1>
          <p className="max-w-3xl text-[1.15rem] leading-relaxed text-muted">{c.lead}</p>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.pbEye} title={c.pbTitle} />
          <div className="grid gap-5 md:grid-cols-3">
            {c.problems.map(([icon, title, text], i) => (
              <div key={title} className="flex flex-col gap-4 rounded-3xl border border-line p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFF4E6] text-[#B8460A]"><Icon name={icon} className="h-5 w-5" /></span>
                  <span className="font-display text-[28px] font-bold text-line">0{i + 1}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="font-display text-[18px] font-bold text-navy">{title}</p>
                  <p className="text-[15px] leading-relaxed text-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="max-w-3xl font-display text-[1.25rem] font-semibold leading-snug text-navy">{c.pbEnd}</p>
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <SectionTitle eyebrow={c.missionEye} title={c.missionTitle} />
          <p className="text-[1.1rem] leading-relaxed text-muted">{c.missionText}</p>
        </Container>
      </section>

      <section className="border-y border-line bg-soft py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={c.valuesEye} title={c.valuesTitle} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.values.map(([icon, title, text]) => (
              <div key={title} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-soft text-navy ring-1 ring-line"><Icon name={icon} className="h-5 w-5" /></span>
                <p className="font-display text-[18px] font-bold text-navy">{title}</p>
                <p className="text-[15px] leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="flex flex-col gap-5">
            <SectionTitle eyebrow={c.teamEye} title={c.teamTitle} />
            <p className="text-[1.05rem] leading-relaxed text-muted">{c.teamText}</p>
            <a href={href(lang, '/contact')} className="inline-flex w-fit items-center gap-1.5 font-semibold text-green-text hover:underline">{c.contact} <Icon name="arrow" className="h-4 w-4" /></a>
          </div>
          <div className="flex flex-col gap-3 rounded-3xl bg-navy p-7 text-white">
            {c.facts.map(([a, b]) => (
              <div key={a} className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                <span className="font-display text-[18px] font-bold">{a}</span>
                <span className="text-[14px] text-[#E2D8EC]">{b}</span>
              </div>
            ))}
            <p className="mt-2 flex items-center gap-2 text-[15px]"><Icon name="message" className="h-4 w-4 text-green" /> WhatsApp <span className="select-all font-semibold">{WHATSAPP_DISPLAY}</span></p>
          </div>
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}
