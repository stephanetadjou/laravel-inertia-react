'use client';

/*
 * Formulaire de la page Contact du site pro : envoie la demande à l'API des demandes de démo
 * (POST /api/public/v1/leads). Sans API configurée, ouvre WhatsApp avec le message prérempli.
 */
import { useState } from 'react';
import { API_URL } from '@/lib/api';
import { WHATSAPP_NUMBER } from '@/lib/pro';

const field = 'w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none focus:border-green focus:ring-2 focus:ring-green/20';

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!API_URL) {
      const text = `Bonjour, je suis ${data.nom} (${data.entreprise}, ${data.ville || 'ville ?'}). ${data.message || 'Je souhaite une démo de Belyah.'}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
      setState('done');
      return;
    }
    setState('sending');
    const r = await fetch(`${API_URL}/api/public/v1/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, consentement: data.consentement ? 1 : 0 }),
    }).catch(() => null);
    setState(r?.ok ? 'done' : 'error');
  }

  if (state === 'done') {
    return (
      <div className="rounded-2xl border border-green/30 bg-[#E8F4F2] p-8 text-center">
        <p className="text-4xl" aria-hidden>✅</p>
        <h2 className="mt-3 font-display text-2xl font-bold text-navy">Merci, c’est bien reçu !</h2>
        <p className="mt-2 text-muted">Nous vous répondons sur WhatsApp, en général dans la journée.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,61,62,.35)] sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-navy">Votre nom<input name="nom" required maxLength={120} className={`${field} mt-1.5`} autoComplete="name" /></label>
        <label className="block text-sm font-semibold text-navy">Votre salon, institut ou studio<input name="entreprise" required maxLength={160} className={`${field} mt-1.5`} autoComplete="organization" /></label>
        <label className="block text-sm font-semibold text-navy">Numéro WhatsApp<input name="whatsapp" required maxLength={32} inputMode="tel" placeholder="+241 …" className={`${field} mt-1.5`} autoComplete="tel" /></label>
        <label className="block text-sm font-semibold text-navy">Ville<input name="ville" maxLength={80} placeholder="Libreville" className={`${field} mt-1.5`} /></label>
      </div>
      <label className="block text-sm font-semibold text-navy">Votre message<textarea name="message" rows={4} maxLength={2000} placeholder="Ex. : je voudrais une démo de l’agenda et de l’assistant WhatsApp." className={`${field} mt-1.5`} /></label>
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" name="consentement" value="1" required className="mt-1 h-4 w-4 accent-[#16807A]" />
        J’accepte que Belyah me recontacte sur WhatsApp au sujet de ma demande.
      </label>
      {state === 'error' && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">L’envoi n’a pas abouti. Réessayez ou écrivez-nous sur WhatsApp.</p>}
      <button type="submit" disabled={state === 'sending'} className="inline-flex h-[52px] w-full items-center justify-center rounded-full bg-green px-7 font-semibold text-white hover:brightness-95 disabled:opacity-60 sm:w-auto">
        {state === 'sending' ? 'Envoi…' : 'Envoyer ma demande'}
      </button>
    </form>
  );
}
