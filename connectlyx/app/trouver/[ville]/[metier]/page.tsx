import type { Metadata } from 'next';
import Link from 'next/link';
import { EMPTY, SITE, cityTrades, formatFcfa } from '@/lib/seo';

/* « Coiffure à Libreville », « Massage et spa à Port-Gentil »… : une page par ville et métier qui a au moins un pro. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const pages = await cityTrades();

  return pages.length ? pages.map((p) => ({ ville: p.ville, metier: p.trade.key })) : [{ ville: EMPTY, metier: EMPTY }];
}

async function find(ville: string, metier: string) {
  return (await cityTrades()).find((p) => p.ville === ville && p.trade.key === metier);
}

export async function generateMetadata({ params }: { params: Promise<{ ville: string; metier: string }> }): Promise<Metadata> {
  const { ville, metier } = await params;
  const p = await find(ville, metier);
  if (!p) return { title: 'Trouver un pro', robots: { index: false } };
  const title = `${p.trade.label} à ${p.city} : ${p.businesses.length} pro${p.businesses.length > 1 ? 's' : ''} à réserver`;

  return {
    title,
    description: `${p.trade.label} à ${p.city} : prix, horaires et réservation en ligne. ${p.businesses.slice(0, 3).map((b) => b.name).join(', ')}.`.slice(0, 160),
    alternates: { canonical: `/trouver/${ville}/${metier}/` },
  };
}

export default async function Page({ params }: { params: Promise<{ ville: string; metier: string }> }) {
  const { ville, metier } = await params;
  const p = await find(ville, metier);
  if (!p) return <p className="p-10 text-center text-muted">Aucun pro publié pour le moment.</p>;

  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `${p.trade.label} à ${p.city}`,
    itemListElement: p.businesses.map((b, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/pros/${b.slug}/`, name: b.name })),
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="text-sm text-muted"><Link href="/" className="hover:underline">Belyah</Link> › {p.city}</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-navy">{p.trade.label} à {p.city}</h1>
      <p className="mt-2 text-muted">{p.businesses.length} pro{p.businesses.length > 1 ? 's' : ''} avec leurs prix, leurs horaires et la réservation en ligne.</p>
      <ul className="mt-6 grid gap-3">
        {p.businesses.map((b) => (
          <li key={b.slug} className="rounded-2xl bg-white p-4 ring-1 ring-line">
            <Link href={`/pros/${b.slug}/`} className="font-display text-lg font-bold text-navy hover:underline">{b.name}</Link>
            <p className="text-sm text-muted">{b.activity || b.sector_label}{b.district ? ` · ${b.district}` : ''}{b.price_from ? ` · à partir de ${formatFcfa(b.price_from)}` : ''}</p>
            {b.services.length > 0 && <p className="mt-1 text-sm">{b.services.slice(0, 5).map((s) => s.name).join(' · ')}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
