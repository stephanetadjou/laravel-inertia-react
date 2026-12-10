'use client';

import { useState } from 'react';
import { sendClaim } from '@/lib/api';

/**
 * Vitrine créée par Belyah à partir d'informations publiques : « Êtes-vous ce
 * professionnel ? ». Le pro certifie être l'établissement, laisse son numéro
 * WhatsApp ; l'équipe vérifie au numéro de la fiche avant de lui confier la vitrine.
 */
export function ClaimBanner({ slug, name, claim }: { slug: string; name: string; claim: { pending: boolean; roles: Record<string, string> } }) {
  const [step, setStep] = useState<'banner' | 'certify' | 'form' | 'sent'>(claim.pending ? 'sent' : 'banner');
  const [certify, setCertify] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'owner', message: '', site_web: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await sendClaim(slug, { certify, ...form });
    setBusy(false);
    if (r.ok) setStep('sent');
    else setErrors(r.errors ?? {});
  };

  const input = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-navy';

  return (
    <section className="rounded-2xl bg-gradient-to-r from-navy to-[#16807A] p-5 text-white shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          <b className="block font-display text-lg sm:text-xl">Êtes-vous ce professionnel ? Prenez le contrôle de cette page.</b>
          <p className="mt-1 text-sm text-white/85">
            Cette vitrine a été créée par Belyah à partir d’informations publiques. Ajoutez vos photos, vos prestations et vos prix, et activez la prise de rendez-vous en ligne avec rappels WhatsApp : <b>gratuit</b>.
          </p>
          <p className="mt-2 text-xs text-white/70">🛡 Chaque demande est vérifiée par notre équipe (appel au numéro de la fiche) avant toute prise de contrôle.</p>
        </div>
        {step === 'banner' && (
          <button type="button" onClick={() => setStep('certify')} className="shrink-0 rounded-xl bg-sun px-5 py-2.5 text-sm font-bold text-navy hover:brightness-95">
            Revendiquer ce profil
          </button>
        )}
      </div>

      {step === 'certify' && (
        <div className="mt-4 rounded-2xl bg-white p-4 text-ink">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={certify} onChange={(e) => setCertify(e.target.checked)} className="mt-1 h-4 w-4" />
            <span>
              Je certifie être <b>{name}</b> ou son représentant. Je comprends que ma demande sera vérifiée et que toute usurpation d’identité entraînera le rejet de la demande et peut faire l’objet de poursuites.
            </span>
          </label>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setStep('banner')} className="rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Annuler</button>
            <button type="button" disabled={!certify} onClick={() => setStep('form')} className="rounded-xl bg-navy px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">Continuer</button>
          </div>
        </div>
      )}

      {step === 'form' && (
        <form onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl bg-white p-4 text-ink sm:grid-cols-2">
          <label className="text-sm font-semibold">Votre nom
            <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
            {errors.name && <small className="text-red-600">{errors.name}</small>}
          </label>
          <label className="text-sm font-semibold">Votre numéro WhatsApp
            <input className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" placeholder="077 12 34 56" />
            {errors.phone && <small className="text-red-600">{errors.phone}</small>}
          </label>
          <label className="text-sm font-semibold">Vous êtes
            <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(claim.roles).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Un mot pour notre équipe (facultatif)
            <input className={input} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Ex. : meilleur moment pour vous appeler" />
          </label>
          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" value={form.site_web} onChange={(e) => setForm({ ...form, site_web: e.target.value })} aria-hidden="true" />
          {(errors.form || errors.certify) && <p className="text-sm text-red-600 sm:col-span-2">{errors.form ?? errors.certify}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setStep('banner')} className="rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">Annuler</button>
            <button type="submit" disabled={busy} className="rounded-xl bg-navy px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Envoi…' : 'Envoyer ma demande'}</button>
          </div>
        </form>
      )}

      {step === 'sent' && (
        <p className="mt-4 rounded-2xl bg-white/15 p-4 text-sm">
          ✅ Demande reçue. Notre équipe vous appelle pour vérifier, puis vous confie la vitrine : vous vous connecterez sur Belyah avec votre numéro WhatsApp pour la gérer.
        </p>
      )}
    </section>
  );
}
