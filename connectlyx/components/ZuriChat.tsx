'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { Zuri } from '@/components/Zuri';
import { type Business, formatPrice, listBusinesses, norm } from '@/lib/api';
import { askSearch, type AskFilters, openAt } from '@/lib/askSearch';

/*
 * « Demandez à Zuri » : petite fenêtre de discussion au même endroit que le bouton.
 * Le visiteur écrit, Zuri répond en une phrase et propose les structures et coachs
 * qui correspondent (liens vers leur vitrine), plus « Voir tous les résultats ».
 */

type Msg = { from: 'me' | 'zuri'; text: string; advice?: string | null; results?: Business[]; ask?: string };
const RAISED = /^\/(entreprise|reserver)/;

/** Pros correspondant aux filtres ; on assouplit (moment, prix, ville, mots) si rien ne correspond. */
function match(biz: Business[], f: AskFilters): { list: Business[]; relaxed: boolean } {
  const words = norm(f.q).split(' ').filter((w) => w.length > 2);
  const levels = [
    { when: true, price: true, city: true, words: true },
    { when: false, price: true, city: true, words: true },
    { when: false, price: false, city: true, words: true },
    { when: false, price: false, city: false, words: true },
    { when: false, price: false, city: false, words: false },
  ];
  for (const [i, lv] of levels.entries()) {
    const list = biz.filter((b) => (!f.univers || b.univers === f.univers)
      && (f.type !== 'coach' || b.profile === 'independant' || i > 0)
      && (!lv.city || !f.ville || b.cities.some((c) => norm(c) === norm(f.ville ?? '')))
      && (!lv.price || !f.prix || (b.price_from ?? Infinity) <= f.prix)
      && (!lv.when || !f.quand || openAt((b as { hours?: Record<string, { open: string; close: string } | null> }).hours, f.quand))
      && (!lv.words || words.length === 0 || words.some((w) => norm(`${b.name} ${b.description} ${b.sector_label} ${(b as { keywords?: string }).keywords ?? ''}`).includes(w))));
    if (list.length) return { list: list.slice(0, 4), relaxed: i > 0 };
  }
  return { list: [], relaxed: true };
}

export function ZuriChat() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'zuri', text: 'Mbolo ! Je suis Zuri. Dites-moi ce que vous cherchez (un soin, un coach, un massage, une séance photo…) ou demandez-moi un conseil.' }]);
  const biz = useRef<Business[] | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, open]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (q.length < 2 || busy) return;
    setText('');
    setMsgs((m) => [...m, { from: 'me', text: q }]);
    setBusy(true);
    const [r, list] = await Promise.all([
      askSearch(q),
      biz.current ? Promise.resolve(biz.current) : listBusinesses({ country: 'GA' }).then((x) => (biz.current = x.businesses)).catch(() => []),
    ]);
    setBusy(false);
    if (!r) return setMsgs((m) => [...m, { from: 'zuri', text: 'Je n’arrive pas à chercher pour le moment. Réessayez dans un instant.' }]);
    const { list: found, relaxed } = match(list, r.filters);
    const reply = found.length === 0
      ? 'Je n’ai trouvé personne pour cette demande. Essayez avec d’autres mots, ou regardez toutes les entreprises.'
      : `${r.message.replace(' Affinez avec les filtres ou posez une autre question.', '')}${relaxed ? ' (Pas de correspondance exacte : voici les plus proches.)' : ''}`;
    setMsgs((m) => [...m, { from: 'zuri', text: reply, advice: r.advice, results: found, ask: q }]);
  };

  if (path.startsWith('/tout')) return null; // la page de recherche a déjà sa barre Zuri
  const raised = RAISED.test(path);

  return (
    <div className={`cx-zuri fixed right-4 z-40 md:right-6 ${raised ? 'bottom-36 md:bottom-28' : 'bottom-20 md:bottom-6'}`}>
      {open && (
        <div role="dialog" aria-label="Discussion avec Zuri" className="absolute bottom-full right-0 mb-3 flex max-h-[min(70vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl bg-white shadow-float ring-1 ring-line">
          <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
            <Zuri className="h-10 w-10" />
            <div className="min-w-0 flex-1"><b className="block font-display">Zuri</b><span className="text-xs text-white/70">Votre assistante ConnectlyX</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-soft p-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === 'me' ? 'flex justify-end' : 'flex items-end gap-2'}>
                {m.from === 'zuri' && <Zuri className="h-7 w-7 shrink-0" />}
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-line'}`}>
                  {m.advice && <p className="mb-2 rounded-xl bg-green-soft p-2.5 text-[13.5px] leading-snug text-ink"><b className="block text-[12px] text-green-text">💡 Le conseil de Zuri</b>{m.advice}</p>}
                  <p>{m.text}</p>
                  {m.results && m.results.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {m.results.map((b) => (
                        <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl bg-soft p-2 hover:bg-blue-soft">
                          <Avatar name={b.name} url={b.logo_url} size="h-8 w-8 text-[10px]" />
                          <span className="min-w-0 flex-1"><b className="block truncate text-[13px]">{b.name}</b><span className="block truncate text-[11px] text-muted">{b.sector_label}{b.cities[0] ? ` · ${b.cities[0]}` : ''}{b.price_from ? ` · dès ${formatPrice(b.price_from)}` : ''}</span></span>
                          <span className="text-muted">›</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.ask && <Link href={`/tout/?ask=${encodeURIComponent(m.ask)}`} onClick={() => setOpen(false)} className="mt-2 block text-[12.5px] font-semibold text-green-text">Voir tous les résultats et la carte →</Link>}
                </div>
              </div>
            ))}
            {busy && <div className="flex items-end gap-2"><Zuri className="h-7 w-7" /><span className="rounded-2xl bg-white px-3 py-2 text-sm text-muted ring-1 ring-line">Zuri cherche…</span></div>}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-2">
            <input id="zuri-input" value={text} onChange={(e) => setText(e.target.value)} autoFocus placeholder="Ex. : tresses samedi à Louis" className="min-w-0 flex-1 rounded-xl bg-soft px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green/30" />
            <button type="submit" disabled={busy || text.trim().length < 2} className="rounded-xl bg-green px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Envoyer</button>
          </form>
        </div>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Demandez à Zuri : que cherchez-vous ?" className="flex flex-col items-center">
        <span className="rounded-full border-[3px] border-green bg-white p-0.5 shadow-float"><Zuri className="h-14 w-14" /></span>
        <span className="-mt-2 rounded-full border-2 border-white bg-green px-2 py-0.5 text-[10px] font-bold text-white">{open ? 'Fermer' : 'Demandez à Zuri'}</span>
      </button>
    </div>
  );
}
