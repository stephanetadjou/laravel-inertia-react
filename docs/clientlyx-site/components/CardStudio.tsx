'use client';

import { useEffect } from 'react';
import { CARD_TEMPLATES, cardFaces, type CardTemplate, type ExportData } from '@/lib/qrExport';
import { Icon } from './Icon';

/*
 * Studio de la carte de visite : fenêtre plein écran pour tout régler (modèle,
 * une face ou recto verso, couleur, informations). L'aperçu est le fichier réel
 * qui partira chez l'imprimeur (même dessin que l'export PDF / PNG).
 */

export type CardFields = { nom: string; poste: string; entreprise: string; whatsapp: string; email: string };

/** Affiche un SVG du moteur d'export à la largeur de son conteneur. */
export function SvgCard({ svg, className = '' }: { svg: string; className?: string }) {
  return <div className={`overflow-hidden rounded-lg shadow-card ring-1 ring-line [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

type Props = {
  open: boolean;
  onClose: () => void;
  data: ExportData;
  fields: CardFields;
  setFields: (f: CardFields) => void;
  colors: { name: string; value: string }[];
  setColor: (c: string) => void;
  setTemplate: (t: CardTemplate) => void;
  setFaces: (f: 'one' | 'two') => void;
  onExport: () => void;
  busy: boolean;
  /** Offre Gratuit : le bouton ouvre l'offre payante au lieu de télécharger. */
  locked?: boolean;
  t: (fr: string, en: string) => string;
};

export function CardStudio({ open, onClose, data, fields, setFields, colors, setColor, setTemplate, setFaces, onExport, busy, locked = false, t }: Props) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;

  const faces = cardFaces(data);
  const input = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-[15px] text-ink placeholder:text-muted/60 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/20';
  const field = (k: keyof CardFields, label: string, type = 'text') => (
    <label className="flex flex-col gap-1 text-[13px] font-semibold text-navy">{label}
      <input id={`studio-${k}`} className={input} type={type} value={fields[k]} maxLength={k === 'email' ? 80 : 60} onChange={(e) => setFields({ ...fields, [k]: e.target.value })} />
    </label>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label={t('Personnaliser la carte de visite', 'Customize the business card')} className="fixed inset-0 z-50 flex items-end justify-center bg-navy/60 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div className="flex max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-white shadow-float sm:max-h-[92vh] sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="font-display text-xl font-bold text-navy">{t('Personnaliser la carte de visite', 'Customize the business card')}</p>
          <button type="button" onClick={onClose} aria-label={t('Fermer', 'Close')} className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft"><Icon name="close" className="h-5 w-5" /></button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_380px]">
          {/* Aperçu réel */}
          <div className="flex flex-col gap-4 bg-soft p-5 sm:p-8">
            <div className="flex justify-center">
              <div className="flex rounded-full bg-white p-0.5 text-[13px] font-semibold ring-1 ring-line">
                {([['one', t('1 face', '1 side')], ['two', t('Recto verso', 'Two sides')]] as const).map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setFaces(k)} aria-pressed={(data.faces ?? 'two') === k} className={`rounded-full px-4 py-1.5 ${(data.faces ?? 'two') === k ? 'bg-navy text-white' : 'text-navy/70'}`}>{l}</button>
                ))}
              </div>
            </div>
            {faces.map((f, i) => (
              <div key={f.file} className="mx-auto w-full max-w-md">
                {faces.length > 1 && <p className="mb-1 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">{i === 0 ? t('Recto', 'Front') : t('Verso', 'Back')}</p>}
                <SvgCard svg={f.svg} />
              </div>
            ))}
            <p className="text-center text-[12.5px] text-muted">{t('Aperçu réel · 85 × 55 mm · le QR code ouvre votre carte digitale', 'Actual preview · 85 × 55 mm · the QR code opens your digital card')}</p>
          </div>

          {/* Réglages */}
          <div className="flex flex-col gap-6 p-5 sm:p-6">
            <section>
              <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-navy">{t('Modèle', 'Template')}</p>
              <div className="grid grid-cols-2 gap-2">
                {CARD_TEMPLATES.map((m) => (
                  <button key={m.key} type="button" onClick={() => setTemplate(m.key)} aria-pressed={(data.template ?? 'classique') === m.key}
                    className={`rounded-xl p-1.5 text-left ring-2 transition ${(data.template ?? 'classique') === m.key ? 'ring-green' : 'ring-transparent hover:ring-line'}`}>
                    <SvgCard svg={cardFaces({ ...data, template: m.key, faces: 'two' })[0].svg} />
                    <span className="mt-1 block text-[12.5px] font-semibold text-navy">{t(m.fr, m.en)}</span>
                  </button>
                ))}
              </div>
            </section>
            <section>
              <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.08em] text-navy">{t('Couleur', 'Colour')}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {colors.map((c) => (
                  <button key={c.value} type="button" onClick={() => setColor(c.value)} aria-label={c.name} aria-pressed={data.color === c.value}
                    className={`h-9 w-9 rounded-full ring-offset-2 ${data.color === c.value ? 'ring-2 ring-navy' : 'ring-1 ring-line'}`} style={{ background: c.value }} />
                ))}
                <label className="flex h-9 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-navy ring-1 ring-line" title={t('Autre couleur', 'Other colour')}>
                  <input id="studio-color" type="color" value={data.color} onChange={(e) => setColor(e.target.value)} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" />
                  {t('Autre', 'Other')}
                </label>
              </div>
            </section>
            <section className="grid gap-3">
              <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-navy">{t('Informations', 'Details')}</p>
              {field('entreprise', t('Entreprise', 'Business'))}
              {field('nom', t('Nom et prénom', 'Full name'))}
              {field('poste', t('Poste', 'Job title'))}
              {field('whatsapp', t('Téléphone', 'Phone'), 'tel')}
              {field('email', 'E-mail', 'email')}
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="h-12 rounded-full px-6 font-semibold text-navy ring-1 ring-line hover:bg-soft">{t('Terminé', 'Done')}</button>
          <button type="button" onClick={onExport} disabled={busy} className="h-12 rounded-full bg-green px-6 font-semibold text-white hover:bg-green-text disabled:opacity-60">{busy ? t('Préparation…', 'Preparing…') : locked ? `🔒 ${t('Télécharger les fichiers', 'Download the files')}` : t('Télécharger tous les formats (ZIP)', 'Download all formats (ZIP)')}</button>
        </div>
      </div>
    </div>
  );
}
