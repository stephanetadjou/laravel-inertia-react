import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { ChatbotMock, ClientMock } from './mockups';
import { Button, Container, SectionTitle } from './ui';
import { linksFor, tr, type Lang } from '@/lib/i18n';

// Ordre de mise en avant voulu (24/11/2026) : 1) WhatsApp et l'Assistant IA,
// 2) le CRM (fiche client, connaissance client), 3) la data (RFM, score, départ).
function Spotlight({ id, eyebrow, title, lead, points, visual, cta, tinted = false, reverse = false }: {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  points: string[];
  visual: ReactNode;
  cta: ReactNode;
  tinted?: boolean;
  reverse?: boolean;
}) {
  return (
    <section id={id} className={`py-20 ${tinted ? 'bg-soft' : ''}`}>
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <div className={`flex flex-col gap-7 ${reverse ? 'lg:order-2' : ''}`}>
          <SectionTitle eyebrow={eyebrow} title={title} lead={lead} />
          <ul className="flex flex-col gap-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[16px] leading-snug text-ink">
                <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-green-text" strokeWidth={2.6} /> {p}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 sm:flex-row">{cta}</div>
        </div>
        <div className="flex min-w-0 justify-center">{visual}</div>
      </Container>
    </section>
  );
}

export function WhatsAppSpotlight({ lang = 'fr' }: { lang?: Lang }) {
  const links = linksFor(lang);
  const en = lang === 'en';
  return (
    <Spotlight
      id="whatsapp-assistant"
      eyebrow={en ? 'WhatsApp and AI assistant' : 'WhatsApp et Assistant IA'}
      title={en ? 'Your WhatsApp answers, books and qualifies your customers, 24/7.' : 'Votre WhatsApp répond, réserve et qualifie vos clients, 24 h/24.'}
      lead={
        en
          ? 'The ClientlyX assistant answers on your WhatsApp number from your catalogue, your hours and your answers. You stay in control at all times.'
          : 'L’assistant ClientlyX répond sur votre numéro WhatsApp à partir de votre catalogue, de vos horaires et de vos réponses. Vous gardez la main à tout moment.'
      }
      points={
        en
          ? [
              'Prices, hours and availability given straight away, even at midnight',
              'Bookings made with buttons on your real slots, with no double booking',
              'Customer record created at the first message, with the ad that brought them',
              'Handed over to your team with the full history when needed',
            ]
          : [
              'Prix, horaires et disponibilités donnés tout de suite, même à minuit',
              'Rendez-vous pris par boutons sur vos vrais créneaux, sans double réservation',
              'Fiche client créée au premier message, avec la pub qui l’a fait venir',
              'Passage à votre équipe avec tout l’historique quand il le faut',
            ]
      }
      visual={<ChatbotMock />}
      cta={
        <>
          <a href={links.whatsapp} target="_blank" rel="noopener" data-source="site_whatsapp" className="inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-green px-7 text-base font-semibold text-white hover:bg-green-text">
            <Icon name="message" className="h-5 w-5" /> {tr(lang, 'Tester sur WhatsApp', 'Try it on WhatsApp')}
          </a>
          <Button href={links.demo} variant="outline" size="lg">{tr(lang, 'Réserver une démo', 'Book a demo')}</Button>
        </>
      }
    />
  );
}

export function CrmSpotlight({ lang = 'fr' }: { lang?: Lang }) {
  const links = linksFor(lang);
  const en = lang === 'en';
  return (
    <Spotlight
      id="fiche-client"
      tinted
      reverse
      eyebrow={en ? 'CRM and customer knowledge' : 'CRM et connaissance client'}
      title={en ? 'One record per customer. Their whole story, in one place.' : 'Une fiche par client. Toute son histoire, au même endroit.'}
      lead={
        en
          ? 'No more numbers in the phone and sales in a notebook: every message, appointment and purchase joins the customer record, for the whole team.'
          : 'Fini les numéros dans le téléphone et les ventes dans un cahier : chaque message, rendez-vous et achat rejoint la fiche du client, pour toute l’équipe.'
      }
      points={
        en
          ? [
              'Visits, purchases, favourite services and spending on a single page',
              'Journey stage worked out on its own: new, active, at risk, inactive',
              'Loyalty, team notes and dated WhatsApp consent',
              'Your Excel file or contacts imported in a few minutes',
            ]
          : [
              'Visites, achats, prestations préférées et dépenses sur une seule page',
              'Étape du parcours calculée seule : nouveau, actif, à risque, inactif',
              'Fidélité, notes de l’équipe et consentement WhatsApp daté',
              'Votre fichier Excel ou vos contacts importés en quelques minutes',
            ]
      }
      visual={<ClientMock />}
      cta={<Button href={links.signup} variant="brand" size="lg">{tr(lang, 'Essayer gratuitement', 'Try it free')}</Button>}
    />
  );
}
