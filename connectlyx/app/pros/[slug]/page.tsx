import type { Metadata } from 'next';
import Link from 'next/link';
import { EMPTY, SITE, TRADES, formatFcfa, practises, seoBusinesses, slugify, vitrineUrl, type SeoBusiness } from '@/lib/seo';

/*
 * Vitrine lisible par Google et les assistants IA : générée au déploiement,
 * avec prestations, prix, horaires, ville et données structurées (schema.org).
 * La réservation se fait sur la vitrine interactive (/entreprise/?s=…).
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await seoBusinesses();

  return all.length ? all.map((b) => ({ slug: b.slug })) : [{ slug: EMPTY }];
}

async function find(slug: string): Promise<SeoBusiness | undefined> {
  return (await seoBusinesses()).find((b) => b.slug === slug);
}

const where = (b: SeoBusiness) => [b.district, b.cities[0]].filter(Boolean).join(', ');
const trade = (b: SeoBusiness) => b.activity || b.sector_label;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await find((await params).slug);
  if (!b) return { title: 'Vitrine', robots: { index: false } };
  const title = `${b.name} · ${trade(b)}${b.cities[0] ? ` à ${b.cities[0]}` : ''}`;
  const description = (b.description || b.slogan || `${trade(b)} ${where(b)} : prestations, prix et réservation en ligne sur Belyah.`).slice(0, 160);

  return {
    title, description,
    alternates: { canonical: `/pros/${b.slug}/` },
    openGraph: { title, description, images: b.cover_url ?? b.logo_url ?? undefined },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const b = await find((await params).slug);
  if (!b) return <p className="p-10 text-center text-muted">Aucune vitrine publiée pour le moment.</p>;

  const city = b.cities[0];
  const trades = city ? TRADES.filter((t) => practises(b, t)) : [];
  const ld = {
    '@context': 'https://schema.org',
    '@type': b.univers === 'eclat' ? 'BeautySalon' : b.univers === 'energie' ? 'ExerciseGym' : b.univers === 'vitalite' ? 'HealthAndBeautyBusiness' : 'LocalBusiness',
    name: b.name,
    description: b.description || undefined,
    url: `${SITE}/pros/${b.slug}/`,
    image: b.cover_url ?? b.logo_url ?? undefined,
    address: { '@type': 'PostalAddress', addressLocality: city, streetAddress: b.district ?? undefined, addressCountry: b.country },
    geo: b.point ? { '@type': 'GeoCoordinates', latitude: b.point.lat, longitude: b.point.lng } : undefined,
    priceRange: b.price_from ? `À partir de ${formatFcfa(b.price_from)}` : undefined,
    openingHoursSpecification: b.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][h.day], opens: h.open, closes: h.close })),
    hasOfferCatalog: b.services.length ? {
      '@type': 'OfferCatalog', name: 'Prestations',
      itemListElement: b.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name }, price: s.price ?? undefined, priceCurrency: 'XAF' })),
    } : undefined,
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="text-sm text-muted">
        <Link href="/" className="hover:underline">Belyah</Link>
        {city && trades[0] && <> › <Link href={`/trouver/${slugify(city)}/${trades[0].key}/`} className="hover:underline">{trades[0].label} à {city}</Link></>}
      </p>
      <header className="mt-3 flex items-center gap-4">
        {b.logo_url && <img src={b.logo_url} alt={`Logo ${b.name}`} className="h-16 w-16 rounded-2xl object-cover" />}
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">{b.name}</h1>
          <p className="text-muted">{trade(b)}{where(b) ? ` · ${where(b)}` : ''}</p>
        </div>
      </header>
      {b.slogan && <p className="mt-4 text-lg font-semibold text-navy">{b.slogan}</p>}
      {b.description && <p className="mt-3 whitespace-pre-line text-ink">{b.description}</p>}
      <Link href={vitrineUrl(b.slug)} prefetch={false} className="cx-btn mt-6 inline-flex">{b.bookable ? 'Voir les créneaux et réserver' : 'Voir la vitrine et écrire'}</Link>

      {b.services.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-navy">Prestations et prix</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
            {b.services.map((s) => (
              <li key={s.name} className="flex justify-between gap-3 px-4 py-3">
                <span>{s.name}{s.duration_minutes ? <span className="text-sm text-muted"> · {s.duration_minutes} min</span> : null}</span>
                <b className="whitespace-nowrap">{s.price ? formatFcfa(s.price) : 'Sur devis'}</b>
              </li>
            ))}
          </ul>
        </section>
      )}

      {b.hours.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-navy">Horaires</h2>
          <ul className="mt-3 grid gap-1 text-sm">
            {b.hours.map((h) => <li key={h.day}><b className="inline-block w-24">{h.label}</b>{h.open} – {h.close}</li>)}
          </ul>
        </section>
      )}

      {city && trades.length > 0 && (
        <nav className="mt-10 text-sm text-muted">
          Voir aussi :{' '}
          {trades.map((t, i) => <span key={t.key}>{i > 0 && ' · '}<Link href={`/trouver/${slugify(city)}/${t.key}/`} className="text-green-text hover:underline">{t.label} à {city}</Link></span>)}
        </nav>
      )}
    </article>
  );
}
