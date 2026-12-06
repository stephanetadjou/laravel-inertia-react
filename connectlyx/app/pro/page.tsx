import type { Metadata } from 'next';
import Link from 'next/link';
import { AppShots } from '@/components/ProSection';
import { demoUrl } from '@/components/pro/ProChrome';
import { PRO_FEATURES } from '@/lib/proFeatures';
import { UNIVERSES } from '@/lib/universes';

export const metadata: Metadata = {
  title: 'Belyah pour les pros · vitrine gratuite, agenda, rappels WhatsApp',
  description: 'Salons, instituts, spas, coachs et studios en Afrique : vitrine gratuite, réservation en ligne, rappels WhatsApp, assistant IA, fiches clients et caisse.',
};

const FREE: [string, string][] = [
  ['🏪', 'Votre vitrine sur Belyah, avec vos prestations et vos prix'],
  ['💬', 'Le chat avec vos clientes depuis votre vitrine'],
  ['⚙️', 'La gestion de votre compte et de votre vitrine'],
  ['🪪', 'Vos cartes de visite digitales avec QR code'],
];

/* Accueil du site pro : les 5 fonctions essentielles, par priorité, et la création de compte. */
export default function Page() {
  return (
    <>
      {/* En-tête : promesse, inscription, vraies captures. */}
      <section className="overflow-hidden bg-navy text-white" style={{ backgroundImage: 'radial-gradient(90% 70% at 85% 10%, rgba(30,136,229,.35), transparent 60%), radial-gradient(60% 50% at 0% 100%, rgba(255,201,60,.12), transparent 60%)' }}>
        <div className="mx-auto grid max-w-wide items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-sun">Belyah Pro · Pensé pour l’Afrique</p>
            <h1 className="mt-2 text-balance font-display text-4xl font-bold leading-[1.05] md:text-6xl">Remplissez votre agenda, <span className="text-sun">sans passer la journée au téléphone</span></h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Salons, instituts, spas, coachs et studios, de Libreville à Douala : votre vitrine, vos rendez-vous et vos clientes au même endroit. Vos clientes réservent seules et reçoivent leurs rappels sur WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/ajouter/" className="inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3.5 font-semibold text-navy hover:brightness-95">Créer mon compte gratuit <span aria-hidden>→</span></Link>
              <a href={demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Demander une démo</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
              {['Vitrine gratuite', 'Sans engagement', 'Prête en 5 minutes', 'Carte digitale offerte'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><span className="font-bold text-sun" aria-hidden>✓</span>{t}</li>
              ))}
            </ul>
          </div>
          <AppShots />
        </div>
      </section>

      {/* Les 5 fonctions essentielles. */}
      <section className="mx-auto max-w-wide px-4 py-14 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-wider text-green-text">Les 5 fonctions essentielles</p>
        <h2 className="mt-2 max-w-3xl font-display text-3xl font-bold md:text-4xl">Tout ce qu’il faut pour gérer votre activité, rien de plus</h2>
        <ol className="mt-10 space-y-5">
          {PRO_FEATURES.map((f, i) => (
            <li key={f.slug}>
              <Link href={`/pro/fonctionnalites/${f.slug}/`} className="group grid gap-5 rounded-3xl border border-line bg-white p-6 shadow-card transition hover:border-green md:grid-cols-[auto_1fr_auto] md:items-center md:p-8">
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-green-soft text-3xl" aria-hidden>{f.icon}</span>
                <span className="min-w-0">
                  <span className="text-sm font-semibold text-muted">{String(i + 1).padStart(2, '0')} {f.free ? <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Gratuit</span> : <span className="ml-1 rounded-full bg-blue-soft px-2 py-0.5 text-xs font-bold text-blue-text">Belyah Pro</span>}</span>
                  <b className="mt-1 block font-display text-2xl">{f.title}</b>
                  <span className="mt-1 block text-muted">{f.lead}</span>
                </span>
                <span className="font-semibold text-green-text group-hover:underline">Découvrir →</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Ce qui est gratuit au lancement. */}
      <section className="bg-soft">
        <div className="mx-auto grid max-w-wide gap-10 px-4 py-14 md:grid-cols-[1fr_1fr] md:items-center md:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-green-text">Gratuit pour tous les pros</p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Commencez gratuitement, passez à Belyah Pro quand vous êtes prêt</h2>
            <p className="mt-3 text-muted">Votre vitrine et votre compte sont gratuits. Quand vous voulez l’agenda complet, les rappels WhatsApp, l’assistant IA, les fiches clients et la caisse, Belyah Pro prend le relais, avec les mêmes données.</p>
            <Link href="/ajouter/" className="mt-6 inline-flex rounded-full bg-navy px-6 py-3.5 font-semibold text-white hover:bg-navy-deep">Créer ma vitrine gratuite</Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FREE.map(([icon, t]) => (
              <li key={t} className="flex gap-3 rounded-2xl bg-white p-5 shadow-card">
                <span className="text-2xl" aria-hidden>{icon}</span>
                <span className="font-semibold">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pour qui : les 4 univers. */}
      <section className="mx-auto max-w-wide px-4 py-14 md:py-20">
        <h2 className="font-display text-3xl font-bold md:text-4xl">Pour tous les pros du bien-être</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {UNIVERSES.map((u) => (
            <li key={u.key} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <b className="font-display text-xl" style={{ color: u.color }}>{u.label}</b>
              <span className="ml-2 text-sm text-muted">{u.tagline}</span>
              <p className="mt-2 text-sm text-ink/80">{u.sectors.slice(0, 6).map((s) => s.label).join(', ')}…</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Appel final. */}
      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-wide flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold">Votre vitrine en 5 minutes</h2>
            <p className="text-white/75">Gratuite, sans engagement. On peut aussi la créer avec vous.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/ajouter/" className="rounded-full bg-sun px-6 py-3.5 font-semibold text-navy hover:brightness-95">Créer mon compte gratuit</Link>
            <a href={demoUrl} target="_blank" rel="noreferrer" className="rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Être accompagné sur WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
