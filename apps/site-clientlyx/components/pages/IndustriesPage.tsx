import { Icon } from '@/components/Icon';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/sections';
import { Container } from '@/components/ui';
import { content, href, tr, type Lang } from '@/lib/i18n';

export function IndustriesPage({ lang }: { lang: Lang }) {
  const { families, otherTrades } = content(lang);
  const h = (p: string) => href(lang, p);
  return (
    <>
      <PageHero
        eyebrow={tr(lang, 'Activités', 'Industries')}
        title={tr(lang, 'Le même outil, réglé sur le rythme de votre métier.', 'The same tool, set to the rhythm of your trade.')}
        lead={tr(
          lang,
          'Une coiffeuse revoit ses clientes toutes les 5 semaines, un garage tous les 5 000 km, un cabinet comptable une fois par an. ClientlyX sait quand chaque client devrait revenir.',
          'A hairdresser sees her clients every 5 weeks, a garage every 5,000 km, an accounting firm once a year. ClientlyX knows when each customer should come back.',
        )}
      />
      <section className="py-20">
        <Container className="grid gap-5 md:grid-cols-2">
          {families.map((f) => (
            <a key={f.slug} href={h(`/activites/${f.slug}`)} className="group flex flex-col gap-5 rounded-3xl border border-line bg-white p-7 transition hover:border-blue/40 hover:shadow-card">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-soft text-navy"><Icon name={f.icon} className="h-6 w-6" /></span>
                <div>
                  <h2 className="font-display text-[22px] font-bold text-navy">{f.name}</h2>
                  <p className="text-[14px] text-muted">{f.trades.join(', ')}</p>
                </div>
              </div>
              <p className="font-display text-[19px] font-bold leading-snug text-navy">{lang === 'en' ? `“${f.message}”` : `« ${f.message} »`}</p>
              <dl className="flex flex-col divide-y divide-line rounded-2xl border border-line text-[14.5px]">
                <div className="flex gap-3 p-4"><dt className="w-24 shrink-0 text-[11.5px] font-bold uppercase tracking-wider text-warn">{tr(lang, 'Problème', 'Problem')}</dt><dd className="min-w-0 text-navy">{f.problem.headline}</dd></div>
                <div className="flex gap-3 p-4"><dt className="w-24 shrink-0 text-[11.5px] font-bold uppercase tracking-wider text-warn">{tr(lang, 'Difficultés', 'Pain points')}</dt><dd className="min-w-0 text-muted">{f.difficulties.map((d) => d.title).join(' · ')}</dd></div>
                <div className="flex gap-3 p-4"><dt className="w-24 shrink-0 text-[11.5px] font-bold uppercase tracking-wider text-green-text">Solution</dt><dd className="min-w-0 text-muted">{f.solutions.map((x) => x.feature).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}</dd></div>
              </dl>
              <span className="inline-flex items-center gap-1.5 font-semibold text-blue-text">{tr(lang, 'Voir la page', 'See the page')} {f.short} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </a>
          ))}
        </Container>
      </section>
      <section className="bg-soft py-20">
        <Container className="flex flex-col gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-bold uppercase tracking-wider text-blue-text">{tr(lang, 'Toutes les activités', 'All industries')}</p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-tight text-navy">{tr(lang, '9 familles d’établissements de services, un même moteur.', '9 families of service businesses, one engine.')}</h2>
            <p className="mt-3 text-[16px] text-muted">
              {tr(
                lang,
                'À l’inscription, vous choisissez votre famille puis votre métier : ClientlyX vous propose la configuration de départ. Réservation, collaborateurs, prestations et WhatsApp prennent le vocabulaire de votre métier.',
                'When you sign up, you pick your family and then your trade: ClientlyX suggests the starting set-up. Booking, staff, services and WhatsApp use your trade’s vocabulary.',
              )}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {otherTrades.map(({ family, label, trades }) => {
              const f = families.find((x) => x.slug === family)!;
              return (
                <a key={label} href={h(`/activites/${f.slug}`)} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition hover:border-blue/40">
                  <span className="flex items-center gap-2 text-[15px] font-bold text-navy"><Icon name={f.icon} className="h-4 w-4 text-blue-text" /> {label}</span>
                  <span className="flex flex-wrap gap-2">
                    {trades.map((t) => <span key={t} className="rounded-full bg-soft px-3 py-1 text-[14px] font-medium text-navy">{t}</span>)}
                  </span>
                </a>
              );
            })}
          </div>
          <p className="text-[14px] text-muted">
            {tr(
              lang,
              'Vous avez déjà votre logiciel de caisse ou de gestion et voulez seulement comprendre vos clients ? Choisissez « Analyser mes données clients » : vous importez vos ventes et ClientlyX calcule segments RFM, clients à risque et relances WhatsApp.',
              'Already have your till or management software and only want to understand your customers? Choose “Analyse my customer data”: you import your sales and ClientlyX works out RFM segments, at-risk customers and WhatsApp follow-ups.',
            )}
          </p>
        </Container>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
