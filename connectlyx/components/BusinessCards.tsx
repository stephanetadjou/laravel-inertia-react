'use client';

import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { showcaseLink } from '@/components/ShareShowcase';
import { PRO_URL } from '@/lib/api';
import { useAccount } from '@/lib/auth';
import { encodeQr, qrPath } from '@/lib/qrcode';
import { sectorTheme } from '@/lib/sectors';

/*
 * « Ma carte » dans Gérer : aperçu de la carte digitale (en ligne) et de la carte
 * de visite imprimable de l'entreprise, remplies avec sa vitrine. La personnalisation
 * (logo, textes, contacts, impression 85 × 55 mm) se fait sur le site ClientlyX.
 * Première carte gratuite avec « Créé avec ClientlyX » ; les suivantes, payantes, sans mention.
 */

type Biz = { plan?: string; card_url?: string | null; slug: string; name: string; slogan: string | null; color: string | null; univers?: string | null; sector?: string | null; logo_url: string | null; whatsapp?: string | null; city?: string | null; description: string | null };

function Qr({ text, className, color = '#2B1A3D' }: { text: string; className: string; color?: string }) {
  const m = encodeQr(text, 'M');
  const box = m.size + 8;
  return (
    <svg viewBox={`0 0 ${box} ${box}`} className={className} shapeRendering="crispEdges" role="img" aria-label="QR code de la carte">
      <rect width={box} height={box} fill="#fff" />
      <path d={qrPath(m)} fill={color} />
    </svg>
  );
}

export function BusinessCards({ b, services }: { b: Biz; services: string[] }) {
  const [account] = useAccount();
  const [link, setLink] = useState(`https://clientlyx.com/${b.slug}`);
  useEffect(() => setLink(showcaseLink(b.slug)), [b.slug]);
  const color = b.color || sectorTheme(b.univers ?? b.sector ?? '');
  const phone = b.whatsapp ? `+${b.whatsapp}` : '';
  const person = account?.name ?? '';
  const what = services.slice(0, 4);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Offre Gratuit : lien et rendu ; les fichiers se débloquent une fois ou avec Solo.
  const locked = (b.plan ?? 'gratuit') === 'gratuit';
  const [paywall, setPaywall] = useState(false);
  const exportAll = async () => {
    if (locked) return setPaywall(true);
    setBusy(true);
    setFailed(false);
    try {
      const { exportZip } = await import('@/lib/qrExport');
      await exportZip({ name: b.name, person, job: '', phone, email: '', color, link, photo: b.logo_url, lang: 'fr' });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  const customize = `${PRO_URL}/carte-digitale/?entreprise=${encodeURIComponent(b.name)}&nom=${encodeURIComponent(person)}&tel=${encodeURIComponent(phone)}&couleur=${encodeURIComponent(color)}&lien=${encodeURIComponent(link)}&s=${encodeURIComponent(b.slug)}&utm_source=connectlyx&utm_medium=gerer`;

  return (
    <>
      <h1 className="font-display text-xl font-bold">Ma carte</h1>
      <p className="mt-1 text-sm text-muted">Votre carte digitale et votre carte de visite, déjà remplies avec votre vitrine. Le lien et le QR code ouvrent votre carte digitale : WhatsApp, appel, enregistrement du contact et prise de RDV.</p>

      {/* Lien de la carte digitale et fichier de tous les formats imprimables. */}
      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted">Lien de ma carte digitale</span>
          <a href={b.card_url || link} target="_blank" rel="noreferrer" className="block truncate font-semibold text-blue-text underline-offset-2 hover:underline">{link.replace(/^https?:\/\//, '')}</a>
        </span>
        <a href={b.card_url || link} target="_blank" rel="noreferrer" className="cx-btn-ghost shrink-0 rounded-full px-4">Voir l’aperçu</a>
        <button type="button" onClick={exportAll} disabled={busy} className="cx-btn shrink-0 rounded-full px-4 disabled:opacity-60">{busy ? 'Préparation…' : locked ? '🔒 Télécharger tous les formats (ZIP)' : '⬇ Télécharger tous les formats (ZIP)'}</button>
      </div>
      <p className="mt-1 text-xs text-muted">ZIP : carte de visite (1 face, recto, verso), chevalet A6, autocollants vitrine et voiture, badge, affiche A5 · en PDF pour l’imprimeur et en images PNG.</p>
      {failed && <p className="mt-1 text-sm text-warn">Le fichier n’a pas pu être préparé. Réessayez, ou essayez un autre navigateur.</p>}
      {paywall && (
        <div className="mt-3 rounded-2xl bg-sun/15 p-4 ring-1 ring-sun/40">
          <b className="block">🔒 Débloquez vos fichiers à imprimer</b>
          <p className="mt-1 text-sm text-ink/80">Avec l’offre Gratuit, vous gardez votre carte digitale et son lien à partager. Les fichiers PDF et PNG se débloquent :</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a href={`https://wa.me/24104035763?text=${encodeURIComponent(`Bonjour, je souhaite acheter le pack fichiers de ma carte (5 000 FCFA, paiement unique) pour ${b.name}.`)}`} target="_blank" rel="noreferrer" className="rounded-xl bg-white p-3 ring-1 ring-line hover:ring-green">
              <b className="block">Paiement unique · 5 000 FCFA</b><span className="text-xs text-muted">Tous les formats de cette carte, à vie (Mobile Money, sur WhatsApp)</span>
            </a>
            <a href={`${PRO_URL}/tarifs/?utm_source=connectlyx&utm_medium=ma-carte`} className="rounded-xl bg-navy p-3 text-white hover:brightness-110">
              <b className="block">Offre Solo · 9 900 FCFA / mois</b><span className="text-xs text-white/75">Téléchargements illimités, rappels WhatsApp, assistant IA</span>
            </a>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
        {/* Carte digitale : aperçu téléphone. */}
        <section>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Carte digitale (en ligne)</p>
          <div className="mx-auto w-[260px] rounded-[2.2rem] bg-navy p-2.5 shadow-float">
            <div className="overflow-hidden rounded-[1.7rem] bg-white">
              <div className="h-20" style={{ background: `linear-gradient(135deg, ${color}, ${color}B3)` }} />
              <div className="-mt-10 flex flex-col items-center px-4 pb-4 text-center">
                <span className="rounded-full ring-4 ring-white"><Avatar name={b.name} url={b.logo_url} size="h-20 w-20 text-xl !rounded-full" /></span>
                <b className="mt-2 font-display text-base">{person || b.name}</b>
                {person && <span className="text-xs text-muted">{b.name}</span>}
                {b.slogan && <span className="mt-0.5 text-xs font-semibold" style={{ color }}>{b.slogan}</span>}
                <div className="mt-3 grid w-full grid-cols-2 gap-1.5 text-xs font-semibold">
                  <span className="rounded-lg bg-[#25D366] py-2 text-white">WhatsApp</span>
                  <span className="rounded-lg py-2 text-white" style={{ backgroundColor: color }}>Appeler</span>
                  <span className="rounded-lg border border-line py-2">Enregistrer</span>
                  <span className="rounded-lg border border-line py-2">Prendre RDV</span>
                </div>
                {phone && <p className="mt-3 w-full rounded-lg bg-soft px-3 py-2 text-left text-xs">📞 {phone}</p>}
                <div className="mt-3 flex w-full items-center gap-3 rounded-lg border border-line p-2 text-left">
                  <Qr text={link} className="h-14 w-14 shrink-0" />
                  <span className="text-[11px] text-muted">Scannez pour ouvrir la carte</span>
                </div>
                <p className="mt-3 text-[10px] text-muted">Créé avec <b className="text-ink">Client<span className="text-green">ly</span>X</b></p>
              </div>
            </div>
          </div>
        </section>

        {/* Carte de visite 85 × 55 mm : recto et verso. */}
        <section className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Carte de visite (à imprimer, 85 × 55 mm)</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative aspect-[85/55] overflow-hidden rounded-xl p-[6%] text-white shadow-card" style={{ backgroundColor: color }}>
              <span className="absolute -right-[12%] -top-[30%] h-[80%] w-[55%] rounded-full bg-black/20" aria-hidden />
              <div className="relative flex items-center gap-2">
                <span className="rounded-full ring-2 ring-white/70"><Avatar name={b.name} url={b.logo_url} size="h-9 w-9 text-xs !rounded-full" /></span>
                <b className="truncate font-display text-[15px]">{b.name}</b>
              </div>
              <p className="relative mt-[7%] line-clamp-2 font-display text-[15px] font-bold leading-tight">{b.slogan || 'Réservez en ligne, en quelques secondes.'}</p>
              {what.length > 0 && <p className="relative mt-1 line-clamp-1 text-[10px] text-white/80">{what.join(' · ')}</p>}
              <p className="absolute bottom-[7%] left-[6%] right-[6%] truncate text-[10px] font-semibold">{[person, phone, b.city].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="relative flex aspect-[85/55] items-center gap-[5%] overflow-hidden rounded-xl bg-white p-[6%] shadow-card ring-1 ring-line">
              <span className="absolute inset-x-0 top-0 h-[4%]" style={{ backgroundColor: color }} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color }}>Réservez en ligne</p>
                <p className="mt-1 font-display text-[13px] font-bold leading-tight text-ink">Scannez pour voir nos prix et prendre RDV</p>
                <p className="mt-2 truncate text-[9px] text-muted">{link.replace(/^https?:\/\//, '')}</p>
              </div>
              <div className="flex shrink-0 flex-col items-center">
                <Qr text={link} className="h-[4.6rem] w-[4.6rem] rounded-md ring-1 ring-line sm:h-20 sm:w-20" />
                <span className="mt-1 text-[8px] text-muted">by ClientlyX</span>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-blue-soft p-4">
            <b className="block">Personnalisez et imprimez vos cartes</b>
            <ul className="mt-2 space-y-1 text-sm text-ink/80">
              <li>✓ Logo, slogan, textes, contacts et ce que vous faites : tout se règle</li>
              <li>✓ Carte digitale en ligne avec WhatsApp, appel, enregistrement du contact et RDV</li>
              <li>✓ Carte de visite 85 × 55 mm prête pour l’imprimeur</li>
              <li>✓ <b>1re carte gratuite</b> avec « Créé avec ClientlyX » · les suivantes sans mention, avec une offre payante</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={customize} className="cx-btn w-full rounded-full sm:w-auto sm:px-6">Personnaliser ma carte →</a>
              {b.card_url && <a href={b.card_url} target="_blank" rel="noreferrer" className="cx-btn-ghost w-full rounded-full sm:w-auto sm:px-6">Voir ma carte digitale</a>}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
