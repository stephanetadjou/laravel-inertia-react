'use client';

import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import type { Lang } from '@/lib/i18n';

// Cartes « canal » de la page Contact : WhatsApp (QR scannable) et e-mail (copier),
// avec l'heure de Libreville en direct.

export const SUPPORT_EMAIL = 'contact@clientlyx.com';

export function ContactChannels({ lang, whatsappUrl, whatsappDisplay }: { lang: Lang; whatsappUrl: string; whatsappDisplay: string }) {
  const en = lang === 'en';
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState<string>('');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(en ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Libreville' });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [en]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SUPPORT_EMAIL}`;
    }
  };

  return (
    <div className="grid overflow-hidden rounded-3xl border border-line lg:grid-cols-[1.25fr_1fr]">
      <div className="flex flex-col gap-6 bg-gradient-to-br from-soft to-white p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
        <div className="flex max-w-sm flex-col gap-4">
          <span className="flex items-center gap-2 text-[14px] font-bold text-navy">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-green text-white"><Icon name="message" className="h-4 w-4" /></span>
            WhatsApp
            <span className="rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-semibold text-green-text">{en ? 'Recommended' : 'Recommandé'}</span>
          </span>
          <p className="font-display text-[1.35rem] font-bold leading-snug text-navy">
            {en ? 'Write to us: a real person from the team answers you.' : 'Écrivez-nous : une vraie personne de l’équipe vous répond.'}
          </p>
          <p className="text-[14.5px] leading-relaxed text-muted">
            {en ? 'The same number our customers use. The assistant takes your message, the team follows up.' : 'Le même numéro que nos clients. L’assistant prend votre message, l’équipe prend le relais.'}
          </p>
          <p className="font-display text-[18px] font-bold text-navy select-all">{whatsappDisplay}</p>
          <a href={whatsappUrl} className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-navy px-5 text-[14.5px] font-semibold text-white hover:brightness-110">
            {en ? 'Open the conversation' : 'Ouvrir la conversation'} <Icon name="arrow" className="h-4 w-4" />
          </a>
        </div>
        <figure className="flex shrink-0 flex-col items-center gap-2">
          <img src="/images/qr-whatsapp.svg" alt={en ? 'QR code to write to ClientlyX on WhatsApp' : 'QR code pour écrire à ClientlyX sur WhatsApp'} className="h-36 w-36 max-w-none shrink-0 rounded-xl bg-white p-1.5 ring-1 ring-line" />
          <figcaption className="max-w-[9rem] text-center text-[12px] text-muted">{en ? 'Scan with your phone' : 'Scannez avec votre téléphone'}</figcaption>
        </figure>
      </div>

      <div className="flex flex-col divide-y divide-line border-t border-line lg:border-l lg:border-t-0">
        <div className="flex flex-col gap-3 p-7">
          <span className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
            <span className="flex items-center gap-2"><Icon name="inbox" className="h-4 w-4" /> E-mail</span>
            <span>{en ? 'Within 1 day' : 'Sous 1 jour'}</span>
          </span>
          <p className="break-all font-display text-[18px] font-bold text-navy">{SUPPORT_EMAIL}</p>
          <div className="flex gap-2">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[13.5px] font-semibold text-navy hover:border-navy/40">{en ? 'Write' : 'Écrire'}</a>
            <button type="button" onClick={copy} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13.5px] font-semibold text-navy hover:border-navy/40">
              <Icon name={copied ? 'check' : 'layers'} className="h-4 w-4" /> {copied ? (en ? 'Copied' : 'Copié') : (en ? 'Copy' : 'Copier')}
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-2 p-7">
          <span className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
            <span className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4" /> {en ? 'Libreville time' : 'Heure de Libreville'}</span>
            <span>GMT+1</span>
          </span>
          <p className="font-display text-[2rem] font-bold tabular-nums text-navy" suppressHydrationWarning>{now || '—'}</p>
          <p className="text-[13.5px] text-muted">{en ? 'We answer the same day, in French or English.' : 'Nous répondons dans la journée, en français ou en anglais.'}</p>
        </div>
      </div>
    </div>
  );
}
