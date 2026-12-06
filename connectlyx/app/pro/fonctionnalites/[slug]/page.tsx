import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { demoUrl } from '@/components/pro/ProChrome';
import { PRO_FEATURES, proFeature } from '@/lib/proFeatures';

export function generateStaticParams() {
  return PRO_FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = proFeature((await params).slug);
  return f ? { title: `${f.title} · Belyah Pro`, description: f.lead } : {};
}

/* Une fonctionnalité expliquée : ce qu'elle apporte, comment ça marche, et créer son compte. */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const f = proFeature((await params).slug);
  if (!f) notFound();
  const i = PRO_FEATURES.indexOf(f);
  const next = PRO_FEATURES[(i + 1) % PRO_FEATURES.length];

  return (
    <>
      <section className="bg-navy text-white" style={{ backgroundImage: 'radial-gradient(80% 70% at 90% 0%, rgba(22,128,122,.35), transparent 60%)' }}>
        <div className="mx-auto grid max-w-wide items-center gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold text-sun">Fonctionnalité {i + 1} sur {PRO_FEATURES.length} {f.free ? '· Gratuit' : '· Belyah Pro'}</p>
            <h1 className="mt-2 font-display text-4xl font-bold leading-tight md:text-5xl">{f.icon} {f.title}</h1>
            <p className="mt-4 max-w-xl text-lg text-white/80">{f.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/ajouter/" className="rounded-full bg-sun px-6 py-3.5 font-semibold text-navy hover:brightness-95">Créer mon compte gratuit</Link>
              <a href={demoUrl} target="_blank" rel="noreferrer" className="rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Demander une démo</a>
            </div>
          </div>
          {f.image
            ? <img src={f.image} alt="" className="w-full rounded-2xl border border-white/10 shadow-float" />
            : <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-white/5 text-[7rem] ring-1 ring-white/10" aria-hidden>{f.icon}</div>}
        </div>
      </section>

      <section className="mx-auto max-w-wide px-4 py-14">
        <h2 className="font-display text-3xl font-bold">Ce que ça change pour vous</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {f.benefits.map(([t, d]) => (
            <li key={t} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <b className="block font-display text-lg">✓ {t}</b>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14">
          <h2 className="font-display text-3xl font-bold">Comment ça marche</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {f.steps.map(([t, d], n) => (
              <li key={t} className="rounded-2xl bg-white p-5 shadow-card">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sun font-display font-bold text-navy">{n + 1}</span>
                <b className="mt-3 block font-display text-lg">{t}</b>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto flex max-w-wide flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold">Prêt à essayer ?</h2>
          <p className="text-muted">Votre vitrine est gratuite. Créez votre compte en 5 minutes.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/ajouter/" className="rounded-full bg-navy px-6 py-3.5 font-semibold text-white hover:bg-navy-deep">Créer mon compte gratuit</Link>
          <Link href={`/pro/fonctionnalites/${next.slug}/`} className="rounded-full border border-line px-6 py-3.5 font-semibold hover:border-navy/40">Suivant : {next.title} →</Link>
        </div>
      </section>
    </>
  );
}
