import Link from 'next/link';
import { PRO_URL } from '@/lib/api';

/* En-tête et pied de page ConnectlyX. « Pour les entreprises » mène au site ClientlyX. */

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`cx-brand font-display text-xl ${light ? 'text-white' : 'text-ink'}`}>
      <span aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-sun align-middle ring-4 ring-sun/30" />
      Connectly<span className="cx-x">X</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="ConnectlyX, accueil">
          <Brand />
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/#annuaire" className="hidden rounded-lg px-3 py-2 font-medium text-muted hover:text-ink sm:inline-block">
            Trouver une entreprise
          </Link>
          <a href={`${PRO_URL}/?utm_source=connectlyx`} className="hidden items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-ink hover:text-green-text md:inline-flex">
            Pour les entreprises
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
          <Link href="/ajouter/" className="cx-btn px-3 py-2 text-sm">
            <span className="sm:hidden">+ Ajouter</span>
            <span className="hidden sm:inline">Ajouter mon entreprise</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cx-network text-white/80">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Brand light />
          <p className="max-w-md">L’annuaire des entreprises qui gèrent leurs clients avec ClientlyX. Vos demandes arrivent directement chez elles, sur WhatsApp.</p>
        </div>
        <div className="space-y-2 sm:text-right">
          <a href={`${PRO_URL}/?utm_source=connectlyx`} className="font-semibold text-sun hover:underline">
            Vous êtes une entreprise ? Créez votre vitrine gratuitement
          </a>
          <p className="text-white/60">© {new Date().getFullYear()} Mercure Solutions · ClientlyX</p>
        </div>
      </div>
    </footer>
  );
}
