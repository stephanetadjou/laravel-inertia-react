import { Icon } from '@/components/Icon';
import { BookingMock } from '@/components/mockups';
import { CtaBand } from '@/components/sections';
import { Button, Container, Eyebrow, SectionTitle } from '@/components/ui';
import { content, href, tr, type Lang } from '@/lib/i18n';

export function MarketplacePage({ lang }: { lang: Lang }) {
  const { families, links } = content(lang);
  const t = (a: string, b: string) => tr(lang, a, b);
  const cards: [string, string, string][] = lang === 'en'
    ? [
        ['store', 'Your online storefront', 'Photos, hours, address, services and prices. Often a business’s first web page.'],
        ['calendar', 'Booking on your real slots', 'Appointments go straight into your ClientlyX calendar, with no double booking.'],
        ['search', 'Found on Google', 'Every listing is built to show up in local searches.'],
      ]
    : [
        ['store', 'Votre vitrine en ligne', 'Photos, horaires, adresse, prestations et prix. Souvent la première page web d’une entreprise.'],
        ['calendar', 'Réservation sur vos vrais créneaux', 'Les rendez-vous arrivent directement dans votre agenda ClientlyX, sans double réservation.'],
        ['search', 'Trouvé sur Google', 'Chaque fiche est construite pour apparaître dans les recherches locales.'],
      ];
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-green/25 blur-3xl" />
        <Container className="relative grid items-center gap-12 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-24">
          <div className="flex flex-col gap-6">
            <Eyebrow tone="light">{t('Marketplace ClientlyX · en préparation', 'ClientlyX Marketplace · in preparation')}</Eyebrow>
            <h1 className="font-display text-[2.5rem] font-bold leading-[1.04] tracking-[-0.018em] sm:text-[3.4rem]">{t('Soyez trouvé par vos futurs clients, et réservé en ligne.', 'Be found by your future customers, and booked online.')}</h1>
            <p className="max-w-xl text-[1.12rem] leading-relaxed text-[#E2D8EC]">
              {t(
                'La marketplace présentera les entreprises ClientlyX de Libreville par activité et par quartier. Un client cherche « tresses à Louis » ou « kiné Akanda », voit vos prestations, vos prix et vos créneaux libres, et réserve.',
                'The marketplace will list ClientlyX businesses in Libreville by industry and neighbourhood. A customer searches “braids in Louis” or “physio Akanda”, sees your services, prices and free slots, and books.',
              )}
            </p>
            <div className="w-full max-w-xl">
              <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 text-[15px] text-muted shadow-float">
                <Icon name="search" className="h-5 w-5 shrink-0 text-navy" />
                <span className="truncate">{t('Tresses, kiné, garage…', 'Braids, physio, garage…')}</span>
                <span className="ml-auto hidden items-center gap-1.5 border-l border-line pl-3 sm:flex"><Icon name="mapPin" className="h-4 w-4" /> Libreville</span>
                <span className="rounded-full bg-navy px-4 py-2 font-semibold text-white">{t('Rechercher', 'Search')}</span>
              </div>
              <p className="mt-2 text-[13px] text-[#B3A5C3]">{t('Aperçu de la recherche : la marketplace ouvre avec le lancement.', 'Search preview: the marketplace opens with the launch.')}</p>
            </div>
          </div>
          <div className="flex justify-center"><BookingMock /></div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle
            eyebrow={t('Pour les entreprises', 'For businesses')}
            title={t('Une fiche publique, gratuite pour les clients ClientlyX.', 'A public listing, free for ClientlyX customers.')}
            lead={t('Vous choisissez ce qui est publié. Votre fichier client n’est jamais visible.', 'You choose what is published. Your customer file is never visible.')}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {cards.map(([i, title, d]) => (
              <div key={title} className="flex flex-col gap-3 rounded-2xl border border-line p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-soft text-blue-text"><Icon name={i} className="h-5 w-5" /></span>
                <h3 className="font-display text-[19px] font-bold text-navy">{title}</h3>
                <p className="text-[15px] text-muted">{d}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {families.map((f) => (
              <span key={f.slug} className="inline-flex items-center gap-2 rounded-full bg-soft px-4 py-2 text-[14.5px] font-semibold text-navy"><Icon name={f.icon} className="h-4 w-4 text-blue-text" /> {f.name}</span>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href={links.signup} variant="dark" size="lg">{t('Créer mon compte et ma fiche', 'Create my account and listing')}</Button>
            <Button href={href(lang, '/contact')} variant="outline" size="lg">{t('Être prévenu de l’ouverture', 'Get notified when it opens')}</Button>
          </div>
        </Container>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
