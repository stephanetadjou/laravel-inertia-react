'use client';

import { useState } from 'react';
import { OtpLogin } from '@/components/OtpLogin';
import { type Plan, formatPrice, requestPlan } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/*
 * Formules d'une entreprise ou d'un coach : à la séance, en pack, au mois, à
 * l'année. « Choisir » envoie la demande au pro (WhatsApp + À faire dans
 * ClientlyX), qui démarre l'abonnement ; le paiement se règle avec lui.
 */

const ICON: Record<string, string> = { once: '🎟️', sessions: '🎫', month: '📅', season: '🗓️', year: '⭐' };
const UNIT: Record<string, string> = { month: '/ mois', season: '/ saison', year: '/ an' };

export function PlansSection({ slug, name, plans, sessionFrom }: { slug: string; name: string; plans: Plan[]; sessionFrom?: number | null }) {
  const [open, setOpen] = useState<Plan | null>(null);
  if (plans.length === 0) return null;
  const best = plans.find((p) => p.period === 'year');

  return (
    <section id="formules" className="mx-auto max-w-page px-4 py-8 sm:py-12">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-green-text">Formules</p>
      <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">À la séance, au mois ou à l’année</h2>
      <p className="mt-1 text-sm text-muted sm:text-base">Choisissez la formule qui vous convient : {name} vous contacte pour démarrer.</p>
      <div className="-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 pt-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {sessionFrom ? (
          <div className="flex w-[78%] shrink-0 snap-start flex-col rounded-2xl border border-line bg-white p-4 sm:w-auto">
            <span className="text-2xl">🎟️</span>
            <b className="mt-1 font-display text-lg">À la séance</b>
            <p className="text-sm text-muted">Sans engagement, réservez un créneau.</p>
            <p className="mt-auto pt-3 font-display text-xl font-bold">dès {formatPrice(sessionFrom)}</p>
            <a href="#catalogue" className="cx-btn-ghost mt-3 py-2 text-sm">Réserver une séance</a>
          </div>
        ) : null}
        {plans.map((p) => (
          <div key={p.id} className={`relative flex w-[78%] shrink-0 snap-start flex-col rounded-2xl border bg-white p-4 sm:w-auto ${p === best ? 'border-2 border-green shadow-card' : 'border-line'}`}>
            {p === best && <span className="absolute -top-2.5 right-3 rounded-full bg-green px-2.5 py-0.5 text-[11px] font-bold text-white">Le plus avantageux</span>}
            <span className="text-2xl">{ICON[p.period] ?? '🎫'}</span>
            <b className="mt-1 font-display text-lg">{p.name}</b>
            <p className="text-sm text-muted">{p.description || (p.period === 'sessions' ? `${p.sessions_count} séances, à votre rythme` : p.period_label)}</p>
            <p className="mt-auto pt-3">
              <span className="font-display text-xl font-bold">{formatPrice(p.price)}</span> <span className="text-sm text-muted">{UNIT[p.period] ?? ''}</span>
            </p>
            <button type="button" onClick={() => setOpen(p)} className="cx-btn mt-3 py-2 text-sm">Choisir cette formule</button>
          </div>
        ))}
      </div>
      {open && <PlanRequest slug={slug} name={name} plan={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function PlanRequest({ slug, name, plan, onClose }: { slug: string; name: string; plan: Plan; onClose: () => void }) {
  const [account] = useAccount();
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  const send = async () => {
    setState('busy');
    setState((await requestPlan(slug, plan.id, message)) ? 'done' : 'error');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 sm:items-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 sm:max-w-md sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{name}</p>
            <h3 className="font-display text-xl font-bold">{plan.name}</h3>
            <p className="font-semibold">{plan.label}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="text-2xl text-muted">×</button>
        </div>
        {account === null ? (
          <OtpLogin title="Votre nom et votre WhatsApp" />
        ) : state === 'done' ? (
          <div className="py-6 text-center">
            <div className="text-5xl">✅</div>
            <p className="mt-2 font-semibold">Demande envoyée</p>
            <p className="text-sm text-muted">{name} est prévenu sur WhatsApp et vous contacte pour démarrer. Le paiement se règle directement avec lui.</p>
            <button type="button" onClick={onClose} className="cx-btn mt-4 w-full">Fermer</button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-semibold">
              Votre objectif ou vos disponibilités (facultatif)
              <textarea className="cx-input mt-1" rows={3} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex. perdre 5 kg avant mars, disponible le soir après 18 h" />
            </label>
            {state === 'error' && <p className="text-sm text-warn">Envoi impossible, réessayez dans un instant.</p>}
            <button type="button" className="cx-btn w-full" disabled={state === 'busy' || account === undefined} onClick={send}>{state === 'busy' ? 'Envoi…' : 'Envoyer ma demande'}</button>
            <p className="text-xs text-muted">Aucun paiement maintenant : {name} confirme avec vous le démarrage et le règlement.</p>
          </div>
        )}
      </div>
    </div>
  );
}
