import type { Metadata } from 'next';
import Link from 'next/link';
import { TipHit, TipProLink } from '@/components/TipHit';
import { EMPTY, SITE, TRADES, formatFcfa, practises, seoBusinesses, type SeoBusiness } from '@/lib/seo';
import { authorName, getTips, type Tip, tipImage, tipUrl } from '@/lib/tips';
import { sectorHref, UNIVERSES } from '@/lib/universes';
import { sectorCover } from '@/lib/api';

/*
 * Un conseil, lisible par Google (généré au build) : question, réponse en
 * étapes, auteur, puis les pros du même métier à contacter ou réserver.
 * Le but premier reste la prise de contact avec un pro.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const { tips } = await getTips();

  return tips.length ? tips.map((t) => ({ slug: t.slug })) : [{ slug: EMPTY }];
}

async function find(slug: string): Promise<Tip | undefined> {
  return (await getTips()).tips.find((t) => t.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await find((await params).slug);
  if (!t) return { title: 'Conseil', robots: { index: false } };

  return { title: t.title, description: t.summary.slice(0, 160), alternates: { canonical: tipUrl(t.slug) }, openGraph: { title: t.title, description: t.summary, type: 'article', images: [t.image_url || t.author?.cover_url || sectorCover(t.univers)] } };
}

/** Pros du métier du conseil (l'auteur d'abord), sinon ceux de l'univers. */
function prosFor(t: Tip, all: SeoBusiness[]): { list: SeoBusiness[]; exact: boolean } {
  const trade = TRADES.find((x) => x.key === t.trade);
  let list = trade ? all.filter((b) => practises(b, trade)) : [];
  const exact = list.length > 0;
  if (!exact) list = all.filter((b) => b.univers === t.univers);
  const author = t.author ? all.find((b) => b.slug === t.author?.slug) : undefined;
  if (author) list = [author, ...list.filter((b) => b.slug !== author.slug)];

  return { list: list.slice(0, 8), exact };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const t = await find((await params).slug);
  if (!t) return <p className="p-10 text-center text-muted">Aucun conseil publié pour le moment.</p>;

  const [{ tips }, all] = await Promise.all([getTips(), seoBusinesses()]);
  const { list: pros, exact } = prosFor(t, all);
  const u = UNIVERSES.find((x) => x.key === t.univers);
  const trade = TRADES.find((x) => x.key === t.trade);
  const related = tips.filter((x) => x.slug !== t.slug && (x.trade === t.trade || x.univers === t.univers)).sort((a, b) => Number(b.trade === t.trade) - Number(a.trade === t.trade)).slice(0, 3);
  const ld = {
    '@context': 'https://schema.org', '@type': 'HowTo', name: t.title, description: t.summary,
    url: `${SITE}${tipUrl(t.slug)}`, totalTime: `PT${t.reading_minutes}M`,
    author: { '@type': 'Organization', name: authorName(t) },
    step: t.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text })),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <TipHit slug={t.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="text-sm text-muted"><Link href="/conseils/" className="hover:underline">Conseils</Link> › {u?.label} › {t.trade_label}</p>
      <span className="mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: u?.color }}>{t.theme_label}</span>
      <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-navy">{t.title}</h1>
      <p className="mt-2 text-sm text-muted">
        Par {t.author ? <Link href={`/entreprise/?s=${encodeURIComponent(t.author.slug)}`} className="font-semibold text-green-text hover:underline">{t.author.name}</Link> : <b>Belyah</b>} · {t.reading_minutes} min de lecture
      </p>
      <img src={tipImage(t)} alt="" className="mt-5 aspect-[16/9] w-full rounded-3xl object-cover" />
      <p className="mt-5 text-lg text-ink">{t.summary}</p>

      <ol className="mt-6 space-y-4">
        {t.steps.map((s, i) => (
          <li key={i} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold text-white" style={{ background: u?.color }}>{i + 1}</span>
            <div><b className="block text-navy">{s.title}</b><p className="mt-1 text-ink">{s.text}</p></div>
          </li>
        ))}
      </ol>

      {t.univers === 'vitalite' && (
        <p className="mt-5 rounded-2xl bg-blue-soft p-4 text-sm text-ink">Ce conseil ne remplace pas l’avis d’un professionnel de santé. En cas de douleur, de grossesse ou de traitement, parlez-en à votre médecin.</p>
      )}

      <section className="mt-10 rounded-3xl bg-soft p-5">
        <h2 className="font-display text-xl font-bold text-navy">{exact ? `Besoin d’un pro en ${t.trade_label.toLowerCase()} ?` : `Les pros ${u?.label ?? ''} à contacter`}</h2>
        <p className="mt-1 text-sm text-muted">Pour en savoir plus, demander conseil ou réserver une séance.</p>
        {pros.length === 0 ? (
          <Link href={sectorHref(t.univers, trade?.q)} className="cx-btn mt-4 inline-flex">Trouver un pro</Link>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {pros.map((b) => (
              <li key={b.slug} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                {b.logo_url ? <img src={b.logo_url} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy font-bold text-white">{b.name.slice(0, 2).toUpperCase()}</span>}
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-navy">{b.name}{t.author?.slug === b.slug && <span className="ml-1 text-xs font-semibold text-green-text">· auteur</span>}</b>
                  <span className="block truncate text-xs text-muted">{b.activity || b.sector_label}{b.cities[0] ? ` · ${b.cities[0]}` : ''}{b.price_from ? ` · dès ${formatFcfa(b.price_from)}` : ''}</span>
                </div>
                <TipProLink tip={t.slug} pro={b.slug} label={b.bookable ? 'Réserver' : 'Contacter'} />
              </li>
            ))}
          </ul>
        )}
        {pros.length > 0 && <Link href={sectorHref(t.univers, trade?.q)} className="mt-4 inline-block text-sm font-semibold text-green-text">Voir tous les pros →</Link>}
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-navy">À lire aussi</h2>
          <ul className="mt-3 space-y-2">
            {related.map((r) => <li key={r.slug}><Link href={tipUrl(r.slug)} className="text-green-text hover:underline">{r.title}</Link></li>)}
          </ul>
        </section>
      )}
    </article>
  );
}
