import { Link, usePage } from '@inertiajs/react';

/** Bandeau d'essai : jours restants et lien vers Mon offre (orange à 3 jours ou moins). */
export default function TrialBanner() {
    const { url, props } = usePage();
    const left = (props as { auth?: { organization?: { trial_days_left?: number | null } | null } }).auth?.organization?.trial_days_left;
    if (left === null || left === undefined || url.startsWith('/settings/offre')) return null;
    const urgent = left <= 3;

    return (
        <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-2 text-sm ${urgent ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200' : 'bg-[#E8F4F2] text-[#0F3D3E]'}`}>
            <span>
                {left === 0 ? 'Dernier jour d’essai' : `Essai gratuit : encore ${left} jour${left > 1 ? 's' : ''}`} · tous les outils sont débloqués.
            </span>
            <Link href="/settings/offre" className="font-bold underline">
                Choisir mon offre
            </Link>
        </div>
    );
}
