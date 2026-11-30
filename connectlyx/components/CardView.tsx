'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { type BusinessDetail, track, waLink } from '@/lib/api';
import { sectorTheme } from '@/lib/sectors';

/*
 * Carte digitale de l'entreprise, ouverte par son lien court (clientlyx.com/<entreprise>)
 * ou son QR code : format téléphone, coordonnées et actions directes (WhatsApp, appel,
 * enregistrer le contact, prendre RDV), puis la vitrine pour en savoir plus.
 */
export function CardView({ b }: { b: BusinessDetail }) {
  const color = b.color || sectorTheme(b.univers ?? b.sector);
  const store = b.stores.find((s) => s.whatsapp) ?? b.stores[0];
  const phone = store?.whatsapp ? `+${store.whatsapp}` : null;
  const wa = waLink(store?.whatsapp ?? null, `Bonjour ${b.name}, je viens de votre carte digitale.`);
  const vitrine = `/entreprise/?s=${encodeURIComponent(b.slug)}`;
  const rdv = b.booking ? `/reserver/?s=${encodeURIComponent(b.slug)}` : null;
  const [vcf, setVcf] = useState<string | null>(null);

  useEffect(() => {
    track('view', b.slug);
    // Carte seule : ni en-tête, ni pied de page, ni barre du bas de ConnectlyX.
    document.body.classList.add('cx-card-only');
    document.title = `${b.name} · Carte digitale`;
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${b.name}`, `ORG:${b.name}`];
    if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
    if (store?.city) lines.push(`ADR;TYPE=WORK:;;;${store.city};;;`);
    lines.push(`URL:${window.location.href}`, 'END:VCARD');
    const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/vcard' }));
    setVcf(url);
    return () => { URL.revokeObjectURL(url); document.body.classList.remove('cx-card-only'); };
  }, [b.slug]);

  const btn = 'flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold';
  const services = b.services.slice(0, 4);

  return (
    <div className="min-h-[100dvh] bg-soft px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] bg-white shadow-float">
        <div className="relative h-28" style={{ background: `linear-gradient(135deg, ${color}, ${color}B3)` }} />
        <div className="-mt-12 flex flex-col items-center px-5 pb-6 text-center">
          <span className="rounded-full ring-4 ring-white"><Avatar name={b.name} url={b.logo_url} size="h-24 w-24 text-2xl !rounded-full" /></span>
          <h1 className="mt-3 font-display text-2xl font-bold leading-tight">{b.name}</h1>
          <p className="text-sm text-muted">{[b.sector_label, store?.city].filter(Boolean).join(' · ')}</p>
          {b.slogan && <p className="mt-2 text-[15px] font-semibold" style={{ color }}>{b.slogan}</p>}

          <div className="mt-5 grid w-full grid-cols-2 gap-2">
            {wa && <a href={wa} target="_blank" rel="noreferrer" onClick={() => track('whatsapp', b.slug)} className={`${btn} bg-[#25D366] text-white`}>💬 WhatsApp</a>}
            {phone && <a href={`tel:${phone}`} className={`${btn} text-white`} style={{ backgroundColor: color }}>📞 Appeler</a>}
            {vcf && <a href={vcf} download={`${b.slug}.vcf`} className={`${btn} border border-line text-ink`}>👤 Enregistrer</a>}
            {rdv ? (
              <Link href={rdv} onClick={() => track('booking', b.slug)} className={`${btn} border border-line text-ink`}>📅 Prendre RDV</Link>
            ) : (
              <Link href={vitrine} className={`${btn} border border-line text-ink`}>🛍️ Nos services</Link>
            )}
          </div>

          <ul className="mt-5 w-full space-y-2 rounded-2xl bg-soft p-4 text-left text-sm">
            {phone && <li className="flex items-center gap-2">📞 <span className="font-semibold">{phone}</span></li>}
            {store?.city && <li className="flex items-center gap-2">📍 {store.name !== b.name ? `${store.name}, ` : ''}{store.city}</li>}
            {store?.hours?.some((h) => h.open) && (
              <li className="flex items-start gap-2">🕘 <span>{store.hours.filter((h) => h.open).map((h) => `${h.label.slice(0, 3)} ${h.open}-${h.close}`).slice(0, 3).join(' · ')}{store.hours.filter((h) => h.open).length > 3 ? '…' : ''}</span></li>
            )}
          </ul>

          {(b.description || services.length > 0) && (
            <div className="mt-4 w-full text-left">
              {b.description && <p className="line-clamp-3 text-sm text-ink/80">{b.description}</p>}
              {services.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {services.map((s) => <span key={s.id} className="rounded-full bg-soft px-3 py-1 text-xs font-semibold">{s.name}</span>)}
                </div>
              )}
            </div>
          )}

          <Link href={vitrine} className="mt-5 flex h-12 w-full items-center justify-center rounded-full font-semibold text-white" style={{ backgroundColor: color }}>
            Voir la vitrine et les prix →
          </Link>
          <p className="mt-5 text-[11px] text-muted">Créé avec <b className="text-ink">Client<span className="text-green">ly</span>X</b></p>
        </div>
      </div>
    </div>
  );
}
