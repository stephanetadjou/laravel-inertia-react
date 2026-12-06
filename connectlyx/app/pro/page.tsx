import type { Metadata } from 'next';
import Link from 'next/link';
import { AppShots } from '@/components/ProSection';
import { demoUrl } from '@/components/pro/ProChrome';
import { TRIAL_URL } from '@/lib/pro';
import { PRO_FEATURES } from '@/lib/proFeatures';
import { UNIVERSES } from '@/lib/universes';

export const metadata: Metadata = {
  title: 'Belyah pour les pros · le logiciel des salons, instituts, spas et coachs',
  description: 'Vitrine gratuite, réservation en ligne 24 h/24, rappels WhatsApp, assistant IA, fiches clients et caisse : le logiciel des pros du bien-être en Afrique.',
};

/* Accueil du site pro, inspiré de Planity et Fresha : choisir son métier tout de suite, puis les bénéfices illustrés. */

const PHOTO: Record<string, string> = {
  eclat: '/images/accueil/hero.jpg',
  energie: '/images/accueil/photos/energie.jpg',
  vitalite: '/images/accueil/photos/vitalite.jpg',
  image: '/images/accueil/photos/image.jpg',
};
const check = <span className="font-bold text-sun" aria-hidden>✓</span>;

function Block({ dark = false, flip = false, kicker, title, text, points, visual, href = '/ajouter/' }: { dark?: boolean; flip?: boolean; kicker?: string; title: React.ReactNode; text: string; points: string[]; visual: React.ReactNode; href?: string }) {
  return (
    <section className={dark ? 'bg-navy text-white' : 'bg-white'}>
      <div className={`mx-auto grid max-w-wide items-center gap-10 px-4 py-14 md:py-20 lg:grid-cols-2 ${flip ? 'lg:[&>*:first-child]:order-2' : ''}`}>
        <div className="min-w-0">
          {kicker && <p className={`text-sm font-semibold ${dark ? 'text-sun' : 'text-green-text'}`}>{kicker}</p>}
          <h2 className="mt-1 font-display text-3xl font-bold leading-tight md:text-5xl">{title}</h2>
          <p className={`mt-4 max-w-xl text-lg ${dark ? 'text-white/75' : 'text-muted'}`}>{text}</p>
          <ul className="mt-5 space-y-2">
            {points.map((p) => <li key={p} className="flex gap-2">{check}<span>{p}</span></li>)}
          </ul>
          <Link href={href} className={`mt-7 inline-flex rounded-xl px-5 py-3 font-semibold ${dark ? 'bg-white text-navy hover:bg-sun' : 'bg-navy text-white hover:bg-navy-deep'}`}>Essayer gratuitement</Link>
        </div>
        <div className="min-w-0">{visual}</div>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <>
      {/* 1. Premier écran sur le principe de ClientlyX : promesse centrée, boutons, puis les fonctions essentielles. */}
      <section className="bg-soft">
        <div className="mx-auto flex max-w-wide flex-col items-center gap-6 px-4 pb-14 pt-14 text-center sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
            <span className="h-2 w-2 rounded-full bg-green" /> Lancement à Libreville le 15 décembre 2026
          </span>
          <h1 className="max-w-4xl text-balance font-display text-[2.4rem] font-bold leading-[1.05] text-navy sm:text-[3.4rem] lg:text-[4rem]">
            Plus de clientes. <span className="text-muted">Moins de gestion.</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted">
            Vitrine et réservation en ligne, agenda, rappels et assistant WhatsApp, fiches clientes, fidélité, caisse et analyses : Belyah fait grandir votre activité, pour les pros de la beauté, du sport, du bien-être et de l’image en Afrique.
          </p>
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/ajouter/" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-navy px-7 font-semibold text-white hover:bg-navy-deep">Créer mon compte gratuit <span aria-hidden>→</span></Link>
            <a href={TRIAL_URL} className="inline-flex h-[52px] items-center justify-center rounded-full bg-green px-7 font-semibold text-white hover:brightness-95">Essayer le logiciel</a>
            <Link href="/pro/carte-digitale/" className="inline-flex h-[52px] items-center justify-center rounded-full bg-sun px-7 font-semibold text-navy hover:brightness-95">Créer ma carte digitale</Link>
            <a href={demoUrl} target="_blank" rel="noreferrer" className="inline-flex h-[52px] items-center justify-center rounded-full border border-line bg-white px-7 font-semibold text-navy hover:border-navy/40">Demander une démo</a>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {['Vitrine gratuite', 'Sans carte bancaire', 'Prête en 5 minutes', 'Accompagnement sur WhatsApp'].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5"><span className="font-bold text-green-text" aria-hidden>✓</span>{t}</li>
            ))}
          </ul>
          <div className="mt-6 w-full rounded-2xl border border-line bg-white p-6 text-left sm:p-8">
            <p className="mb-6 text-center text-[13px] font-bold uppercase tracking-[0.14em] text-muted">Les 5 fonctions essentielles</p>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {PRO_FEATURES.slice(0, 5).map((f, i) => (
                <li key={f.slug}>
                  <Link href={`/pro/fonctionnalites/${f.slug}/`} className="group flex h-full flex-col items-center gap-2 rounded-xl p-3 text-center transition hover:bg-soft">
                    <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-green bg-white text-2xl" aria-hidden>{f.icon}</span>
                    <span className="text-xs font-bold text-muted">{String(i + 1).padStart(2, '0')}{f.free ? ' · Gratuit' : ''}</span>
                    <b className="font-display text-lg leading-tight text-navy">{f.title}</b>
                    <span className="text-sm leading-snug text-muted">{f.short}</span>
                    <span className="mt-auto pt-1 text-sm font-semibold text-green-text group-hover:underline">Découvrir →</span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-center text-sm text-muted">Et aussi : {PRO_FEATURES.slice(5).map((f, i) => <span key={f.slug}>{i ? ', ' : ''}<Link href={`/pro/fonctionnalites/${f.slug}/`} className="font-semibold text-ink underline-offset-4 hover:underline">{f.title}</Link></span>)}.</p>
          </div>
        </div>
      </section>

      {/* 2. Les chiffres de la promesse (sans chiffres inventés). */}
      <section className="mx-auto max-w-wide px-4 py-10">
        <ul className="grid divide-y divide-line rounded-2xl border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[['24 h/24', 'vos clientes réservent, même quand le salon est fermé'], ['0 FCFA', 'pour créer votre vitrine et commencer'], ['5 min', 'pour être en ligne sur Belyah']].map(([n, t]) => (
            <li key={n} className="p-6"><b className="block font-display text-4xl">{n}</b><span className="text-sm text-muted">{t}</span></li>
          ))}
        </ul>
      </section>

      {/* 3. Trois vœux d'un coup (Planity) : les 3 piliers numérotés. */}
      <section className="bg-soft">
        <div className="mx-auto grid max-w-wide gap-12 px-4 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight md:text-5xl">Moins de temps au téléphone. Plus de clientes.</h2>
            <p className="mt-4 max-w-md text-lg text-muted">Des heures gagnées, de nouvelles clientes, une gestion simple. Voici Belyah, tout-en-un, depuis votre téléphone.</p>
            <Link href="/ajouter/" className="mt-7 inline-flex rounded-xl bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-deep">Découvrir gratuitement</Link>
          </div>
          <ol className="space-y-8">
            {PRO_FEATURES.slice(0, 3).map((f, i) => (
              <li key={f.slug} className="grid grid-cols-[auto_1fr] gap-5">
                <span className="font-display text-4xl">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <Link href={`/pro/fonctionnalites/${f.slug}/`} className="font-display text-2xl font-bold hover:underline">{f.title}</Link>
                  <ul className="mt-2 space-y-1 text-sm">
                    {f.benefits.slice(0, 3).map(([t]) => <li key={t} className="flex gap-2"><span aria-hidden>✓</span>{t}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Blocs illustrés, en alternance clair / sombre. */}
      <Block dark kicker="Vitrine gratuite" title={<>De nouvelles clientes.<br />En continu.</>}
        text="Certaines cherchent exactement votre spécialité, d’autres viennent d’arriver dans le quartier. Sur Belyah, elles vous trouvent, voient vos prix et réservent."
        points={['Votre vitrine sur Belyah, avec vos prestations et vos prix', 'Le chat avec vos clientes depuis votre vitrine', 'Un lien et un QR code à partager partout']}
        visual={<div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-float"><div className="flex items-center gap-1.5 border-b border-line bg-soft px-3 py-2" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-[#FF6159]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C941]" /><span className="ml-3 rounded-md bg-white px-3 py-0.5 text-[11px] text-muted">belyah.com</span></div><img src="/images/pro/recherche-belyah.jpg" alt="Les clientes trouvent votre vitrine sur Belyah et réservent directement" className="block w-full" loading="lazy" /></div>}
        href="/pro/fonctionnalites/vitrine-reservation/" />

      <Block flip kicker="Agenda" title={<>L’agenda se remplit<br />tout seul.</>}
        text="Plus besoin de décrocher : vos clientes réservent leur rendez-vous en autonomie, avec l’intervenant de leur choix."
        points={['Réservation 24 h/24', 'Planning de chaque intervenant', 'Heures creuses remplies avec les bons plans', 'Réservation depuis vos réseaux sociaux']}
        visual={<img src="/images/pro/agenda-ordinateur.jpg" alt="L’agenda de Belyah Pro" className="w-full rounded-2xl border border-line shadow-float" />}
        href="/pro/fonctionnalites/agenda-rappels/" />

      <Block dark title={<>Des clientes qui viennent<br />au rendez-vous.</>}
        text="La veille, votre cliente reçoit un rappel sur WhatsApp avec les boutons « Je confirme » ou « Déplacer ». Fini les fauteuils vides."
        points={['Confirmation dès la réservation', 'Rappel la veille sur WhatsApp', 'Le créneau se libère si elle déplace']}
        visual={
          <div className="mx-auto max-w-sm rounded-[2rem] bg-white/5 p-6 ring-1 ring-white/10">
            <div className="rounded-2xl bg-white p-4 text-ink shadow-float">
              <p className="flex items-center gap-2 text-xs text-muted"><span className="grid h-5 w-5 place-items-center rounded bg-[#25D366] text-[10px] text-white">W</span> Salon Kalia Beauté · Belyah</p>
              <p className="mt-2 text-sm">⏰ Rappel : votre RDV <b>demain à 10 h</b> pour <b>Tresses</b> chez Salon Kalia Beauté, Louis.</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
                <span className="rounded-lg bg-emerald-50 py-2 text-center text-emerald-700">✅ Je confirme</span>
                <span className="rounded-lg bg-soft py-2 text-center">🔄 Déplacer</span>
              </div>
            </div>
          </div>
        }
        href="/pro/fonctionnalites/agenda-rappels/" />

      <Block flip kicker="Belyah Pro" title={<>Votre salon<br />dans votre poche.</>}
        text="Assistant IA sur WhatsApp, fiches clientes, caisse et rapport du soir : la vue complète sur ordinateur, le suivi rapide sur téléphone."
        points={PRO_FEATURES.slice(2, 5).map((f) => f.title)}
        visual={<AppShots />}
        href="/pro/fonctionnalites/assistant-ia/" />

      {/* Le logiciel en vrai : captures du salon de démonstration (Belyah Pro). */}
      <section className="mx-auto max-w-page px-4 py-16 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-text">Belyah Pro en images</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">Tout votre salon, sur un seul écran.</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            ['accueil.jpg', 'Accueil', 'Les chiffres du jour, les actions à faire et votre vitrine de la semaine.'],
            ['discussions.jpg', 'Discussions', 'Tous les messages WhatsApp de vos clientes, avec l’assistant IA.'],
            ['a-faire.jpg', 'À faire', 'Qui relancer aujourd’hui : demandes, clientes à faire revenir, créneaux libres.'],
            ['vitrine.jpg', 'Ma vitrine', 'Ce que votre vitrine Belyah rapporte, et des bons plans prêts pour vos heures creuses.'],
          ].map(([img, title, text]) => (
            <figure key={img} className="overflow-hidden rounded-2xl border border-line bg-white shadow-float">
              <div className="flex gap-1.5 border-b border-line bg-soft px-3 py-2" aria-hidden><i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" /></div>
              <img src={`/images/pro/${img}`} alt={`Belyah Pro : écran ${title}`} className="w-full" loading="lazy" />
              <figcaption className="px-5 py-4"><b className="font-display text-lg text-navy">{title}</b><span className="mt-1 block text-sm text-muted">{text}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Block dark kicker="Analyser et fidéliser" title={<>Vos clientes,<br />à la loupe.</>}
        text="Belyah classe vos clientes (méthode RFM), vous dit qui relancer, envoie vos campagnes WhatsApp aux bonnes personnes et vous résume l’activité chaque soir et chaque mois."
        points={['Analyse clients RFM : championnes, fidèles, à risque', 'Campagnes ciblées sur WhatsApp, avec le consentement', 'Rapport du soir et rapport mensuel en PDF']}
        visual={
          <ul className="grid gap-3 sm:grid-cols-3">
            {PRO_FEATURES.slice(5).map((f) => (
              <li key={f.slug}>
                <Link href={`/pro/fonctionnalites/${f.slug}/`} className="block h-full rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 hover:bg-white/10">
                  <span className="text-3xl" aria-hidden>{f.icon}</span>
                  <b className="mt-2 block font-display text-lg">{f.title}</b>
                  <span className="mt-1 block text-sm text-white/70">{f.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        }
        href="/pro/fonctionnalites/analyse-clients-rfm/" />

      {/* 5. Une plateforme, tous les métiers (Fresha). */}
      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14 md:py-20">
          <h2 className="text-center font-display text-3xl font-bold md:text-4xl">Une plateforme, tous les métiers du bien-être</h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {UNIVERSES.flatMap((u) => u.sectors.slice(0, 3).map((s) => ({ u, s }))).map(({ u, s }) => (
              <li key={u.key + s.label}>
                <Link href={`/ajouter/?univers=${u.key}`} className="group relative block overflow-hidden rounded-2xl">
                  <img src={PHOTO[u.key]} alt="" className="h-36 w-full -scale-x-100 object-cover brightness-75 transition duration-500 group-hover:scale-105 group-hover:brightness-90 md:h-44" style={{ objectPosition: '70% 25%' }} />
                  <span className="absolute bottom-3 left-3 font-display text-lg font-bold text-white drop-shadow">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Appel final. */}
      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-wide flex-col items-start justify-between gap-6 px-4 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold">Votre vitrine en 5 minutes</h2>
            <p className="text-white/75">Gratuite, sans engagement. On peut aussi la créer avec vous.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/ajouter/" className="rounded-full bg-sun px-6 py-3.5 font-semibold text-navy hover:brightness-95">Créer mon compte gratuit</Link>
            <a href={TRIAL_URL} className="rounded-full bg-green px-6 py-3.5 font-semibold text-white hover:brightness-95">Essayer le logiciel</a>
            <Link href="/pro/tarifs/" className="rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Voir les tarifs</Link>
            <a href={demoUrl} target="_blank" rel="noreferrer" className="rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Demander une démo</a>
          </div>
        </div>
      </section>
    </>
  );
}
