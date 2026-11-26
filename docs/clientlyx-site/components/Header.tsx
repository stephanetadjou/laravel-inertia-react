'use client';

import { usePathname } from 'next/navigation';
import { content, href, langOf, switchPath, tr, type Lang } from '@/lib/i18n';
import type { MenuItem } from '@/lib/site';
import { ActivitiesMenu } from './ActivitiesMenu';
import { Icon } from './Icon';
import { NavDropdown } from './NavDropdown';
import { Logo } from './ui';

// En-tête : Activités et Fonctionnalités s'ouvrent au clic (NavDropdown),
// le menu mobile repose sur <details>. La langue suit l’adresse (/en = anglais).
export function Header() {
  const pathname = usePathname() ?? '/';
  const lang = langOf(pathname);
  const { discoverMenu, families, featureMenu, links } = content(lang);
  const h = (p: string) => href(lang, p);
  const soon = tr(lang, 'Bientôt', 'Soon');
  const bare = lang === 'en' ? pathname.replace(/^\/en(?=\/|$)/, '') || '/' : pathname;
  const is = (p: string) => bare === p || bare.startsWith(`${p}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center gap-4 px-5 sm:px-8 xl:gap-6">
        <a href={h('/')} aria-label={tr(lang, 'ClientlyX, accueil', 'ClientlyX, home')} className="shrink-0">
          <Logo id="lg-header" />
        </a>

        {/* Menu en pilule (maquette de STEPH2 du 26/11/2026) : Démo, Activités, Fonctionnalités, Assistant IA, Tarifs | Aide, À propos, Contact. */}
        <nav className="mx-auto hidden items-center gap-0.5 rounded-full border border-line bg-white p-1 xl:flex" aria-label={tr(lang, 'Navigation principale', 'Main navigation')}>
          <Pill href={h('/demo')} active={is('/demo')}>{tr(lang, 'Démo', 'Demo')}</Pill>
          <NavDropdown label={tr(lang, 'Activités', 'Industries')} active={is('/activites')}>
            <ActivitiesMenu families={families} lang={lang} />
          </NavDropdown>
          <NavDropdown label={tr(lang, 'Fonctionnalités', 'Features')} active={is('/fonctionnalites') || is('/carte-digitale') || is('/whatsapp')}>
            <div className="grid grid-cols-3 gap-x-2 gap-y-1">
              {featureMenu.map((col) => (
                <div key={col.title} className="flex flex-col gap-1">
                  <p className="px-3 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-muted">{col.title}</p>
                  {col.items.map((i) => <FeatureCard key={i.label} item={i} lang={lang} soon={soon} />)}
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4">
              {discoverMenu.map((i) => (
                <a key={i.label} href={h(i.href)} className="inline-flex items-center gap-2 text-[14px] font-semibold text-navy/80 hover:text-green-text">
                  <Icon name={i.icon} className="h-4 w-4 text-green-text" /> {i.label}
                </a>
              ))}
            </div>
          </NavDropdown>
          <Pill href={h('/assistant-ia')} active={is('/assistant-ia')}><Icon name="sparkles" className="h-3.5 w-3.5 text-green-text" /> {tr(lang, 'Assistant IA', 'AI assistant')}</Pill>
          <Pill href={h('/tarifs')} active={is('/tarifs')}>{tr(lang, 'Tarifs', 'Pricing')}</Pill>
          <span aria-hidden className="mx-1.5 h-5 w-px bg-line" />
          <Pill href={h('/aide')} active={is('/aide')}>{tr(lang, 'Aide', 'Help')}</Pill>
          <Pill href={h('/a-propos')} active={is('/a-propos')}>{tr(lang, 'À propos', 'About')}</Pill>
          <Pill href={h('/contact')} active={is('/contact')}>Contact</Pill>
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
          <LangSwitch lang={lang} pathname={pathname} />
          <a href={links.login} className="hidden whitespace-nowrap px-1.5 text-[14px] font-semibold text-navy/80 hover:text-navy 2xl:inline">{tr(lang, 'Se connecter', 'Log in')}</a>
          <a href={links.signup} className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-green px-4 text-[14px] font-semibold text-white hover:brightness-110">{tr(lang, 'Essai gratuit', 'Free trial')}</a>
        </div>

        <div className="ml-auto flex items-center gap-2 xl:hidden">
          <LangSwitch lang={lang} pathname={pathname} />
          <details className="group">
            <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-4 text-[15px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
              Menu <Icon name="menu" className="h-5 w-5 group-open:hidden" /><Icon name="close" className="hidden h-5 w-5 group-open:block" />
            </summary>
            <div className="absolute inset-x-0 top-[72px] max-h-[calc(100dvh-72px)] overflow-y-auto border-b border-line bg-white px-5 pb-6 pt-2 shadow-float">
              <MobileSection label={tr(lang, 'Activités', 'Industries')}>
                {families.map((f) => (
                  <a key={f.slug} href={h(`/activites/${f.slug}`)} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-[16px] font-medium text-navy">
                    <Icon name={f.icon} className="h-[18px] w-[18px] text-green-text" /> {f.name}
                  </a>
                ))}
              </MobileSection>
              <MobileSection label={tr(lang, 'Fonctionnalités', 'Features')}>
                {featureMenu.map((col) => (
                  <div key={col.title}>
                    <p className="px-2 pt-3 text-xs font-bold uppercase tracking-[0.16em] text-muted">{col.title}</p>
                    {col.items.map((i) => <MenuLink key={i.label} item={i} lang={lang} soon={soon} />)}
                  </div>
                ))}
              </MobileSection>
              <div className="my-3 h-px bg-line" />
              {[
                ['/demo', tr(lang, 'Démo', 'Demo')],
                ['/assistant-ia', tr(lang, 'Assistant IA', 'AI assistant')],
                ['/tarifs', tr(lang, 'Tarifs', 'Pricing')],
                ['/aide', tr(lang, 'Aide', 'Help')],
                ['/a-propos', tr(lang, 'À propos', 'About')],
                ['/contact', 'Contact'],
              ].map(([p, label]) => (
                <a key={p} href={h(p)} className={`block rounded-xl px-2 py-2.5 text-[16px] font-medium ${is(p) ? 'bg-soft text-navy' : 'text-navy'}`}>{label}</a>
              ))}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={links.login} className="inline-flex h-12 items-center justify-center rounded-lg border border-line font-semibold text-navy">{tr(lang, 'Se connecter', 'Log in')}</a>
                <a href={links.signup} className="inline-flex h-12 items-center justify-center rounded-lg bg-green font-semibold text-white">{tr(lang, 'Essai gratuit', 'Free trial')}</a>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

/** Sélecteur FR | EN : ouvre la même page dans l’autre langue. */
function LangSwitch({ lang, pathname }: { lang: Lang; pathname: string }) {
  return (
    <span className="inline-flex h-9 items-center rounded-full border border-line p-0.5 text-[13px] font-bold" aria-label={tr(lang, 'Langue', 'Language')}>
      {(['fr', 'en'] as Lang[]).map((l) => (
        <a
          key={l}
          href={switchPath(pathname, l)}
          hrefLang={l}
          aria-current={l === lang ? 'true' : undefined}
          className={`rounded-full px-2.5 py-1 ${l === lang ? 'bg-navy text-white' : 'text-navy/70 hover:text-navy'}`}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </span>
  );
}

function Pill({ href: to, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <a href={to} aria-current={active ? 'page' : undefined} className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[14px] font-medium hover:text-navy ${active ? 'bg-soft text-navy' : 'text-navy/75'}`}>
      {children}
    </a>
  );
}

function MenuLink({ item, lang, soon }: { item: MenuItem; lang: Lang; soon: string }) {
  return (
    <a href={href(lang, item.href)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-navy hover:bg-soft">
      <Icon name={item.icon} className="h-5 w-5 shrink-0 text-green-text" />
      <span className="whitespace-nowrap">{item.label}</span>
      {item.soon && <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[11px] font-semibold text-blue-text">{soon}</span>}
    </a>
  );
}

function FeatureCard({ item, lang, soon }: { item: MenuItem; lang: Lang; soon: string }) {
  return (
    <a href={href(lang, item.href)} className="flex items-start gap-3 rounded-xl p-3 hover:bg-soft">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-soft text-navy ring-1 ring-line">
        <Icon name={item.icon} className="h-[18px] w-[18px]" />
      </span>
      <span>
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-navy">
          {item.label}
          {item.soon && <span className="rounded-full bg-blue-soft px-2 py-0.5 text-[11px] font-semibold text-blue-text">{soon}</span>}
        </span>
        {item.desc && <span className="block text-[13px] leading-snug text-muted">{item.desc}</span>}
      </span>
    </a>
  );
}

function MobileSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group/sec border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between px-2 py-3.5 text-[16px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
        {label} <Icon name="chevron" className="h-5 w-5 text-muted transition group-open/sec:rotate-180" />
      </summary>
      <div className="pb-3">{children}</div>
    </details>
  );
}
