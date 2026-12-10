'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { Zuri } from '@/components/Zuri';
import { type Business, formatPrice, listBusinesses, norm } from '@/lib/api';
import { askSearch, type AskFilters, openAt } from '@/lib/askSearch';
import { TRADES } from '@/lib/seo';
import { getTips, type Tip, tipHit, tipUrl } from '@/lib/tips';
import { UNIVERSES } from '@/lib/universes';

/*
 * « Demandez à Zuri » : petite fenêtre de discussion au même endroit que le bouton.
 * Le visiteur écrit, Zuri répond en une phrase et propose les structures et coachs
 * qui correspondent (liens vers leur vitrine), plus « Voir tous les résultats ».
 */

type Msg = { from: 'me' | 'zuri'; text: string; advice?: string | null; results?: Business[]; ask?: string; tip?: Tip };

/** Le conseil dont le titre ressemble le plus à la question (au moins 2 mots en commun). */
function bestTip(tips: Tip[], q: string): Tip | undefined {
  const words = norm(q).split(' ').filter((w) => w.length > 3);
  const scored = tips.map((t) => ({ t, n: words.filter((w) => norm(`${t.title} ${t.trade_label}`).includes(w)).length })).sort((a, b) => b.n - a.n);

  return scored[0] && scored[0].n >= 2 ? scored[0].t : undefined;
}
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
  const [tips, setTips] = useState<Tip[]>([]);
  const [conseils, setConseils] = useState(false);
  const [tab, setTab] = useState(UNIVERSES[0].key);
  const loadBiz = () => (biz.current ? Promise.resolve(biz.current) : listBusinesses({ country: 'GA' }).then((x) => (biz.current = x.businesses)).catch(() => [] as Business[]));

  // Le bouton « Conseils de pros » de l'accueil ouvre Zuri sur les questions toutes prêtes.
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      if ((e as CustomEvent).detail?.mode === 'conseils') setConseils(true);
    };
    window.addEventListener('zuri:open', onOpen);

    return () => window.removeEventListener('zuri:open', onOpen);
  }, []);

  useEffect(() => {
    if (open && tips.length === 0) getTips().then((d) => setTips(d.tips));
  }, [open, tips.length]);

  /** Réponse à une question toute prête : le conseil puis les pros du métier. */
  const askTip = async (t: Tip) => {
    setMsgs((m) => [...m, { from: 'me', text: t.title }]);
    setBusy(true);
    const trade = TRADES.find((x) => x.key === t.trade);
    const { list: found } = match(await loadBiz(), { q: trade?.q ?? t.trade_label, univers: t.univers } as AskFilters);
    setBusy(false);
    setMsgs((m) => [...m, { from: 'zuri', text: found.length ? `Pour aller plus loin, ces pros en ${t.trade_label.toLowerCase()} peuvent vous conseiller ou vous recevoir :` : 'Vous voulez l’avis d’un pro ? Regardez ceux près de chez vous.', tip: t, results: found }]);
  };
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
      loadBiz(),
    ]);
    const tip = bestTip(tips, q);
    setBusy(false);
    if (!r) return setMsgs((m) => [...m, { from: 'zuri', text: 'Je n’arrive pas à chercher pour le moment. Réessayez dans un instant.' }]);
    const { list: found, relaxed } = match(list, r.filters);
    const reply = found.length === 0
      ? 'Je n’ai trouvé personne pour cette demande. Essayez avec d’autres mots, ou regardez toutes les entreprises.'
      : `${r.message.replace(' Affinez avec les filtres ou posez une autre question.', '')}${relaxed ? ' (Pas de correspondance exacte : voici les plus proches.)' : ''}`;
    setMsgs((m) => [...m, { from: 'zuri', text: reply, advice: tip ? null : r.advice, results: found, ask: q, tip }]);
  };

  if (path.startsWith('/tout')) return null; // la page de recherche a déjà sa barre Zuri
  const raised = RAISED.test(path);

  return (
    <div className={`cx-zuri fixed right-4 z-40 md:right-6 ${raised ? 'bottom-36 md:bottom-28' : 'bottom-20 md:bottom-6'}`}>
      {open && (
        <div role="dialog" aria-label="Discussion avec Zuri" className="absolute bottom-full right-0 mb-3 flex max-h-[min(70vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl bg-white shadow-float ring-1 ring-line">
          <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
            <Zuri className="h-10 w-10" />
            <div className="min-w-0 flex-1"><b className="block font-display">Zuri</b><span className="text-xs text-white/70">Votre assistante Belyah</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-soft p-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === 'me' ? 'flex justify-end' : 'flex items-end gap-2'}>
                {m.from === 'zuri' && <Zuri className="h-7 w-7 shrink-0" />}
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-line'}`}>
                  {m.tip && (
                    <div className="mb-2 rounded-xl bg-green-soft p-2.5 text-[13.5px] leading-snug text-ink">
                      <b className="block text-[12px] text-green-text">💡 Conseil {m.tip.author ? `de ${m.tip.author.name}` : 'Belyah'}</b>
                      <p className="mt-1">{m.tip.summary}</p>
                      <ol className="mt-1.5 list-decimal space-y-0.5 pl-4">{m.tip.steps.map((s) => <li key={s.title}>{s.title}</li>)}</ol>
                      <Link href={tipUrl(m.tip.slug)} onClick={() => setOpen(false)} className="mt-1.5 block font-semibold text-green-text">Lire le conseil complet →</Link>
                    </div>
                  )}
                  {m.advice && <p className="mb-2 rounded-xl bg-green-soft p-2.5 text-[13.5px] leading-snug text-ink"><b className="block text-[12px] text-green-text">💡 Le conseil de Zuri</b>{m.advice}</p>}
                  <p>{m.text}</p>
                  {m.results && m.results.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {m.results.map((b) => (
                        <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} onClick={() => { if (m.tip) tipHit(m.tip.slug, 'click'); setOpen(false); }} className="flex items-center gap-2 rounded-xl bg-soft p-2 hover:bg-blue-soft">
                          <Avatar name={b.name} url={b.logo_url} size="h-8 w-8 text-[10px]" />
                          <span className="min-w-0 flex-1"><b className="block truncate text-[13px]">{b.name}</b><span className="block truncate text-[11px] text-muted">{b.sector_label}{b.cities[0] ? ` · ${b.cities[0]}` : ''}{b.price_from ? ` · dès ${formatPrice(b.price_from)}` : ''}</span></span>
                          <span className="text-muted">›</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.ask && <Link href={`/explorer/?q=${encodeURIComponent(m.ask)}`} onClick={() => setOpen(false)} className="mt-2 block text-[12.5px] font-semibold text-green-text">Voir tous les résultats et la carte →</Link>}
                </div>
              </div>
            ))}
            {busy && <div className="flex items-end gap-2"><Zuri className="h-7 w-7" /><span className="rounded-2xl bg-white px-3 py-2 text-sm text-muted ring-1 ring-line">Zuri cherche…</span></div>}
            <div ref={end} />
          </div>
          {conseils && tips.length > 0 && (
            <div className="border-t border-line bg-white p-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
                  {UNIVERSES.map((u) => <button key={u.key} type="button" onClick={() => setTab(u.key)} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${tab === u.key ? 'text-white' : 'bg-soft text-ink'}`} style={tab === u.key ? { background: u.color } : undefined}>{u.tagline}</button>)}
                </div>
                <button type="button" onClick={() => setConseils(false)} aria-label="Masquer les questions" className="text-xs text-muted">✕</button>
              </div>
              <div className="mt-2 flex max-h-28 flex-col gap-1 overflow-y-auto">
                {tips.filter((t) => t.univers === tab).slice(0, 8).map((t) => (
                  <button key={t.slug} type="button" disabled={busy} onClick={() => askTip(t)} className="rounded-xl bg-soft px-3 py-1.5 text-left text-[13px] text-ink hover:bg-green-soft">{t.title}</button>
                ))}
              </div>
            </div>
          )}
          {!conseils && <button type="button" onClick={() => setConseils(true)} className="border-t border-line bg-white px-3 py-1.5 text-left text-[12.5px] font-semibold text-green-text">💡 Voir les questions toutes prêtes</button>}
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
