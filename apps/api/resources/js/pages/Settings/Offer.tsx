import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layout/AppLayout';

/**
 * Paramètres › Mon offre : offre en cours, essai gratuit (email demandé), offres au mois ou
 * à l'année (2 mois offerts), paiement Airtel Money / Moov Money avec une référence, historique.
 */
interface Plan {
    key: string;
    label: string;
    month: number;
    year: number;
    launch?: number | null;
    tagline: string;
    users: number | null;
    highlights: string[];
}
interface Payment {
    id: number;
    reference: string;
    plan: string;
    cycle: 'month' | 'year';
    amount: number;
    method: string | null;
    paid_at?: string | null;
    period_ends_at?: string | null;
}
interface Props {
    current: { plan: string; pack: string; status: string; trial_ends_at: string | null; trial_days_left: number | null; plan_ends_at: string | null; email: string | null; email_optional?: boolean; client_code?: string | null };
    plans: Plan[];
    trialPack: string;
    trialDays: number;
    pending: Payment | null;
    payments: Payment[];
    methods: { key: string; label: string; number: string | null }[];
    accountName: string;
    canTrial: boolean;
    flash?: { success?: string; error?: string };
    [key: string]: unknown;
}

const fmt = (n: number) => n.toLocaleString('fr-FR');
const date = (d: string | null | undefined) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

function OfferPage() {
    const { current, plans, trialPack, trialDays, pending, payments, methods, accountName, canTrial, flash } = usePage<Props>().props;
    const [cycle, setCycle] = useState<'month' | 'year'>('year');
    const trial = useForm({ email: current.email ?? '', plan: 'equipe' });
    const label = (key: string) => plans.find((p) => p.key === key)?.label ?? key;
    const pay = (plan: string) => router.post('/settings/offre/paiement', { plan, cycle }, { preserveScroll: true });

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
            <Head title="Mon offre" />
            <header>
                <h1 className="text-2xl font-extrabold text-[#0F3D3E]">Mon offre</h1>
                <p className="text-sm text-gray-500">Choisissez la formule qui correspond à votre activité. Vous gardez toujours vos données.</p>
                {current.client_code && (
                    <p className="mt-1 text-sm text-gray-600">
                        Votre code client : <b className="mono rounded bg-gray-100 px-1.5">{current.client_code}</b> (à indiquer dans le motif de chaque paiement Mobile Money)
                    </p>
                )}
            </header>

            {flash?.success && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{flash.success}</p>}
            {flash?.error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">{flash.error}</p>}

            <section className="mdash-panel">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex-1">
                        <small className="text-xs font-bold tracking-wide text-gray-500 uppercase">Offre actuelle</small>
                        <p className="text-xl font-extrabold text-[#0F3D3E]">
                            {current.status === 'trial' ? `Essai ${label(current.pack)}` : label(current.plan)}
                        </p>
                        <p className="text-sm text-gray-600">
                            {current.status === 'trial' && current.trial_days_left !== null && (
                                <>
                                    Encore <b>{current.trial_days_left} jour{current.trial_days_left > 1 ? 's' : ''}</b> d’essai (jusqu’au {date(current.trial_ends_at)}). Ensuite, retour à l’offre {label('gratuit')} sans perte de données.
                                </>
                            )}
                            {current.status !== 'trial' && current.plan_ends_at && <>Payée jusqu’au {date(current.plan_ends_at)}.</>}
                            {current.status !== 'trial' && current.plan === 'gratuit' && <>Votre vitrine est en ligne gratuitement.</>}
                        </p>
                    </div>
                </div>

                {canTrial && (
                    <form
                        className="mt-4 flex flex-wrap items-end gap-3 rounded-lg bg-[#E8F4F2] p-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            trial.post('/settings/offre/essai', { preserveScroll: true });
                        }}
                    >
                        <div className="min-w-[240px] flex-1">
                            <p className="mb-2 text-sm font-semibold text-[#0F3D3E]">
                                Essayez gratuitement l’offre de votre choix pendant {trialDays} jours : vous avez toutes ses fonctionnalités. Un seul essai par compte.
                            </p>
                            <div role="radiogroup" aria-label="Offre à essayer" className="mb-3 flex flex-wrap gap-2">
                                {plans.filter((p) => p.key !== 'gratuit').map((p) => (
                                    <button key={p.key} type="button" role="radio" aria-checked={trial.data.plan === p.key} onClick={() => trial.setData('plan', p.key)}
                                        className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${trial.data.plan === p.key ? 'border-[#16807A] bg-[#16807A] text-white' : 'border-gray-300 bg-white text-gray-700'}`}>
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                            <label className="text-xs font-semibold text-gray-600" htmlFor="trial-email">
                                Votre email (reçus et rapports){current.email_optional ? ' · facultatif' : ''}
                            </label>
                            <input id="trial-email" type="email" required={!current.email_optional} value={trial.data.email} onChange={(e) => trial.setData('email', e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-gray-300 px-3 text-sm" placeholder="vous@exemple.com" />
                            {trial.errors.email && <p className="mt-1 text-xs text-rose-600">{trial.errors.email}</p>}
                        </div>
                        <button type="submit" disabled={trial.processing} className="h-10 rounded-lg bg-[#16807A] px-5 text-sm font-bold text-white hover:bg-[#0F3D3E] disabled:opacity-50">
                            Essayer l’offre {label(trial.data.plan)} gratuitement
                        </button>
                    </form>
                )}
            </section>

            {pending && (
                <section className="mdash-panel border-2 border-amber-300">
                    <h2 className="text-lg font-bold text-[#0F3D3E]">Paiement en attente</h2>
                    <p className="mt-1 text-sm">
                        Offre <b>{label(pending.plan)}</b> · {pending.cycle === 'year' ? 'à l’année' : 'au mois'} : <b>{fmt(pending.amount)} FCFA</b>
                    </p>
                    <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
                        <li>
                            Envoyez <b>{fmt(pending.amount)} F</b> par{' '}
                            {methods.map((m, i) => (
                                <span key={m.key}>
                                    {i > 0 && ' ou '}
                                    <b>{m.label}</b> au {m.number ?? <i>numéro communiqué par l’équipe</i>}
                                </span>
                            ))}{' '}
                            ({accountName}).
                        </li>
                        <li>
                            Indiquez votre code client <b className="mono rounded bg-amber-100 px-1.5">{current.client_code ?? pending.reference}</b> dans le motif du paiement (demande {pending.reference}).
                        </li>
                        <li>Votre offre s’active dès que l’équipe a reçu le paiement (en général sous quelques heures).</li>
                    </ol>
                    <button type="button" onClick={() => router.delete('/settings/offre/paiement', { preserveScroll: true })} className="mt-3 text-sm font-semibold text-gray-500 underline">
                        Annuler cette demande
                    </button>
                </section>
            )}

            <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-[#0F3D3E]">Les offres</h2>
                    <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1" role="group" aria-label="Paiement">
                        {(['month', 'year'] as const).map((c) => (
                            <button key={c} type="button" aria-pressed={cycle === c} onClick={() => setCycle(c)} className={`rounded-md px-4 py-1.5 text-sm font-semibold ${cycle === c ? 'bg-[#0F3D3E] text-white' : 'text-gray-600'}`}>
                                {c === 'month' ? 'Au mois' : 'À l’année · 2 mois offerts'}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={`grid gap-4 md:grid-cols-2 ${plans.length === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}>
                    {plans.map((p) => {
                        const isCurrent = current.status !== 'trial' && current.plan === p.key;
                        const price = cycle === 'year' ? p.year : p.month;
                        const saving = p.month * 12 - p.year;
                        return (
                            <article key={p.key} className={`flex flex-col rounded-xl border bg-white p-5 ${p.key === 'equipe' ? 'border-[#16807A] ring-2 ring-[#16807A]/30' : 'border-gray-200'}`}>
                                {p.key === 'equipe' && <span className="mb-2 self-start rounded-full bg-[#16807A] px-2.5 py-0.5 text-[11px] font-bold text-white">Le plus choisi</span>}
                                <h3 className="text-lg font-extrabold text-[#0F3D3E]">{p.label}</h3>
                                <p className="text-xs text-gray-500">{p.tagline}</p>
                                {cycle === 'month' && p.launch ? (
                                    <>
                                        <span className="mt-2 self-start rounded-full bg-[#C2185B] px-2.5 py-0.5 text-[11px] font-bold text-white">🚀 Offre de lancement</span>
                                        <p className="mt-2">
                                            <s className="mr-1.5 text-gray-400">{fmt(p.month)}</s>
                                            <b className="text-3xl text-[#0F3D3E]">{fmt(p.launch)}</b> <span className="text-sm text-gray-500">F le 1er mois</span>
                                        </p>
                                        <p className="text-xs text-gray-500">puis {fmt(p.month)} F / mois · sans engagement</p>
                                    </>
                                ) : (
                                <p className="mt-3">
                                    <b className="text-3xl text-[#0F3D3E]">{price === 0 ? '0' : fmt(price)}</b> <span className="text-sm text-gray-500">F {price === 0 ? '' : cycle === 'year' ? '/ an' : '/ mois'}</span>
                                </p>
                                )}
                                {cycle === 'year' && saving > 0 && <p className="text-xs font-semibold text-[#16807A]">soit {fmt(Math.round(p.year / 12))} F / mois · {fmt(saving)} F économisés</p>}
                                <ul className="mt-3 flex-1 space-y-1.5 text-sm text-gray-700">
                                    {p.users && <li>✓ {p.users === 1 ? '1 utilisateur' : `Jusqu’à ${p.users} utilisateurs`}</li>}
                                    {p.highlights.map((h) => (
                                        <li key={h}>✓ {h}</li>
                                    ))}
                                </ul>
                                {p.key === 'gratuit' ? (
                                    <p className="mt-4 text-center text-sm text-gray-500">{isCurrent ? 'Votre offre actuelle' : 'Toujours gratuite'}</p>
                                ) : (
                                    <button type="button" onClick={() => pay(p.key)} className={`mt-4 h-10 rounded-lg text-sm font-bold ${p.key === 'equipe' ? 'bg-[#16807A] text-white hover:bg-[#0F3D3E]' : 'border border-[#16807A] text-[#16807A] hover:bg-[#E8F4F2]'}`}>
                                        {isCurrent ? 'Renouveler' : 'Choisir cette offre'}
                                    </button>
                                )}
                            </article>
                        );
                    })}
                </div>
            </section>

            {payments.length > 0 && (
                <section className="mdash-panel">
                    <h2 className="mb-2 text-lg font-bold text-[#0F3D3E]">Mes paiements</h2>
                    <ul className="divide-y divide-gray-100 text-sm">
                        {payments.map((p) => (
                            <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                                <span>
                                    {date(p.paid_at)} · {label(p.plan)} {p.cycle === 'year' ? 'annuel' : 'mensuel'}
                                </span>
                                <span className="mono">{p.reference}</span>
                                <b>{fmt(p.amount)} F</b>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}

OfferPage.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default OfferPage;
