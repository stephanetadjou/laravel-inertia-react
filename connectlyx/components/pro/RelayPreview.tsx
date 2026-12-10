'use client';

import { useEffect, useState } from 'react';

type Bubble = { from: 'me' | 'them'; text: string; meta?: string; buttons?: string[] };

/** Écran de téléphone façon WhatsApp (illustration, pas une vraie capture). */
function Phone({ title, subtitle, bubbles, dark }: { title: string; subtitle: string; bubbles: Bubble[]; dark?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[28px] border-[6px] border-navy bg-[#ECE5DD] shadow-card">
      <div className={`flex items-center gap-2 px-3 py-2.5 text-white ${dark ? 'bg-navy' : 'bg-[#075E54]'}`}>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20 text-xs font-bold">{title.slice(0, 1)}</span>
        <div className="min-w-0">
          <b className="block truncate text-sm">{title}</b>
          <small className="block truncate text-[11px] text-white/75">{subtitle}</small>
        </div>
      </div>
      <div className="flex min-h-[300px] flex-col gap-2 p-3 text-[13px] leading-snug">
        {bubbles.map((b, i) => (
          <div key={i} className={`max-w-[88%] rounded-xl px-3 py-2 shadow-sm ${b.from === 'me' ? 'self-end bg-[#DCF8C6]' : 'self-start bg-white'}`}>
            {b.meta && <small className="mb-0.5 block text-[11px] font-semibold text-green-text">{b.meta}</small>}
            <span className="whitespace-pre-line">{b.text}</span>
            {b.buttons && (
              <div className="mt-2 grid gap-1">
                {b.buttons.map((x) => <span key={x} className="rounded-lg border border-line bg-white py-1 text-center text-[12px] font-semibold text-[#128C7E]">{x}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Aperçu de la vitrine Belyah du pro, avec les boutons qui ouvrent la discussion. */
function Vitrine() {
  return (
    <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[28px] border-[6px] border-navy bg-white shadow-card">
      <div className="bg-soft px-3 py-2 text-center text-[11px] text-muted">belyah.com/salon-kalia-beaute</div>
      <div className="h-20 bg-gradient-to-br from-[#16807A] to-[#E8C07D]" />
      <div className="flex min-h-[256px] flex-col gap-2 p-3 text-[13px]">
        <b className="font-display text-base text-navy">Salon Kalia Beauté</b>
        <small className="-mt-1.5 text-muted">Coiffure · Louis, Libreville · ★ 4,8</small>
        <div className="rounded-xl border border-line p-2"><b className="text-navy">Tresses</b><span className="float-right text-muted">15 000 F · 3 h</span></div>
        <div className="rounded-xl border border-line p-2"><b className="text-navy">Coupe femme</b><span className="float-right text-muted">8 000 F · 45 min</span></div>
        <span className="mt-auto rounded-xl bg-navy py-2 text-center font-semibold text-white">Réserver en ligne</span>
        <div className="grid grid-cols-2 gap-1.5">
          <span className="rounded-xl bg-[#25D366] py-2 text-center font-semibold text-white ring-4 ring-sun">WhatsApp</span>
          <span className="rounded-xl border border-line py-2 text-center font-semibold text-navy ring-4 ring-sun">💬 Discuter</span>
        </div>
      </div>
    </div>
  );
}

const STEPS: { n: number; who: string; caption: string; phone?: Parameters<typeof Phone>[0] }[] = [
  {
    n: 1, who: 'Sur votre vitrine Belyah', caption: 'La cliente trouve votre salon sur Belyah. Elle touche « WhatsApp » (le message part au numéro Belyah, à votre nom) ou « Discuter » (le chat de la vitrine).',
  },
  {
    n: 2, who: 'La cliente', caption: 'WhatsApp s’ouvre avec un message prêt pour votre salon. Belyah et l’assistant IA répondent avec vos prestations, vos prix et vos créneaux.',
    phone: { title: 'Belyah', subtitle: 'Compte professionnel', bubbles: [
      { from: 'me', text: 'Bonjour Salon Kalia Beauté, je vous ai trouvé sur Belyah. Vous avez de la place samedi pour des tresses ?' },
      { from: 'them', meta: 'Belyah · Salon Kalia Beauté', text: 'Bonjour Aïcha ! Tresses : 15 000 FCFA, 3 h. Samedi, voici 2 créneaux :', buttons: ['Samedi 9:00', 'Samedi 14:00'] },
      { from: 'me', text: 'Samedi 9:00' },
      { from: 'them', meta: 'Belyah · Salon Kalia Beauté', text: 'C’est réservé ✅ Samedi 9:00, tresses. Je vous rappelle la veille.' },
    ] },
  },
  {
    n: 3, who: 'Vous, le pro', caption: 'Vous êtes prévenu sur votre propre WhatsApp dès qu’une demande vous concerne : nouvelle réservation, question sans réponse, cliente qui veut vous parler.',
    phone: { title: 'Belyah', subtitle: 'Alerte pour votre salon', bubbles: [
      { from: 'them', meta: 'Belyah · Salon Kalia Beauté', text: 'Nouvelle réservation\nAïcha N. · Tresses\nSamedi 9:00\nRépondez-lui dans Belyah Pro › Discussions.' },
      { from: 'them', meta: 'Belyah · Salon Kalia Beauté', text: 'Question sans réponse\nMarie K. : « Vous faites les locks ? »' },
    ] },
  },
  {
    n: 4, who: 'Vous, dans Belyah', caption: 'Toutes les conversations de l’assistant sont dans Discussions. Vous lisez, et vous répondez vous-même quand vous voulez : l’assistant se met en pause.',
    phone: { title: 'Discussions · Marie K.', subtitle: 'Belyah Pro', dark: true, bubbles: [
      { from: 'them', text: 'Vous faites les locks ?' },
      { from: 'me', meta: 'Assistant IA', text: 'Je transmets votre question à l’équipe du salon, elle vous répond très vite.' },
      { from: 'me', meta: 'Vous (Kalia)', text: 'Oui ! Départ de locks à 25 000 FCFA. Je vous réserve jeudi ?' },
    ] },
  },
];

export default function RelayPreview() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-green font-semibold text-green-text hover:bg-[#E8F4F2]">
        👀 Voir comment ça marche
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Aperçu : le numéro WhatsApp de Belyah" className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 md:items-center" onClick={() => setOpen(false)}>
          <div className="relative w-full max-w-6xl rounded-3xl bg-white p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-soft text-lg text-navy hover:bg-line">×</button>
            <h3 className="pr-10 font-display text-2xl font-bold text-navy md:text-3xl">Comment les messages circulent</h3>
            <p className="mt-1 text-sm text-muted">De votre vitrine Belyah à votre WhatsApp : Exemple illustré avec le Salon Kalia Beauté.</p>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {STEPS.map((s) => (
                <li key={s.n} className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-green font-bold text-white">{s.n}</span>
                    <b className="text-navy">{s.who}</b>
                  </div>
                  {s.phone ? <Phone {...s.phone} /> : <Vitrine />}
                  <p className="text-sm text-muted">{s.caption}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 rounded-2xl bg-soft p-4 text-sm text-ink">Votre WhatsApp Business ne change pas : vos clientes habituelles peuvent toujours vous écrire sur votre numéro.</p>
          </div>
        </div>
      )}
    </>
  );
}
