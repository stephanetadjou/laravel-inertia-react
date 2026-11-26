import { notFound } from 'next/navigation';
import { HelpSearch } from '@/components/HelpSearch';
import { Icon } from '@/components/Icon';
import { Container } from '@/components/ui';
import { href, linksFor, tr, type Lang } from '@/lib/i18n';
import { GUIDE_SLUG, helpArticles, helpCategories, helpFaq, PLAN_LABEL, type HelpArticle } from '@/lib/help';

// Étapes du guide phare, en version courte pour la carte de l’accueil.
const GUIDE_SHORT: Record<Lang, string[]> = {
  fr: ['Créer votre compte et choisir votre métier', 'Remplir la base de connaissances', 'Ouvrir la prise de rendez-vous', 'Connecter votre numéro WhatsApp', 'Tester, puis activer l’assistant'],
  en: ['Create your account and choose your trade', 'Fill the knowledge base', 'Open booking', 'Connect your WhatsApp number', 'Test, then switch on the assistant'],
};

const L = (lang: Lang, b: { fr: string; en: string }) => b[lang];
const articleHref = (lang: Lang, slug: string) => href(lang, `/aide/${slug}`);

function PlanBadge({ lang, plan }: { lang: Lang; plan: HelpArticle['plan'] }) {
  const tone = { Gratuit: 'bg-green-soft text-green-text', Solo: 'bg-blue-soft text-blue-text', 'Équipe': 'bg-[#FFF4E6] text-[#B8460A]', Premium: 'bg-navy text-white' }[plan];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${tone}`}>{tr(lang, 'Dès', 'From')} {L(lang, PLAN_LABEL[plan])}</span>;
}

/** Accueil du centre d'aide : recherche, guide phare, rubriques, FAQ et contact. */
export function HelpHome({ lang }: { lang: Lang }) {
  const links = linksFor(lang);
  const guide = helpArticles.find((a) => a.slug === GUIDE_SLUG)!;
  const items = helpArticles.map((a) => ({
    href: articleHref(lang, a.slug),
    title: L(lang, a.title),
    summary: L(lang, a.summary),
    cat: L(lang, helpCategories.find((c) => c.key === a.cat)!.title),
  }));
  return (
    <>
      <section className="border-b border-line bg-soft">
        <Container className="flex flex-col items-center gap-6 py-16 text-center sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line">
            <Icon name="help" className="h-4 w-4 text-green-text" /> {tr(lang, 'Centre d’aide', 'Help centre')}
          </span>
          <h1 className="font-display text-[2.4rem] font-bold leading-[1.06] tracking-[-0.02em] text-navy sm:text-[3.2rem]">{tr(lang, 'Comment pouvons-nous vous aider ?', 'How can we help you?')}</h1>
          <p className="max-w-2xl text-[1.1rem] text-muted">{tr(lang, 'Guides pas à pas pour mettre ClientlyX en place et en tirer le meilleur.', 'Step-by-step guides to set up ClientlyX and get the most out of it.')}</p>
          <HelpSearch items={items} placeholder={tr(lang, 'Rechercher : assistant, rendez-vous, WhatsApp, devis…', 'Search: assistant, booking, WhatsApp, quotes…')} empty={tr(lang, 'Aucun article ne correspond. Écrivez-nous sur WhatsApp.', 'No matching article. Write to us on WhatsApp.')} />
        </Container>
      </section>

      <section className="py-16">
        <Container>
          <a href={articleHref(lang, guide.slug)} className="group grid gap-6 rounded-3xl bg-navy p-7 text-white sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-bold uppercase tracking-[0.14em] text-green">{tr(lang, 'Guide de démarrage', 'Getting-started guide')}</span>
              <h2 className="font-display text-[1.9rem] font-bold leading-tight">{L(lang, guide.title)}</h2>
              <p className="text-[15.5px] text-[#E2D8EC]">{L(lang, guide.summary)}</p>
              <span className="mt-2 inline-flex items-center gap-1.5 font-semibold text-green">{tr(lang, 'Suivre le guide', 'Follow the guide')} <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </div>
            <ol className="flex flex-col gap-2">
              {GUIDE_SHORT[lang].map((s, i) => (
                <li key={i} className="flex items-start gap-3 rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green text-[13px] font-bold">{i + 1}</span>
                  <span className="text-[14.5px] leading-snug text-[#EEE9F3]">{s}</span>
                </li>
              ))}
            </ol>
          </a>
        </Container>
      </section>

      <section className="pb-16">
        <Container className="flex flex-col gap-8">
          <h2 className="font-display text-[1.8rem] font-bold text-navy">{tr(lang, 'Les rubriques', 'Topics')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {helpCategories.map((c) => {
              const list = helpArticles.filter((a) => a.cat === c.key);
              return (
                <div key={c.key} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-soft text-navy"><Icon name={c.icon} className="h-5 w-5" /></span>
                  <p className="font-display text-[17px] font-bold text-navy">{L(lang, c.title)}</p>
                  <p className="text-[14px] text-muted">{L(lang, c.lead)}</p>
                  <ul className="mt-1 flex flex-col gap-1.5">
                    {list.map((a) => (
                      <li key={a.slug}>
                        <a href={articleHref(lang, a.slug)} className="text-[14px] font-semibold text-blue-text hover:underline">{L(lang, a.title)}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section id="faq" className="border-t border-line bg-soft py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-[1.8rem] font-bold text-navy">{tr(lang, 'Questions fréquentes', 'Frequently asked questions')}</h2>
            <div className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
              {helpFaq.map((f) => (
                <details key={f.q.fr} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[16.5px] font-bold text-navy [&::-webkit-details-marker]:hidden">
                    {L(lang, f.q)}
                    <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-180" />
                  </summary>
                  <p className="pt-3 text-[15px] leading-relaxed text-muted">{L(lang, f.a)}</p>
                </details>
              ))}
            </div>
          </div>
          <ContactCard lang={lang} links={links} />
        </Container>
      </section>
    </>
  );
}

function ContactCard({ lang, links }: { lang: Lang; links: ReturnType<typeof linksFor> }) {
  return (
    <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-navy p-7 text-white">
      <p className="font-display text-[20px] font-bold">{tr(lang, 'Besoin d’un coup de main ?', 'Need a hand?')}</p>
      <p className="text-[15px] text-[#E2D8EC]">{tr(lang, 'Notre équipe à Libreville répond sur WhatsApp, en français ou en anglais.', 'Our team in Libreville answers on WhatsApp, in French or English.')}</p>
      <a href={links.whatsapp} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-green font-semibold text-white"><Icon name="message" className="h-5 w-5" /> {tr(lang, 'Écrire sur WhatsApp', 'Write on WhatsApp')}</a>
      <a href={links.demo} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/25 font-semibold text-white hover:border-white/60"><Icon name="calendar" className="h-4 w-4" /> {tr(lang, 'Réserver une démo', 'Book a demo')}</a>
    </aside>
  );
}

/** Article du centre d'aide, avec le menu des rubriques à gauche. */
export function HelpArticlePage({ slug, lang }: { slug: string; lang: Lang }) {
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) notFound();
  const links = linksFor(lang);
  const cat = helpCategories.find((c) => c.key === a.cat)!;
  const siblings = helpArticles.filter((x) => x.cat === a.cat && x.slug !== a.slug);
  return (
    <section className="py-12">
      <Container className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <nav aria-label={tr(lang, 'Rubriques de l’aide', 'Help topics')} className="order-2 flex flex-col gap-5 lg:order-1 lg:sticky lg:top-24 lg:h-fit">
          <a href={href(lang, '/aide')} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-blue-text">← {tr(lang, 'Centre d’aide', 'Help centre')}</a>
          {helpCategories.map((c) => (
            <div key={c.key} className="flex flex-col gap-1">
              <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-muted"><Icon name={c.icon} className="h-3.5 w-3.5" /> {L(lang, c.title)}</p>
              {helpArticles.filter((x) => x.cat === c.key).map((x) => (
                <a key={x.slug} href={articleHref(lang, x.slug)} aria-current={x.slug === a.slug ? 'page' : undefined} className={`rounded-lg px-2.5 py-1.5 text-[14px] ${x.slug === a.slug ? 'bg-navy font-semibold text-white' : 'text-navy hover:bg-soft'}`}>
                  {L(lang, x.title)}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <article className="order-1 flex min-w-0 flex-col gap-6 lg:order-2">
          <div className="flex flex-wrap items-center gap-2 text-[14px] text-muted">
            <span>{L(lang, cat.title)}</span>
            <PlanBadge lang={lang} plan={a.plan} />
          </div>
          <h1 className="font-display text-[2.1rem] font-bold leading-[1.1] text-navy sm:text-[2.6rem]">{L(lang, a.title)}</h1>
          <p className="max-w-3xl text-[1.08rem] leading-relaxed text-muted">{L(lang, a.summary)}</p>
          <ol className="flex flex-col gap-3">
            {a.steps.map((s, i) => (
              <li key={i} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green font-display text-[15px] font-bold text-white">{i + 1}</span>
                <p className="pt-1 text-[15.5px] leading-relaxed text-ink">{L(lang, s)}</p>
              </li>
            ))}
          </ol>
          {a.tip && (
            <p className="flex items-start gap-3 rounded-2xl bg-blue-soft p-5 text-[15px] leading-relaxed text-navy">
              <Icon name="sparkles" className="mt-0.5 h-5 w-5 shrink-0 text-blue-text" /> {L(lang, a.tip)}
            </p>
          )}
          {siblings.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <p className="font-display text-[17px] font-bold text-navy">{tr(lang, 'Dans la même rubrique', 'In the same topic')}</p>
              <div className="flex flex-wrap gap-2">
                {siblings.map((x) => (
                  <a key={x.slug} href={articleHref(lang, x.slug)} className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-navy hover:border-navy/40">{L(lang, x.title)}</a>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-line p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-muted">{tr(lang, 'Cet article ne répond pas à votre question ?', 'This article doesn’t answer your question?')}</p>
            <div className="flex gap-2">
              <a href={links.whatsapp} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-lg bg-green px-4 text-[14px] font-semibold text-white"><Icon name="message" className="h-4 w-4" /> WhatsApp</a>
              <a href={links.signup} className="inline-flex h-10 items-center rounded-lg border border-line px-4 text-[14px] font-semibold text-navy">{tr(lang, 'Essai gratuit', 'Free trial')}</a>
            </div>
          </div>
        </article>
      </Container>
    </section>
  );
}
