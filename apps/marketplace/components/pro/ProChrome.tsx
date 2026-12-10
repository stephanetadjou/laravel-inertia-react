import Link from 'next/link';
import { Brand } from '@/components/Chrome';
import LineIcon from '@/components/pro/LineIcon';
import { APP_URL, TRIAL_URL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '@/lib/pro';
import { PRO_FEATURES } from '@/lib/proFeatures';

/* En-tête et pied du site pro (belyah.com/pro) : fonctionnalités, carte digitale, connexion. */

export const demoUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Bonjour, je souhaite une démo de Belyah pour mon activité.')}`;

export function ProHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy text-white">
      <div className="relative mx-auto flex h-[72px] max-w-wide items-center justify-between gap-4 px-4">
        <Link href="/pro/" aria-label="Belyah pour les pros, accueil" className="flex items-center gap-2">
          <Brand light />
          <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-navy">Pro</span>
        </Link>
        <nav className="hidden items-center gap-1 whitespace-nowrap text-[15px] lg:flex">
          <div className="group">
            <button type="button" className="inline-flex items-center gap-1 rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white group-focus-within:text-white">
              Fonctionnalités <span aria-hidden className="text-xs">▾</span>
            </button>
            <div className="invisible absolute inset-x-0 top-full z-40 border-b border-line bg-white text-ink opacity-0 shadow-float transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="mx-auto grid max-w-wide gap-2 px-6 py-6 sm:grid-cols-2 lg:grid-cols-3">
                {PRO_FEATURES.map((f) => (
                  <li key={f.slug}>
                    <Link href={`/pro/fonctionnalites/${f.slug}/`} className="flex gap-3 rounded-xl p-3 hover:bg-soft">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-soft text-xl" aria-hidden>{f.icon}</span>
                      <span>
                        <b className="block">{f.title} {f.free && <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Gratuit</span>}</b>
                        <span className="text-sm text-muted">{f.short}</span>
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/pro/carte-digitale/" className="flex gap-3 rounded-xl p-3 hover:bg-soft">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-soft text-xl" aria-hidden>🪪</span>
                    <span>
                      <b className="block">Carte digitale <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Gratuit</span></b>
                      <span className="text-sm text-muted">Votre carte de visite avec QR code.</span>
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <Link href="/pro/carte-digitale/" className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">Carte digitale</Link>
          <Link href="/pro/whatsapp/" className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">WhatsApp</Link>
          <Link href="/pro/tarifs/" className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">Tarifs</Link>
          <Link href="/pro/contact/" className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">Contact</Link>
          <Link href="/" className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">La marketplace</Link>
          <a href={`${APP_URL}/login`} className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">Se connecter</a>
          <a href={TRIAL_URL} className="rounded-lg px-3 py-2 font-semibold text-white/85 hover:text-white">Essai gratuit</a>
          <Link href="/ajouter/" className="ml-2 rounded-full bg-sun px-5 py-2.5 font-semibold text-navy hover:brightness-95">Créer mon compte gratuit</Link>
        </nav>
        <Link href="/ajouter/" className="whitespace-nowrap rounded-full bg-sun px-4 py-2 text-sm font-semibold text-navy lg:hidden">S’inscrire</Link>
      </div>
      {/* Téléphone : les fonctionnalités en pastilles. */}
      <ul className="flex gap-2 overflow-x-auto border-t border-white/10 px-4 py-2 [scrollbar-width:none] lg:hidden">
        {PRO_FEATURES.map((f) => (
          <li key={f.slug} className="shrink-0">
            <Link href={`/pro/fonctionnalites/${f.slug}/`} className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">{f.icon} {f.title.split(' ')[0]}</Link>
          </li>
        ))}
        <li className="shrink-0"><Link href="/pro/carte-digitale/" className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">🪪 Carte</Link></li>
        <li className="shrink-0"><Link href="/pro/tarifs/" className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">Tarifs</Link></li>
        <li className="shrink-0"><Link href="/pro/contact/" className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">Contact</Link></li>
        <li className="shrink-0"><a href={`${APP_URL}/login`} className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold">Se connecter</a></li>
      </ul>
    </header>
  );
}

export function ProFooter() {
  return (
    <footer className="bg-navy-deep text-white/75">
      <div className="mx-auto grid max-w-wide gap-8 px-4 py-12 text-sm md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Brand light />
          <p className="max-w-sm"><b className="block text-white">La beauté qui donne le sourire.</b>Le logiciel des pros de la beauté, du sport, du bien-être et de l’image, pensé pour l’Afrique.</p>
        </div>
        <ul className="space-y-2">
          <li className="font-semibold text-white">Fonctionnalités</li>
          {PRO_FEATURES.map((f) => <li key={f.slug}><Link href={`/pro/fonctionnalites/${f.slug}/`} className="hover:text-sun">{f.title}</Link></li>)}
          <li><Link href="/pro/carte-digitale/" className="hover:text-sun">Carte digitale</Link></li>
        </ul>
        <ul className="space-y-2">
          <li className="font-semibold text-white">Belyah</li>
          <li><Link href="/" className="hover:text-sun">La marketplace</Link></li>
          <li><Link href="/pro/tarifs/" className="hover:text-sun">Tarifs</Link></li>
          <li><Link href="/ajouter/" className="hover:text-sun">Créer ma vitrine gratuite</Link></li>
          <li><a href={`${APP_URL}/login`} className="hover:text-sun">Se connecter à Belyah Pro</a></li>
          <li><a href={demoUrl} target="_blank" rel="noreferrer" className="hover:text-sun">Demander une démo</a></li>
          <li><Link href="/pro/whatsapp/" className="hover:text-sun">WhatsApp et Belyah</Link></li>
          <li><Link href="/pro/a-propos/" className="hover:text-sun">À propos</Link></li>
        </ul>
        <ul className="space-y-2">
          <li className="font-semibold text-white">Contact</li>
          <li><a href={demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-sun"><LineIcon name="whatsapp" className="h-4 w-4" /> WhatsApp {WHATSAPP_DISPLAY}</a></li>
          <li className="inline-flex items-center gap-2"><LineIcon name="pin" className="h-4 w-4" /> Libreville, Gabon</li>
          <li className="flex items-center gap-2"><LineIcon name="clock" className="h-4 w-4" /> Lun.–sam., 8 h–19 h</li>
          <li><Link href="/pro/contact/" className="font-semibold text-sun hover:underline">Nous écrire →</Link></li>
        </ul>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} Belyah, une solution de Mercure Solutions · propulsé par ClientlyX</p>
    </footer>
  );
}
