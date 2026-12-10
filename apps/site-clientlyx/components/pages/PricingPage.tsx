import { Icon } from '@/components/Icon';
import { PageHero } from '@/components/PageHero';
import { CtaBand, Faq, PricingCards } from '@/components/sections';
import { Container, SectionTitle } from '@/components/ui';
import { content, tr, type Lang } from '@/lib/i18n';

type Cell = boolean | string;
const tables: Record<Lang, [string, Cell, Cell, Cell, Cell, Cell][]> = {
  fr: [
    ['Fiche client, agenda, catalogue, import Excel', true, true, true, true, true],
    ['Relances par lien WhatsApp en un clic', true, true, true, true, true],
    ['Segments RFM', true, true, true, true, true],
    ['Utilisateurs', '1', '1', '5', '15', 'Sur mesure'],
    ['Clients', '100', '500', 'Illimités', 'Illimités', 'Illimités'],
    ['Cartes digitales', '3', '10', '30', 'Illimitées', 'Sur devis'],
    ['API WhatsApp : rappels, relances, réponses auto', false, true, true, true, true],
    ['Module de votre métier', false, true, true, true, true],
    ['Stock des produits', false, true, true, true, true],
    ['Devis et factures, acceptés sur WhatsApp', false, false, true, true, true],
    ['Caisse du jour et dépenses', false, false, true, true, true],
    ['Prospects, campagnes, fidélité', false, false, true, true, true],
    ['Analyse IA : score, alerte de départ, segments', false, false, false, true, true],
    ['Agents IA sur WhatsApp', false, false, false, true, true],
    ['Plusieurs établissements', false, false, false, '5', 'Sur mesure'],
    ['Support', 'Aide en ligne', 'WhatsApp', 'WhatsApp', 'Prioritaire', 'Dédié'],
  ],
  en: [
    ['Customer record, calendar, catalogue, Excel import', true, true, true, true, true],
    ['One-click follow-ups by WhatsApp link', true, true, true, true, true],
    ['RFM segments', true, true, true, true, true],
    ['Users', '1', '1', '5', '15', 'Tailored'],
    ['Customers', '100', '500', 'Unlimited', 'Unlimited', 'Unlimited'],
    ['Digital cards', '3', '10', '30', 'Unlimited', 'On quote'],
    ['WhatsApp API: reminders, follow-ups, auto-replies', false, true, true, true, true],
    ['Your trade’s module', false, true, true, true, true],
    ['Product stock', false, true, true, true, true],
    ['Quotes and invoices, accepted on WhatsApp', false, false, true, true, true],
    ['Daily till and expenses', false, false, true, true, true],
    ['Leads, campaigns, loyalty', false, false, true, true, true],
    ['AI analysis: score, leaving alert, segments', false, false, false, true, true],
    ['AI agents on WhatsApp', false, false, false, true, true],
    ['Several locations', false, false, false, '5', 'Tailored'],
    ['Support', 'Online help', 'WhatsApp', 'WhatsApp', 'Priority', 'Dedicated'],
  ],
};

export function PricingPage({ lang }: { lang: Lang }) {
  const { apps, offers, pricingNote, plans } = content(lang);
  return (
    <>
      <PageHero
        eyebrow={tr(lang, 'Tarifs', 'Pricing')}
        title={tr(lang, 'Moins cher qu’une prestation par mois.', 'Cheaper than one service a month.')}
        lead={tr(
          lang,
          'Commencez gratuitement. Un prix par entreprise, pas par utilisateur, payable par Mobile Money. Ajoutez une application quand vous en avez besoin.',
          'Start for free. One price per business, not per user, payable by Mobile Money. Add an app when you need it.',
        )}
      />
      <section className="py-20">
        <Container className="flex flex-col gap-8">
          <PricingCards lang={lang} />
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {offers.map(([i, t, d]) => (
              <div key={t} className="flex flex-col gap-2 rounded-2xl bg-soft p-5">
                <Icon name={i} className="h-6 w-6 text-blue-text" />
                <p className="font-display text-[17px] font-bold text-navy">{t}</p>
                <p className="text-[14.5px] text-muted">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="bg-soft py-20">
        <Container className="flex flex-col gap-8">
          <SectionTitle eyebrow="Applications" title={tr(lang, 'Une application par besoin, le client au centre de chacune.', 'One app per need, with the customer at the centre of each.')} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {apps.map(([i, name, text, pack]) => (
              <div key={name} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-soft text-navy"><Icon name={i} className="h-5 w-5" /></span>
                  <span className="rounded-full bg-soft px-2.5 py-1 text-[12px] font-semibold text-blue-text">{tr(lang, 'Dès', 'From')} {pack}</span>
                </div>
                <p className="font-display text-[17px] font-bold text-navy">{name}</p>
                <p className="text-[14px] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="py-20">
        <Container className="flex flex-col gap-8">
          <SectionTitle eyebrow={tr(lang, 'Comparer', 'Compare')} title={tr(lang, 'Ce que contient chaque offre.', 'What each plan includes.')} />
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[860px] border-collapse text-[15px]">
              <thead>
                <tr className="border-b border-line">
                  <th className="px-5 py-4 text-left font-semibold text-muted">{tr(lang, 'Fonction', 'Feature')}</th>
                  {plans.map((p) => <th key={p.id} className="px-5 py-4 font-display font-bold text-navy">{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {tables[lang].map(([label, ...cells]) => (
                  <tr key={label} className="border-b border-line last:border-0">
                    <th className="px-5 py-3.5 text-left font-medium text-ink">{label}</th>
                    {cells.map((c, i) => (
                      <td key={i} className="px-5 py-3.5 text-center">
                        {c === true ? <Icon name="check" className="mx-auto h-5 w-5 text-green-text" strokeWidth={2.6} /> : c === false ? <span className="text-line">—</span> : <span className="text-[14px] font-medium text-navy">{c}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[14px] text-muted">{pricingNote}</p>
        </Container>
      </section>
      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle center eyebrow={tr(lang, 'Questions fréquentes', 'FAQ')} title={tr(lang, 'Avant de vous lancer.', 'Before you get started.')} />
          <Faq lang={lang} />
        </Container>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
