import type { ReactNode } from 'react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { SectorOrb, Timeline } from '@/components/SectorVisuals';
import { AgendaPhoneMock, RapportMock, CampagneMock, ClientMock, DashboardMock, RelancesMock, SegmentsMock, WhatsAppMock, WithPhone } from '@/components/mockups';
import { CtaBand, PricingCards } from '@/components/sections';
import { Button, Container, SectionTitle, StatusBadge } from '@/components/ui';
import { content, href, tr, type Lang } from '@/lib/i18n';
import type { Family } from '@/lib/site';

// Visuel de la partie « solution », choisi selon ce qui compte le plus pour le métier.
const visuals: Record<string, ReactNode> = {
  beaute: <WithPhone main={<RelancesMock />} phone={<WhatsAppMock />} />,
  sante: <WithPhone main={<RelancesMock />} phone={<AgendaPhoneMock />} />,
  sport: <WithPhone main={<DashboardMock />} phone={<AgendaPhoneMock />} />,
  technique: <WithPhone main={<ClientMock />} phone={<WhatsAppMock />} />,
  pro: <WithPhone main={<SegmentsMock />} phone={<WhatsAppMock />} />,
  commerce: <WithPhone main={<SegmentsMock />} phone={<CampagneMock />} />,
  formation: <WithPhone main={<RelancesMock />} phone={<WhatsAppMock />} />,
  vehicules: <WithPhone main={<RelancesMock />} phone={<AgendaPhoneMock />} />,
  flotte: <WithPhone main={<DashboardMock />} phone={<RapportMock />} />,
};

// Mot utilisé dans le titre « Ce que ClientlyX change pour votre … ».
const place: Record<Lang, Record<string, string>> = {
  fr: { beaute: 'salon', sport: 'salle', pro: 'agence', commerce: 'boutique', formation: 'centre', vehicules: 'agence de location', flotte: 'flotte' },
  en: { beaute: 'salon', sport: 'gym', pro: 'agency', commerce: 'shop', formation: 'centre', vehicules: 'rental business', flotte: 'fleet' },
};

const steps = (lang: Lang) => [
  { id: 'probleme', n: '1', label: tr(lang, 'Le problème', 'The problem') },
  { id: 'difficultes', n: '2', label: tr(lang, 'Les difficultés', 'The pain points') },
  { id: 'solution', n: '3', label: tr(lang, 'La solution', 'The solution') },
  { id: 'gains', n: '4', label: tr(lang, 'Vos gains', 'What you gain') },
];

export function SectorPage({ slug, lang }: { slug: string; lang: Lang }) {
  const { families, links } = content(lang);
  const h = (p: string) => href(lang, p);
  const f = families.find((x) => x.slug === slug);
  if (!f) notFound();
  const others = families.filter((x) => x.slug !== f.slug);
  const live = f.solutions.filter((s) => s.status === 'dispo').length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-[#FAFAF9]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_78%_40%,rgba(91,58,134,.08),transparent)]" />
        <Container className="relative flex flex-col gap-10 py-14 lg:py-16">
          <nav aria-label={tr(lang, 'Fil d’Ariane', 'Breadcrumb')} className="flex items-center gap-2 text-[14px] text-muted">
            <a href={h('/activites')} className="hover:text-navy">{tr(lang, 'Activités', 'Industries')}</a>
            <span aria-hidden>/</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-navy"><Icon name={f.icon} className="h-4 w-4 text-blue-text" /> {f.name}</span>
          </nav>
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
            <div className="flex min-w-0 flex-col gap-6">
              <h1 className="text-balance font-display text-[2.4rem] font-bold leading-[1.05] tracking-[-0.025em] text-navy sm:text-[3.2rem]">{f.message}</h1>
              <span aria-hidden className="h-px w-12 bg-navy/30" />
              <p className="max-w-xl text-[1.08rem] leading-relaxed text-muted">{f.intro}</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button href={links.demo} variant="dark" size="lg">{tr(lang, 'Réserver une démonstration', 'Book a demo')}</Button>
                <a href={links.signup} className="inline-flex items-center gap-1.5 whitespace-nowrap px-2 font-semibold text-blue-text">{tr(lang, 'ou commencer l’essai gratuit', 'or start the free trial')} <Icon name="arrow" className="h-4 w-4" /></a>
              </div>
              <div className="flex flex-wrap gap-2">
                {f.trades.map((t) => (
                  <span key={t} className="rounded-full border border-line bg-white px-3 py-1 text-[13px] font-medium text-navy">{t}</span>
                ))}
              </div>
            </div>
            <div className="min-w-0"><SectorOrb f={f} photo={sectorPhoto(f.slug)} /></div>
          </div>
          <dl className="grid overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-3 sm:divide-x sm:divide-line">
            <Fact label={tr(lang, 'Rythme de retour', 'Return rhythm')} value={f.rhythm} />
            <Fact label={tr(lang, 'Signal de départ', 'Leaving signal')} value={f.signal} />
            <Fact label={tr(lang, 'Module métier', 'Trade module')} value={f.module} />
          </dl>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {steps(lang).map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 transition hover:border-blue/40 hover:shadow-card">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-soft font-display text-[15px] font-bold text-blue-text">{s.n}</span>
                  <span className="font-semibold text-navy">{s.label}</span>
                  <Icon name="chevron" className="ml-auto h-4 w-4 text-muted transition group-hover:translate-y-0.5" />
                </a>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 1. Le problème */}
      <section id="probleme" className="scroll-mt-20 py-20">
        <Container className="flex flex-col gap-10">
          <PartLabel n="1" label={tr(lang, 'Le problème', 'The problem')} tone="warn" />
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <div className="flex flex-col gap-5">
              <h2 className="text-balance font-display text-[1.9rem] font-bold leading-[1.12] tracking-[-0.01em] text-navy sm:text-[2.5rem]">{f.problem.headline}</h2>
              <p className="max-w-[62ch] text-[1.08rem] leading-relaxed text-muted">{f.problem.text}</p>
            </div>
            <CostCard f={f} lang={lang} />
          </div>
          <div className="flex flex-col gap-5">
            <h3 className="font-display text-[1.35rem] font-bold text-navy">{tr(lang, 'Un contact au bon moment. Pas un client perdu.', 'A contact at the right time. Not a lost customer.')}</h3>
            <Timeline f={f} lang={lang} />
            <p className="text-[12.5px] text-muted">{tr(lang, 'Exemple illustratif, données fictives.', 'Illustrative example, fictional data.')}</p>
          </div>
        </Container>
      </section>

      {/* 2. Les difficultés */}
      <section id="difficultes" className="scroll-mt-20 border-y border-line bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <PartLabel n="2" label={tr(lang, 'Les difficultés', 'The pain points')} tone="warn" />
          <SectionTitle title={tr(lang, 'Ce qui se passe, concrètement, au quotidien.', 'What actually happens, day to day.')} lead={tr(lang, 'Ce que nous entendons le plus souvent, en visite, chez les gérants et leurs équipes.', 'What we hear most often when visiting managers and their teams.')} />
          <ol className="grid overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-2 lg:grid-cols-4">
            {f.difficulties.map((d, i) => (
              <li key={d.title} className="flex flex-col gap-3 border-t-2 border-t-warn/70 p-6 sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(odd)]:border-r-line lg:[&:not(:last-child)]:border-r lg:[&:not(:last-child)]:border-r-line">
                <span className="text-[12px] font-bold tabular-nums tracking-[0.14em] text-muted">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-display text-[18px] font-bold leading-tight text-warn">{d.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-muted">{d.text}</p>
                <p className="mt-auto border-t border-line pt-3 text-[13.5px] font-semibold text-navy">{d.cost}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 3. La solution */}
      <section id="solution" className="scroll-mt-20 py-20">
        <Container className="flex flex-col gap-12">
          <PartLabel n="3" label={tr(lang, 'La solution ClientlyX', 'The ClientlyX solution')} tone="green" />
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
            <div className="flex min-w-0 flex-col gap-8">
              <SectionTitle
                eyebrow={tr(lang, 'Votre fichier client', 'Your customer file')}
                title={lang === 'en' ? `Your ${f.file.unit} are already there. You just need to keep track of them.` : `Vos ${f.file.unit} sont déjà là. Encore faut-il ne pas les perdre de vue.`}
                lead={tr(lang, 'ClientlyX repère chaque matin ceux qui dépassent leur rythme habituel et prépare le message. Vous gardez la main : un clic pour envoyer.', 'Every morning, ClientlyX spots those who go past their usual rhythm and prepares the message. You stay in control: one click to send.')}
              />
            </div>
            <div className="min-w-0">{visuals[f.slug]}</div>
          </div>
          <SectionTitle
            title={tr(lang, 'À chaque difficulté, une réponse précise.', 'A precise answer to every pain point.')}
            lead={live === f.solutions.length ? tr(lang, 'Toutes ces réponses sont déjà disponibles dans l’application.', 'All these answers are already available in the app.') : lang === 'en' ? `${live} of ${f.solutions.length} answers are already available in the app. The others come with the ${f.short} module, marked “Coming soon”.` : `${live} réponses sur ${f.solutions.length} sont déjà disponibles dans l’application. Les autres arrivent avec le module ${f.short}, et sont signalées « Bientôt ».`}
          />
          <ol className="flex flex-col divide-y divide-line overflow-hidden rounded-3xl border border-line">
            {f.solutions.map((s, i) => (
              <li key={s.title} className="grid gap-4 bg-white p-6 md:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.6fr)] md:items-start md:gap-8 md:p-7">
                <div className="flex items-start gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-warn-soft font-display text-[13px] font-bold text-warn">{i + 1}</span>
                  <p className="pt-0.5 text-[15px] font-semibold leading-snug text-muted">{f.difficulties[i].title}</p>
                </div>
                <Icon name="arrow" className="hidden h-5 w-5 text-green-text md:mt-1 md:block" />
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[19px] font-bold leading-tight text-navy">{s.title}</h3>
                  </div>
                  <p className="text-[15px] leading-relaxed text-muted">{s.text}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-soft px-2.5 py-0.5 text-[12.5px] font-semibold text-blue-text">{s.feature}</span>
                    <StatusBadge status={s.status} lang={lang} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 4. Les gains */}
      <section id="gains" className="scroll-mt-20 border-t border-line bg-navy-deep py-20">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <p className="font-display text-[15px] font-bold uppercase tracking-[0.16em] text-green">{tr(lang, 'Ce que vous gagnez', 'What you gain')}</p>
            <h2 className="max-w-3xl text-balance font-display text-[1.9rem] font-bold leading-[1.12] text-white sm:text-[2.4rem]">{lang === 'en' ? `What ClientlyX changes for your ${place.en[f.slug] ?? 'business'}.` : `Ce que ClientlyX change pour votre ${place.fr[f.slug] ?? 'activité'}.`}</h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {f.gains.map((g, i) => (
              <li key={g} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-green font-display text-[16px] font-bold text-navy-deep">{i + 1}</span>
                <p className="font-display text-[19px] font-bold leading-snug text-white">{g}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href={links.signup} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-lg bg-green px-7 text-base font-semibold text-white hover:brightness-110">{tr(lang, 'Essai gratuit de 14 jours', '14-day free trial')} <Icon name="arrow" className="h-4 w-4" /></a>
            <a href={links.demo} className="inline-flex h-[52px] items-center justify-center rounded-lg border border-white/20 px-7 text-base font-semibold text-white hover:border-white/50">{tr(lang, 'Réserver une démonstration', 'Book a demo')}</a>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle center eyebrow={tr(lang, 'Tarifs', 'Pricing')} title={tr(lang, 'Un prix adapté à la taille de votre équipe.', 'A price that fits the size of your team.')} />
          {f.pricingNote && <p className="mx-auto max-w-3xl rounded-2xl bg-blue-soft px-5 py-4 text-center text-[15px] leading-relaxed text-navy">{f.pricingNote}</p>}
          <PricingCards lang={lang} />
        </Container>
      </section>

      <section className="pt-16">
        <Container className="flex flex-col gap-4">
          <p className="font-display text-[18px] font-bold text-navy">{tr(lang, 'Autres activités', 'Other industries')}</p>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <a key={o.slug} href={h(`/activites/${o.slug}`)} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[14.5px] font-semibold text-navy hover:border-blue/40">
                <Icon name={o.icon} className="h-4 w-4 text-blue-text" /> {o.name}
              </a>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line p-5 last:border-b-0 sm:border-b-0">
      <dt className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="text-[15px] font-semibold leading-snug text-navy">{value}</dd>
    </div>
  );
}

function PartLabel({ n, label, tone }: { n: string; label: string; tone: 'warn' | 'green' }) {
  const c = tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-green-soft text-green-text';
  return (
    <div className="flex items-center gap-4">
      <span className={`grid h-11 w-11 place-items-center rounded-full font-display text-[18px] font-bold ${c}`}>{n}</span>
      <p className="font-display text-[15px] font-bold uppercase tracking-[0.16em] text-navy">{label}</p>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

function CostCard({ f, lang }: { f: Family; lang: Lang }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
      <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">{f.calc.label}</p>
      <dl className="mt-4 flex flex-col divide-y divide-line text-[15px]">
        {f.calc.lines.map(([k, v], i) => (
          <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="font-semibold tabular-nums text-navy">{i > 0 ? '× ' : ''}{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 rounded-xl bg-warn-soft px-4 py-3 font-display text-[18px] font-bold leading-snug text-[#7C2D12]">= {f.calc.total}</p>
      <p className="mt-3 text-[12.5px] text-muted">{tr(lang, 'Estimation indicative, à ajuster avec vos propres chiffres.', 'Indicative estimate, to adjust with your own figures.')}</p>
    </div>
  );
}

// Photo du professionnel du secteur, si elle a été déposée dans public/images/secteurs/
// (beaute.png, sante.png…). Sinon, l’emblème dessiné reste affiché.
function sectorPhoto(slug: string): string | undefined {
  return ['png', 'webp', 'jpg'].map((ext) => `/images/secteurs/${slug}.${ext}`).find((p) => existsSync(join(process.cwd(), 'public', p)));
}
