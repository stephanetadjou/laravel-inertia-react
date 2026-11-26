'use client';

import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { LogoMark } from './ui';
import { WHATSAPP_NUMBER } from '@/lib/site';
import type { Lang } from '@/lib/i18n';

// Page Contact : le visiteur compose son message, voit l'aperçu WhatsApp en direct,
// puis ouvre WhatsApp avec le texte prérempli (rien ne part sans lui).
// « je viens du site » / « coming from the website » : l'app classe ce premier
// message en source « Site web » (Acquisition::mentionsSite).

const MIN = 10;
const MAX = 1500;

const T = {
  fr: {
    want: 'Je souhaite…',
    intents: ['Découvrir ClientlyX', 'Remplir mon agenda', 'Obtenir de l’aide'],
    name: 'Votre nom',
    namePh: 'Ex. Awa Ndong',
    biz: 'Votre activité',
    bizPh: 'Ex. Salon Kalia',
    need: 'Votre besoin',
    needPh: 'Votre métier, ce que vos clients demandent sur WhatsApp, ce que vous voulez améliorer…',
    hint: 'pour ouvrir WhatsApp',
    rule: `Entre ${MIN} et ${MAX.toLocaleString('fr-FR')} caractères.`,
    send: 'Ouvrir mon message dans WhatsApp',
    preview: 'Aperçu en direct',
    yourWa: 'Votre WhatsApp',
    pro: 'Compte professionnel',
    about: 'Le CRM WhatsApp des PME africaines.',
    today: 'Aujourd’hui',
    note: 'WhatsApp s’ouvre avec ce texte dans le champ de saisie. Vous gardez la main : rien ne part sans votre envoi.',
    hello: 'Bonjour ClientlyX, je viens du site.',
    me: (n: string, b: string) => `Je m’appelle ${n}, de ${b}.`,
    goal: (i: string) => `Je souhaite : ${i.charAt(0).toLowerCase()}${i.slice(1)}.`,
    phName: 'votre nom',
    phBiz: 'votre activité',
    phMsg: 'votre message…',
  },
  en: {
    want: 'I would like to…',
    intents: ['Discover ClientlyX', 'Fill my calendar', 'Get help'],
    name: 'Your name',
    namePh: 'E.g. Awa Ndong',
    biz: 'Your business',
    bizPh: 'E.g. Kalia Salon',
    need: 'What you need',
    needPh: 'Your trade, what your customers ask on WhatsApp, what you want to improve…',
    hint: 'to open WhatsApp',
    rule: `Between ${MIN} and ${MAX.toLocaleString('en-GB')} characters.`,
    send: 'Open my message in WhatsApp',
    preview: 'Live preview',
    yourWa: 'Your WhatsApp',
    pro: 'Business account',
    about: 'The WhatsApp CRM for African SMEs.',
    today: 'Today',
    note: 'WhatsApp opens with this text in the input box. You stay in control: nothing is sent until you send it.',
    hello: 'Hello ClientlyX, I’m coming from the website.',
    me: (n: string, b: string) => `My name is ${n}, from ${b}.`,
    goal: (i: string) => `I would like to: ${i.charAt(0).toLowerCase()}${i.slice(1)}.`,
    phName: 'your name',
    phBiz: 'your business',
    phMsg: 'your message…',
  },
};

const field = 'h-12 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted/60 focus:border-navy/40 focus:ring-4 focus:ring-navy/5';

export function ContactWhatsApp({ lang, intro }: { lang: Lang; intro?: React.ReactNode }) {
  const t = T[lang];
  const [intent, setIntent] = useState(0);
  const [name, setName] = useState('');
  const [biz, setBiz] = useState('');
  const [need, setNeed] = useState('');

  const text = useMemo(() => {
    const lines = [t.hello, t.me(name.trim() || t.phName, biz.trim() || t.phBiz), t.goal(t.intents[intent])];
    if (need.trim()) lines.push('', need.trim());
    return lines.join('\n');
  }, [t, name, biz, need, intent]);

  const ok = need.trim().length >= MIN && need.length <= MAX && name.trim() !== '' && biz.trim() !== '';
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  const open = () => ok && window.open(url, '_blank', 'noopener');

  return (
    <div className="grid lg:grid-cols-2">
      {/* Formulaire */}
      <form
        className="flex flex-col gap-6 py-12 pr-0 lg:py-16 lg:pr-12"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          open();
        }}
      >
        {intro}
        <fieldset className="mt-4 flex flex-col gap-3">
          <legend className="mb-3 text-[14px] font-semibold text-navy">{t.want}</legend>
          <div className="flex flex-wrap gap-2">
            {t.intents.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={intent === i}
                onClick={() => setIntent(i)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] font-medium transition ${intent === i ? 'border-navy bg-navy text-white' : 'border-line bg-white text-navy/75 hover:border-navy/40'}`}
              >
                {intent === i && <Icon name="check" className="h-4 w-4" />} {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-[14px] font-semibold text-navy">
            {t.name}
            <span className="relative">
              <Icon name="users" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" placeholder={t.namePh} className={field} />
            </span>
          </label>
          <label className="flex flex-col gap-2 text-[14px] font-semibold text-navy">
            {t.biz}
            <span className="relative">
              <Icon name="store" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={biz} onChange={(e) => setBiz(e.target.value)} required maxLength={80} autoComplete="organization" placeholder={t.bizPh} className={field} />
            </span>
          </label>
        </div>

        <label className="flex flex-col gap-2 text-[14px] font-semibold text-navy">
          {t.need}
          <span className="flex flex-col overflow-hidden rounded-xl border border-line bg-white focus-within:border-navy/40 focus-within:ring-4 focus-within:ring-navy/5">
            <textarea
              value={need}
              onChange={(e) => setNeed(e.target.value.slice(0, MAX))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  open();
                }
              }}
              rows={6}
              required
              minLength={MIN}
              maxLength={MAX}
              placeholder={t.needPh}
              className="w-full resize-y px-4 py-3 text-[15px] font-normal text-ink outline-none placeholder:text-muted/60"
            />
            <span className="flex items-center justify-between border-t border-line px-3 py-2 text-[12px] font-normal text-muted">
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-line bg-soft px-1.5 py-0.5 font-sans">Ctrl</kbd>
                <kbd className="rounded border border-line bg-soft px-1.5 py-0.5 font-sans">{lang === 'en' ? 'Enter' : 'Entrée'}</kbd>
                {t.hint}
              </span>
              <span className={need.length > 0 && need.trim().length < MIN ? 'text-[#B8460A]' : ''}>{need.length}/{MAX.toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR')}</span>
            </span>
          </span>
          <span className="text-[13px] font-normal text-muted">{t.rule}</span>
        </label>

        <button
          type="submit"
          disabled={!ok}
          className="inline-flex h-[52px] w-fit items-center gap-2 rounded-xl bg-green px-6 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="message" className="h-5 w-5" /> {t.send} <Icon name="arrow" className="h-4 w-4" />
        </button>
      </form>

      {/* Aperçu téléphone */}
      <div className="flex flex-col items-center justify-center gap-4 border-line bg-soft px-5 py-12 lg:border-l lg:py-16">
        <div className="flex w-full max-w-[300px] items-center justify-between text-[12px] font-semibold uppercase tracking-[0.12em] text-navy">
          <span className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-green" /> {t.preview}</span>
          <span className="normal-case tracking-normal text-muted">{t.yourWa}</span>
        </div>

        <div className="w-full max-w-[300px] rounded-[2.4rem] border border-line bg-white p-2.5 shadow-float">
          <div className="flex h-[520px] flex-col overflow-hidden rounded-[2rem] border border-line bg-[#F4EFE9]">
            <div className="flex items-center justify-between bg-white px-5 pt-3 text-[11px] font-semibold text-navy">
              <span>9:41</span>
              <span className="h-5 w-20 rounded-full bg-navy" />
              <span className="flex gap-1"><span className="h-2 w-3 rounded-sm bg-navy/70" /><span className="h-2 w-4 rounded-sm bg-navy/70" /></span>
            </div>
            <div className="flex items-center gap-2.5 border-b border-line bg-white px-3 py-2.5">
              <Icon name="chevron" className="h-4 w-4 rotate-90 text-navy" />
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy"><LogoMark className="h-5 w-5" light /></span>
              <span className="flex flex-col leading-tight">
                <span className="text-[13px] font-bold text-navy">ClientlyX <span className="text-green">✓</span></span>
                <span className="text-[10.5px] text-muted">{t.pro}</span>
              </span>
              <span className="ml-auto flex gap-3 text-navy/70"><Icon name="phone" className="h-4 w-4" /></span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-end gap-3 px-4 pb-3">
              <div className="flex w-full flex-col items-center gap-1 rounded-2xl bg-white px-4 py-4 text-center shadow-sm">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-navy"><LogoMark className="h-6 w-6" light /></span>
                <span className="mt-1 text-[14px] font-bold text-navy">ClientlyX</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t.pro}</span>
                <span className="text-[11.5px] text-muted">{t.about}</span>
              </div>
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">{t.today}</span>
            </div>

            <div className="flex items-end gap-2 border-t border-line bg-white px-3 py-2.5">
              <span className="pb-1.5 text-[18px] leading-none text-muted">+</span>
              <div className="max-h-[170px] flex-1 overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-line px-3 py-2 text-[12px] leading-snug text-ink" aria-live="polite">
                <Preview text={text} t={t} hasNeed={need.trim() !== ''} />
              </div>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${ok ? 'bg-green' : 'bg-navy'} text-white`}><Icon name="send" className="h-4 w-4" /></span>
            </div>
          </div>
        </div>

        <p className="max-w-[300px] text-center text-[12.5px] leading-relaxed text-muted">{t.note}</p>
      </div>
    </div>
  );
}

/** Texte de l'aperçu : les valeurs pas encore saisies apparaissent comme des étiquettes grisées. */
function Preview({ text, t, hasNeed }: { text: string; t: (typeof T)['fr']; hasNeed: boolean }) {
  const holes = [t.phName, t.phBiz];
  const parts = text.split(new RegExp(`(${holes.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`));
  return (
    <>
      {parts.map((p, i) => (holes.includes(p) ? <Tag key={i}>{p}</Tag> : <span key={i}>{p}</span>))}
      {!hasNeed && (<>{'\n'}<Tag>{t.phMsg}</Tag></>)}
    </>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-soft px-1 italic text-muted ring-1 ring-line">{children}</span>;
}
