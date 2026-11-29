'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { OtpLogin } from '@/components/OtpLogin';
import { REQUEST_CATEGORIES, publishRequest } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/* Publier une demande (maquette) : besoin, quartier, budget ; code WhatsApp une seule fois ; profils qui correspondent ensuite. */

export function RequestForm() {
  const router = useRouter();
  const [account] = useAccount();
  const [kind, setKind] = useState<'demande' | 'offre'>('demande');
  const [category, setCategory] = useState('beaute');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (account === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Publier une annonce" />;

  return (
    <form
      className="mx-auto max-w-xl px-4 py-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErrors({});
        const r = await publishRequest({
          kind, category,
          title: String(f.get('title') ?? ''), body: String(f.get('body') ?? ''),
          city: String(f.get('city') ?? ''), district: String(f.get('district') ?? ''), budget: String(f.get('budget') ?? ''),
        });
        setBusy(false);
        if (!r.ok) return setErrors(r.errors);
        router.push(`/annonce/suivi/?id=${r.request.id}`);
      }}
    >
      <h1 className="font-display text-2xl font-bold">📣 Publier une annonce</h1>
      <p className="mt-1 text-sm text-muted">Sans créer d’entreprise : dites ce que vous cherchez, les pros proches qui y répondent sont trouvés aussitôt.</p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" className="cx-chip justify-center" aria-pressed={kind === 'demande'} onClick={() => setKind('demande')}>🙋 Je cherche</button>
        <button type="button" className="cx-chip justify-center" aria-pressed={kind === 'offre'} onClick={() => setKind('offre')}>🛠️ Je propose</button>
      </div>

      <p className="mb-2 mt-4 text-sm font-semibold">Catégorie</p>
      <div className="flex flex-wrap gap-2">
        {REQUEST_CATEGORIES.map((c) => (
          <button key={c.value} type="button" className="cx-chip" aria-pressed={category === c.value} onClick={() => setCategory(c.value)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <label className="mt-4 block text-sm font-semibold">
        {kind === 'demande' ? 'Votre besoin, en une phrase' : 'Ce que vous proposez, en une phrase'}
        <input name="title" className="cx-input mt-1" required minLength={8} maxLength={160} placeholder={kind === 'demande' ? 'Coiffeuse à domicile pour des tresses samedi' : 'Coach sportif à domicile, 3 séances par semaine'} />
        {errors.title && <span className="text-warn">{errors.title}</span>}
      </label>
      <label className="mt-3 block text-sm font-semibold">
        Détails (facultatif)
        <textarea name="body" className="cx-input mt-1" rows={3} maxLength={1000} placeholder="Horaires, exigences, date de début…" />
      </label>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="text-sm font-semibold">
          Ville
          <input name="city" className="cx-input mt-1" required defaultValue="Libreville" />
          {errors.city && <span className="text-warn">{errors.city}</span>}
        </label>
        <label className="text-sm font-semibold">
          Quartier
          <input name="district" className="cx-input mt-1" placeholder="Petro" />
        </label>
      </div>
      <label className="mt-3 block text-sm font-semibold">
        Budget (facultatif)
        <input name="budget" className="cx-input mt-1" maxLength={60} placeholder="≤ 5 000 F / h" />
      </label>
      {errors.form && <p className="mt-3 text-sm text-warn">{errors.form}</p>}
      <button className="cx-btn mt-5 w-full" disabled={busy}>{busy ? 'Publication…' : 'Publier et trouver les profils'}</button>
      <p className="mt-2 text-center text-xs text-muted">Gratuit · visible 7 jours · votre numéro reste masqué · confirmation sur WhatsApp</p>
    </form>
  );
}
