'use client';

import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { tr, type Lang } from '@/lib/i18n';
import { APP_URL, WHATSAPP_NUMBER } from '@/lib/site';

/** Pack fichiers de la carte, payé une fois (proposition de prix, à confirmer). */
const ONE_TIME_PRICE = '2 500';
import { cardFaces, type CardTemplate, type ExportData } from '@/lib/qrExport';
import { CardStudio, SvgCard } from './CardStudio';

/** Marketplace ConnectlyX (racine du domaine) : la carte se crée dans l'espace compte de la vitrine. */
const CONNECTLYX_URL = process.env.NEXT_PUBLIC_CONNECTLYX_URL ?? '/';
import { Icon } from './Icon';

// Créateur de carte digitale en direct, côté navigateur uniquement : rien n'est
// envoyé tant que le visiteur ne clique pas sur « Créer ma carte gratuite »
// (les champs partent alors en paramètres de l'inscription, la photo reste locale).

const COLORS = [
  { name: 'Orange', value: '#E8590C' },
  { name: 'Prune', value: '#2B1A3D' },
  { name: 'Bleu', value: '#1D4ED8' },
  { name: 'Vert', value: '#15803D' },
  { name: 'Bordeaux', value: '#9F1239' },
  { name: 'Noir', value: '#1C1917' },
];

type Fields = { nom: string; poste: string; entreprise: string; whatsapp: string; email: string };

// Réseaux sociaux (facultatifs) : @pseudo ou lien ; repris à l'inscription.
// Couleurs officielles des réseaux (fond, icône blanche).
const BRAND: Record<string, string> = {
  facebook: '#1877F2',
  instagram: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)',
  tiktok: '#000000',
  linkedin: '#0A66C2',
  youtube: '#FF0000',
  x: '#000000',
  whatsapp: '#25D366',
};

const SOCIALS: { key: string; label: string; path: string }[] = [
  { key: 'facebook', label: 'Facebook', path: 'M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6Z' },
  { key: 'instagram', label: 'Instagram', path: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z' },
  { key: 'tiktok', label: 'TikTok', path: 'M16 3c.4 2.3 1.8 3.8 4 4v3.2c-1.5 0-2.9-.5-4-1.3V15a6 6 0 1 1-6-6v3.3A2.7 2.7 0 1 0 12.7 15V3H16Z' },
  { key: 'linkedin', label: 'LinkedIn', path: 'M4 9h4v12H4V9Zm2-6a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 6 3Zm5 6h3.8v1.7c.6-1 1.9-2 3.9-2 4 0 4.3 2.6 4.3 6V21h-4v-5.6c0-1.4 0-3.1-1.9-3.1-2 0-2.2 1.5-2.2 3V21H11V9Z' },
  { key: 'youtube', label: 'YouTube', path: 'M22 8.2c-.2-1.7-1-2.8-2.8-3C16.6 5 12 5 12 5s-4.6 0-7.2.2c-1.8.2-2.6 1.3-2.8 3C1.8 9.6 1.8 12 1.8 12s0 2.4.2 3.8c.2 1.7 1 2.8 2.8 3 2.6.2 7.2.2 7.2.2s4.6 0 7.2-.2c1.8-.2 2.6-1.3 2.8-3 .2-1.4.2-3.8.2-3.8s0-2.4-.2-3.8ZM10 15.3V8.7l5.5 3.3-5.5 3.3Z' },
  { key: 'x', label: 'X', path: 'M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z' },
];

function SocialGlyph({ path, className = 'h-4 w-4' }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

const EMPTY: Fields = { nom: '', poste: '', entreprise: '', whatsapp: '', email: '' };
const SAMPLE: Fields = { nom: 'Aïcha Moussavou', poste: 'Gérante', entreprise: 'Institut Éclat', whatsapp: '+241 77 12 34 56', email: 'contact@institut-eclat.ga' };

/** Lien qu'aura la carte : app.clientlyx.com/c/<prénom-nom> (un suffixe s'ajoute si le nom est déjà pris). */
function futureLink(name: string): string {
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ma-carte';
  return `${APP_URL}/c/${slug}`;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'CX';
}

// QR d'exemple : trois repères et des modules tirés du texte (non scannable).
function SampleQr({ seed, color, className = 'h-24 w-24' }: { seed: string; color: string; className?: string }) {
  const size = 25;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (const c of seed || 'clientlyx') h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const out: [number, number][] = [];
    const finder = (x: number, y: number) => (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (finder(x, y)) continue;
        h = Math.imul(h ^ (x * 31 + y), 2654435761) >>> 0;
        if (h % 100 < 48) out.push([x, y]);
      }
    }
    return out;
  }, [seed]);

  const Finder = ({ x, y }: { x: number; y: number }) => (
    <g>
      <rect x={x} y={y} width={7} height={7} fill={color} />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill={color} />
    </g>
  );

  return (
    <svg viewBox={`-1 -1 ${size + 2} ${size + 2}`} className={`${className} shrink-0 rounded-lg bg-white`} role="img" aria-label="QR code d’exemple">
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />)}
      <Finder x={0} y={0} />
      <Finder x={size - 7} y={0} />
      <Finder x={0} y={size - 7} />
    </svg>
  );
}

export function CardCreator({ lang = 'fr' }: { lang?: Lang }) {
  const t = (fr: string, en: string) => tr(lang, fr, en);
  const [f, setF] = useState<Fields>(EMPTY);
  const [color, setColor] = useState(COLORS[0].value);
  const [photo, setPhoto] = useState<string | null>(null);
  const [socials, setSocials] = useState<Record<string, string>>({});
  // Lien réel de la carte quand on arrive depuis ConnectlyX (?lien=…) ; sinon, le lien qu'elle aura.
  const [live, setLive] = useState('');
  const [slug, setSlug] = useState('');
  // Beauté, sport, santé, image : carte et vitrine sur ConnectlyX. Autres activités : l'équipe ClientlyX accompagne.
  const [kind, setKind] = useState<'soin' | 'autre'>('soin');
  const filledSocials = SOCIALS.filter((s) => (socials[s.key] ?? '').trim() !== '');

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  // Arrivée depuis ConnectlyX (« Personnaliser ma carte ») : champs préremplis par l'adresse,
  // ex. ?entreprise=Paul%20Gousto&nom=Paul&tel=%2B24177…&couleur=%230E5560
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const pick = (...keys: string[]) => keys.map((k) => q.get(k)?.trim() ?? '').find(Boolean) ?? '';
    const next: Fields = { ...EMPTY, nom: pick('nom').slice(0, 60), poste: pick('poste').slice(0, 60), entreprise: pick('entreprise').slice(0, 60), whatsapp: pick('tel', 'whatsapp').slice(0, 20), email: pick('email').slice(0, 80) };
    if (Object.values(next).some(Boolean)) setF(next);
    const sl = pick('s');
    if (/^[a-z0-9-]{2,80}$/.test(sl)) setSlug(sl);
    const l = pick('lien');
    if (/^https?:\/\//.test(l)) setLive(l);
    const c = pick('couleur');
    if (COLORS.some((x) => x.value.toLowerCase() === c.toLowerCase())) setColor(COLORS.find((x) => x.value.toLowerCase() === c.toLowerCase())!.value);
  }, []);

  const v = (k: keyof Fields) => f[k] || SAMPLE[k];
  const set = (k: keyof Fields) => (e: ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setPhoto(URL.createObjectURL(file));
  };

  const assistUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour, je souhaite ma carte digitale et le suivi de mes clients avec ClientlyX. Entreprise : ${f.entreprise || '…'} · Activité : … · Nom : ${f.nom || '…'}`)}`;
  const signupUrl = useMemo(() => {
    const p = new URLSearchParams();
    (Object.keys(f) as (keyof Fields)[]).forEach((k) => { if (f[k].trim()) p.set(k, f[k].trim()); });
    p.set('couleur', color);
    filledSocials.forEach((s) => p.set(s.key, socials[s.key].trim().slice(0, 120)));
    // La carte se crée dans l'espace compte ConnectlyX (vitrine + carte digitale), pas dans le logiciel :
    // entreprise déjà connue (?s=…) → son onglet « Ma carte », sinon création de la vitrine préremplie.
    if (slug) return `${CONNECTLYX_URL}gerer/?s=${encodeURIComponent(slug)}&onglet=carte`;
    p.set('offre', 'carte');
    return `${CONNECTLYX_URL}ajouter/?${p.toString()}`;
  }, [f, color, socials, slug]);

  const input = 'h-12 w-full rounded-xl border border-line bg-white px-4 text-[16px] text-ink placeholder:text-muted/60 focus:border-green focus:outline-none focus:ring-2 focus:ring-green/20';

  return (
    <>
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <form className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8" onSubmit={(e) => { e.preventDefault(); window.location.href = kind === 'soin' ? signupUrl : assistUrl; }}>
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-bold text-navy">{t('Composez votre carte', 'Design your card')}</p>
          <p className="text-[15px] text-muted">{t('L’aperçu se met à jour pendant que vous tapez. Rien n’est enregistré avant l’inscription.', 'The preview updates as you type. Nothing is saved before you sign up.')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-navy">{t('Nom et prénom', 'Full name')}
            <input className={input} value={f.nom} onChange={set('nom')} placeholder={SAMPLE.nom} autoComplete="name" maxLength={60} />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-navy">{t('Poste', 'Job title')}
            <input className={input} value={f.poste} onChange={set('poste')} placeholder={SAMPLE.poste} autoComplete="organization-title" maxLength={60} />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-navy">{t('Entreprise', 'Business')}
            <input className={input} value={f.entreprise} onChange={set('entreprise')} placeholder={SAMPLE.entreprise} autoComplete="organization" maxLength={60} />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-navy">{t('Téléphone WhatsApp', 'WhatsApp number')}
            <input className={input} value={f.whatsapp} onChange={set('whatsapp')} placeholder={SAMPLE.whatsapp} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] font-semibold text-navy sm:col-span-2">E-mail
            <input className={input} value={f.email} onChange={set('email')} placeholder={SAMPLE.email} type="email" autoComplete="email" maxLength={80} />
          </label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-[14px] font-semibold text-navy">{t('Photo ou logo', 'Photo or logo')}</span>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-soft px-4 py-3 text-[15px] text-muted hover:border-green/50">
            <Icon name="upload" className="h-5 w-5 text-green-text" />
            {photo ? t('Changer l’image', 'Change the image') : t('Choisir une image (aperçu sur votre appareil uniquement)', 'Choose an image (preview on your device only)')}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
          </label>
        </div>
        <details className="group rounded-xl border border-line px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
            {t('Réseaux sociaux (facultatif)', 'Social networks (optional)')}{filledSocials.length > 0 && ` · ${filledSocials.length}`}
            <Icon name="chevron" className="h-5 w-5 text-muted transition group-open:rotate-180" />
          </summary>
          <p className="pt-2 text-[13px] text-muted">{t('Tapez votre @pseudo ou collez le lien de la page.', 'Type your @handle or paste the page link.')}</p>
          <div className="grid gap-3 pt-3 sm:grid-cols-2">
            {SOCIALS.map((s) => (
              <label key={s.key} className="flex items-center gap-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ background: BRAND[s.key] ?? color }}><SocialGlyph path={s.path} /></span>
                <input className={input} value={socials[s.key] ?? ''} onChange={(e) => setSocials({ ...socials, [s.key]: e.target.value })} placeholder={`${s.label} : @${t('pseudo', 'handle')}`} aria-label={s.label} maxLength={120} />
              </label>
            ))}
          </div>
        </details>
        <fieldset className="flex flex-col gap-2">
          <legend className="pb-2 text-[14px] font-semibold text-navy">{t('Couleur de la carte', 'Card colour')}</legend>
          <div className="flex flex-wrap gap-3">
            {COLORS.map((c) => (
              <button key={c.value} type="button" onClick={() => setColor(c.value)} aria-label={c.name} aria-pressed={color === c.value}
                className={`h-10 w-10 rounded-full ring-offset-2 transition ${color === c.value ? 'ring-2 ring-navy' : 'ring-1 ring-line hover:scale-105'}`} style={{ background: c.value }} />
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="pb-2 text-[14px] font-semibold text-navy">{t('Votre activité', 'Your activity')}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([
              ['soin', t('Beauté, sport, santé, image', 'Beauty, sport, health, image'), t('Coiffure, coach, massage, photo…', 'Hair, coach, massage, photo…')],
              ['autre', t('Autre activité', 'Other activity'), t('Auto-école, garage, commerce, services…', 'Driving school, garage, shop, services…')],
            ] as const).map(([k, l, d]) => (
              <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
                className={`rounded-xl p-3 text-left ring-2 transition ${kind === k ? 'bg-green-soft ring-green' : 'ring-line hover:ring-green/40'}`}>
                <b className="block text-[14.5px] text-navy">{l}</b><span className="text-[12.5px] text-muted">{d}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="mt-2 inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-green px-7 text-base font-semibold text-white transition hover:bg-green-text">
          {kind === 'soin' ? t('Créer ma carte gratuite', 'Create my free card') : t('Être accompagné sur WhatsApp', 'Get help on WhatsApp')} <Icon name="arrow" className="h-5 w-5" />
        </button>
        <p className="text-[13px] text-muted">{kind === 'soin'
          ? t('Gratuit, sans carte bancaire. Votre carte et sa vitrine se créent dans votre espace ConnectlyX, avec le fichier de tous vos formats.', 'Free, no bank card. Your card and its showcase are created in your ConnectlyX space, with the file of all your formats.')
          : t('Notre équipe crée votre carte avec vous et vous montre comment suivre vos clients dans ClientlyX.', 'Our team creates your card with you and shows you how to follow your customers in ClientlyX.')}</p>
      </form>

      {/* Aperçu façon téléphone ; data-no-brand : la marque y est écrite à la main. */}
      <div className="mx-auto w-full max-w-[340px] lg:sticky lg:top-28" data-no-brand aria-live="polite">
        <div className="rounded-[2.6rem] bg-navy-deep p-3 shadow-float">
          <div className="overflow-hidden rounded-[2rem] bg-white">
            <div className="relative h-28" style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>
              <div className="absolute left-1/2 top-2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/20" />
            </div>
            <div className="-mt-12 flex flex-col items-center gap-1 px-5 pb-5 text-center">
              <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full border-4 border-white bg-soft font-display text-2xl font-bold text-white shadow-card" style={photo ? undefined : { background: color }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials(v('nom'))}
              </div>
              <p className="mt-2 break-words font-display text-[20px] font-bold leading-tight text-navy">{v('nom')}</p>
              <p className="text-[14px] text-muted">{v('poste')}</p>
              <p className="text-[14px] font-semibold" style={{ color }}>{v('entreprise')}</p>
              <div className="mt-4 grid w-full grid-cols-2 gap-2">
                <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-[14px] font-semibold text-white"><Icon name="message" className="h-4 w-4" /> WhatsApp</span>
                <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold text-white" style={{ background: color }}><Icon name="phone" className="h-4 w-4" /> {t('Appeler', 'Call')}</span>
                <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line text-[13px] font-semibold text-navy"><Icon name="users" className="h-4 w-4" /> {t('Enregistrer', 'Save')}</span>
                <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line text-[13px] font-semibold text-navy"><Icon name="calendar" className="h-4 w-4" /> {t('Prendre RDV', 'Book')}</span>
              </div>
              {filledSocials.length > 0 && (
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {filledSocials.map((s) => (
                    <span key={s.key} title={s.label} className="grid h-9 w-9 place-items-center rounded-full text-white" style={{ background: BRAND[s.key] ?? color }}><SocialGlyph path={s.path} /></span>
                  ))}
                </div>
              )}
              <div className="mt-4 w-full space-y-1.5 rounded-xl bg-soft p-3 text-left text-[13px] text-ink">
                <p className="flex items-center gap-2 break-all"><Icon name="phone" className="h-4 w-4 shrink-0 text-muted" /> {v('whatsapp')}</p>
                <p className="flex items-center gap-2 break-all"><Icon name="send" className="h-4 w-4 shrink-0 text-muted" /> {v('email')}</p>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-line p-2 pr-3 text-left">
                <SampleQr seed={v('nom') + v('entreprise')} color="#1C1917" />
                <p className="text-[12.5px] leading-snug text-muted">{t('Scannez pour ouvrir la carte', 'Scan to open the card')}<br /><span className="text-[11px]">({t('QR d’exemple', 'sample QR')})</span></p>
              </div>
              <p className="mt-4 text-[11.5px] text-muted">{t('Créé avec', 'Made with')} <b className="cx-brand">Cliently<span className="cx-x">X</span></b></p>
            </div>
          </div>
        </div>

        {/* Lien de la carte, à ouvrir dans le navigateur. */}
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-white p-2 pl-4 shadow-card">
          <Icon name="mobile" className="h-4 w-4 shrink-0 text-green-text" />
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-navy">{(live || futureLink(v('nom'))).replace(/^https?:\/\//, '')}</span>
          {live ? (
            <a href={live} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-navy px-4 py-2 text-[13px] font-semibold text-white hover:brightness-110">{t('Ouvrir', 'Open')}</a>
          ) : (
            <span className="shrink-0 rounded-full bg-soft px-3 py-2 text-[12px] text-muted">{t('actif après création', 'live once created')}</span>
          )}
        </div>
      </div>
    </div>
    <QrSupports color={color} name={v('entreprise')} seed={v('nom') + v('entreprise')} t={t} person={{ nom: v('nom'), poste: v('poste'), whatsapp: v('whatsapp'), email: v('email'), photo }} link={live || futureLink(v('nom'))} lang={lang} typed={f} setTyped={setF} setColor={setColor} />
    </>
  );
}

/*
 * Le même QR code imprimé partout où l'on vous croise : comptoir, vitrine,
 * voiture, sac, badge. Aperçus aux couleurs de la carte, formats d'imprimeur.
 */
type Person = { nom: string; poste: string; whatsapp: string; email: string; photo: string | null };

function QrSupports({ color, name, seed, t, person, link, lang, typed, setTyped, setColor }: { color: string; name: string; seed: string; t: (fr: string, en: string) => string; person: Person; link: string; lang: Lang; typed: Fields; setTyped: (f: Fields) => void; setColor: (c: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [template, setTemplate] = useState<CardTemplate>('classique');
  const [faces, setFaces] = useState<'one' | 'two'>('two');
  const [studio, setStudio] = useState(false);
  // Offre Gratuit : le lien de la carte et le rendu ; le téléchargement des fichiers est payant (Solo).
  const [paywall, setPaywall] = useState(false);
  const unlock = () => setPaywall(true);
  const oneTimeUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour, je souhaite acheter le pack fichiers de ma carte (${ONE_TIME_PRICE} FCFA, paiement unique) pour ${typed.entreprise || typed.nom || 'mon entreprise'}.`)}`;
  const soloUrl = `${CONNECTLYX_URL}ajouter/?offre=solo&entreprise=${encodeURIComponent(typed.entreprise)}&nom=${encodeURIComponent(typed.nom)}&tel=${encodeURIComponent(typed.whatsapp)}&utm_source=site_carte&utm_medium=telechargement`;
  // Données réelles du fichier : seulement ce qui a été tapé (jamais les exemples de la page).
  const data: ExportData = { name: typed.entreprise || typed.nom || name, person: typed.nom, job: typed.poste, phone: typed.whatsapp, email: typed.email, color, link, photo: person.photo, lang: lang === 'en' ? 'en' : 'fr', template, faces };
  const [error, setError] = useState(false);
  const exportAll = async () => {
    setBusy(true);
    setError(false);
    try {
      const { exportZip } = await import('@/lib/qrExport');
      await exportZip(data);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };
  const qr = (cls: string) => <SampleQr seed={seed} color="#1C1917" className={cls} />;
  const items: { title: string; size: string; where: string; render: React.ReactNode }[] = [
    { title: t('Carte de visite', 'Business card'), size: '85 × 55 mm', where: t('Rendez-vous, salons, poignées de main', 'Meetings, fairs, handshakes'),
      render: (
        <div className="flex w-full flex-col items-center gap-2">
          <SvgCard svg={cardFaces({ ...data, name: data.name || name })[0].svg} className="w-56" />
          <button type="button" onClick={() => setStudio(true)} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-1.5 text-[12.5px] font-semibold text-white hover:brightness-110">
            <Icon name="sparkles" className="h-3.5 w-3.5" /> {t('Personnaliser la carte', 'Customize the card')}
          </button>
        </div>
      ) },
    { title: t('Chevalet de comptoir', 'Counter stand'), size: 'A6 · 105 × 148 mm', where: t('Accueil, caisse, bureau', 'Reception, till, desk'),
      render: <div className="relative flex h-36 w-28 flex-col items-center justify-between rounded-t-lg p-2.5 text-center text-white shadow-card" style={{ background: color }}><p className="text-[9px] font-bold uppercase tracking-wider">{t('Prenez RDV', 'Book now')}</p>{qr('h-16 w-16 ring-4 ring-white')}<p className="truncate text-[10px] font-semibold">{name}</p><span aria-hidden className="absolute -bottom-2 left-1/2 h-2 w-32 -translate-x-1/2 rounded bg-navy/30" /></div> },
    { title: t('Autocollant vitrine', 'Window sticker'), size: 'Ø 10 cm', where: t('Porte, vitrine, miroir du salon', 'Door, shop window, salon mirror'),
      render: <div className="grid h-32 w-32 place-items-center rounded-full p-3 text-center text-white shadow-card ring-4 ring-white" style={{ background: color }}><div className="flex flex-col items-center gap-1"><p className="text-[9px] font-bold uppercase">{t('Scannez-moi', 'Scan me')}</p>{qr('h-14 w-14')}</div></div> },
    { title: t('Autocollant voiture', 'Car sticker'), size: '30 × 10 cm', where: t('Lunette arrière, portière', 'Rear window, door'),
      render: <div className="flex h-16 w-52 items-center gap-2 rounded-lg bg-navy p-2 text-white shadow-card"><div className="min-w-0 flex-1"><p className="truncate font-display text-[12px] font-bold">{name}</p><p className="text-[9px] text-white/70">{t('Réservez en un scan', 'Book in one scan')}</p></div>{qr('h-12 w-12')}</div> },
    { title: t('Étiquette sac et badge', 'Bag tag and badge'), size: '5 × 5 cm', where: t('Sac, tenue, porte-clés', 'Bag, uniform, key ring'),
      render: <div className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 shadow-card" style={{ background: color }}>{qr('h-16 w-16')}<p className="max-w-[6rem] truncate text-[9px] font-bold text-white">{name}</p></div> },
    { title: t('Affiche et flyer', 'Poster and flyer'), size: 'A5 · A4', where: t('Quartier, partenaires, événements', 'Neighbourhood, partners, events'),
      render: <div className="flex h-36 w-[6.5rem] flex-col justify-between rounded-md bg-white p-2.5 shadow-card ring-1 ring-line"><span className="h-1.5 w-full rounded" style={{ background: color }} /><p className="font-display text-[11px] font-bold leading-tight text-navy">{t('Votre prochain RDV en 1 scan', 'Your next booking in 1 scan')}</p>{qr('h-14 w-14 self-center')}<p className="truncate text-[8px] text-muted">{name}</p></div> },
  ];
  return (
    <section className="mt-16">
      <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-green-text">{t('Un QR code, partout', 'One QR code, everywhere')}</p>
      <h2 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">{t('Où afficher votre carte ?', 'Where to show your card?')}</h2>
      <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="max-w-2xl text-[15px] text-muted">{t('Le même QR code ouvre votre carte digitale : vos clients vous écrivent, vous appellent ou prennent rendez-vous. Imprimez-le sur le support qui vous ressemble.', 'The same QR code opens your digital card: customers message, call or book. Print it on the support that suits you.')}</p>
        <div className="shrink-0">
          <button type="button" onClick={unlock} disabled={busy} className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            <Icon name="upload" className="h-5 w-5 rotate-180" /> {t('Télécharger tous les formats', 'Download all formats')} <span aria-hidden>🔒</span>
          </button>
          <p className="mt-1 text-[12.5px] text-muted">{t('ZIP PDF + PNG · paiement unique ou offre Solo', 'ZIP PDF + PNG · one-time payment or Solo')}</p>
          {error && <p className="mt-1 text-[12.5px] text-warn">{t('L’export a échoué. Réessayez, ou essayez un autre navigateur.', 'Export failed. Try again, or use another browser.')}</p>}
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <div key={i.title} className="flex flex-col rounded-3xl border border-line bg-white p-5">
            <div className="grid h-44 place-items-center rounded-2xl bg-soft">{i.render}</div>
            <p className="mt-4 font-display text-[17px] font-bold text-navy">{i.title}</p>
            <p className="text-[13px] font-semibold" style={{ color }}>{i.size}</p>
            <p className="mt-1 text-[14px] text-muted">{i.where}</p>
          </div>
        ))}
      </div>
      <CardStudio open={studio} onClose={() => setStudio(false)} data={{ ...data, name: data.name || name }} fields={typed} setFields={setTyped} colors={COLORS} setColor={setColor}
        setTemplate={setTemplate} setFaces={setFaces} onExport={unlock} busy={busy} locked t={t} />
      {paywall && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] grid place-items-center bg-navy/60 p-4" onClick={() => setPaywall(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-float" onClick={(e) => e.stopPropagation()}>
            <p className="text-4xl" aria-hidden>🔒</p>
            <p className="mt-3 font-display text-xl font-bold text-navy">{t('Téléchargez vos fichiers', 'Download your files')}</p>
            <p className="mt-2 text-[15px] text-muted">{t('Avec l’offre Gratuit, vous gardez votre carte digitale et son lien à partager. Les fichiers prêts pour l’imprimeur (carte de visite, chevalet, autocollants, affiche, en PDF et PNG) se débloquent une fois, ou avec l’offre Solo.', 'With the Free plan you keep your digital card and its link. Print-ready files (business card, stand, stickers, poster, PDF and PNG) unlock once, or with the Solo plan.')}</p>
            <div className="mt-5 grid gap-3 text-left">
              <a href={oneTimeUrl} target="_blank" rel="noreferrer" className="block rounded-2xl p-4 ring-1 ring-line hover:ring-green">
                <span className="flex items-baseline justify-between gap-2"><b className="font-display text-[17px] text-navy">{t('Paiement unique', 'One-time payment')}</b><b className="font-display text-xl text-navy">{ONE_TIME_PRICE} <span className="text-[12px] font-medium text-muted">FCFA</span></b></span>
                <span className="mt-1 block text-[13.5px] text-muted">{t('Tous les formats de cette carte, à vie. Paiement par Mobile Money : nous vous répondons sur WhatsApp.', 'All formats of this card, for life. Mobile Money payment: we reply on WhatsApp.')}</span>
              </a>
              <a href={soloUrl} className="block rounded-2xl bg-navy p-4 text-white hover:brightness-110">
                <span className="flex items-baseline justify-between gap-2"><b className="font-display text-[17px]">{t('Offre Solo', 'Solo plan')}</b><b className="font-display text-xl">9 900 <span className="text-[12px] font-medium text-white/70">{t('FCFA / mois', 'FCFA / month')}</span></b></span>
                <span className="mt-1 block text-[13.5px] text-white/75">{t('Téléchargements illimités, rappels WhatsApp, assistant IA, 10 cartes. Cameroun : 7 500 FCFA / mois.', 'Unlimited downloads, WhatsApp reminders, AI assistant, 10 cards. Cameroon: 7 500 FCFA / month.')}</span>
              </a>
            </div>
            <button type="button" onClick={() => setPaywall(false)} className="mt-2 h-11 w-full rounded-full font-semibold text-navy hover:bg-soft">{t('Continuer avec le lien gratuit', 'Keep the free link')}</button>
          </div>
        </div>
      )}
    </section>
  );
}
