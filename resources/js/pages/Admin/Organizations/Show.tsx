import { Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

import AppLayout from '../../../layout/AppLayout';
import { Empty, formatDay, Page, Panel, StatStrip } from '../../../components/page/Page';
import { AdminOrganization, fieldClasses, Option, PlatformLogRow, StatusPill } from '../shared';

/*
 * Back-office plateforme › Fiche entreprise : chiffres, utilisateurs,
 * essai, offre, activation, suspension et journal des actions ClientlyX.
 */

interface PageProps {
    organization: AdminOrganization & {
        slug: string;
        suspended_at: string | null;
        suspension_reason: string | null;
        whatsapp_api_enabled: boolean;
        brands_count: number;
        stores_count: number;
        purchases_count: number;
        appointments_count: number;
        belyah_owner: { phone: string; name: string; businesses: number; limit: number; custom: boolean } | null;
    };
    users: { id: number; name: string; email: string; role: string | null; created_at: string | null }[];
    stores: ManagedStore[];
    platform_whatsapp_ready: boolean;
    payments: { id: number; reference: string; plan: string; cycle: string; amount: number; method: string | null; status: string; at: string | null; ends: string | null }[];
    credits: { balance: number | null; cost: number; custom_cost: number | null; movements: { id: number; amount: number; balance_after: number; reason: string; user: string | null; at: string | null }[] };
    logs: PlatformLogRow[];
    options: { plans: Option[]; brands: Option[] };
    errors: Record<string, string>;
    [key: string]: unknown;
}

interface ManagedStore {
    id: number;
    name: string;
    whatsapp_managed: boolean;
    business_account_id: string | null;
    phone_number_id: string | null;
    verified_name: string | null;
    display_phone_number: string | null;
    checked_at: string | null;
}

const fcfa = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} FCFA`;

/* Crédits de messages : recharge manuelle, coût d'un message marketing, historique. */
/** Abonnement : paiements Mobile Money à valider (référence BY-…) et déjà payés. */
function PaymentsPanel({ payments }: { payments: PageProps['payments'] }) {
    return (
        <article className="mdash-panel c12">
            <div className="mdash-ph">
                <h2>Paiements de l’abonnement</h2>
            </div>
            {payments.length === 0 ? (
                <p className="py-4 text-sm text-gray-500">Aucune demande de paiement.</p>
            ) : (
                <ul className="divide-y divide-gray-100 text-sm">
                    {payments.map((p) => (
                        <li key={p.id} className="flex flex-wrap items-center gap-3 py-2.5">
                            <b className="mono">{p.reference}</b>
                            <span>
                                {p.plan} · {p.cycle} · {fcfa(p.amount)}
                                {p.method ? ` · ${p.method}` : ''}
                            </span>
                            <span className="text-gray-500">{p.at}</span>
                            {p.status === 'pending' ? (
                                <button
                                    type="button"
                                    className="mdash-btn brand sm ml-auto"
                                    onClick={() => confirm(`Confirmer la réception de ${fcfa(p.amount)} (réf. ${p.reference}) ?`) && router.post(`/admin/payments/${p.id}/validate`, {}, { preserveScroll: true })}
                                >
                                    Paiement reçu
                                </button>
                            ) : (
                                <span className="mdash-pill info ml-auto">Payé · jusqu’au {p.ends}</span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </article>
    );
}

function CreditsPanel({ organizationId, credits }: { organizationId: number; credits: PageProps['credits'] }) {
    const form = useForm({ amount: '', reason: '', cost: String(credits.cost) });
    const save: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(`/admin/organizations/${organizationId}/credits`, { preserveScroll: true, onSuccess: () => form.reset('amount', 'reason') });
    };

    return (
        <Panel title="Crédits de messages" sub="Seuls les messages marketing consomment ; session et utilitaires sont gratuits" className="c12">
            <div className="grid gap-5 p-5 text-sm lg:grid-cols-2">
                <form onSubmit={save} className="space-y-3">
                    <p>
                        Solde : <b>{credits.balance === null ? 'sans limite (entreprise historique)' : fcfa(credits.balance)}</b>
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                        <input value={form.data.amount} onChange={(e) => form.setData('amount', e.target.value)} className={fieldClasses()} placeholder="Recharge en FCFA (ex. 50000, ou -5000)" aria-label="Montant de la recharge" inputMode="numeric" />
                        <input value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)} className={fieldClasses()} placeholder="Motif (ex. paiement Mobile Money du 09/11)" aria-label="Motif" />
                    </div>
                    <label className="flex items-center gap-2">
                        Coût d’un message marketing
                        <input value={form.data.cost} onChange={(e) => form.setData('cost', e.target.value)} className={`${fieldClasses()} w-28`} inputMode="numeric" aria-label="Coût d’un message marketing" />
                        FCFA
                    </label>
                    {Object.values(form.errors).map((err) => (
                        <p key={err} className="text-error-500">{err}</p>
                    ))}
                    <button type="submit" className="mdash-btn brand" disabled={form.processing}>
                        Enregistrer
                    </button>
                </form>
                <div className="mdash-tbl mpage-table">
                    {credits.movements.length === 0 ? (
                        <Empty title="Aucun mouvement" />
                    ) : (
                        <table>
                            <tbody>
                                {credits.movements.map((m) => (
                                    <tr key={m.id}>
                                        <td>{formatDay(m.at, true)}</td>
                                        <td>
                                            {m.reason}
                                            {m.user && <div className="mpage-muted">{m.user}</div>}
                                        </td>
                                        <td className={`num ${m.amount < 0 ? 'text-error-600' : 'text-success-600'}`}>{m.amount > 0 ? '+' : ''}{fcfa(m.amount)}</td>
                                        <td className="num mpage-muted">{fcfa(m.balance_after)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </Panel>
    );
}

/* WhatsApp géré par ClientlyX : le client a partagé son compte WhatsApp avec le portefeuille ClientlyX. */
function ManagedWhatsAppRow({ organizationId, store }: { organizationId: number; store: ManagedStore }) {
    const form = useForm({
        managed: true,
        business_account_id: store.business_account_id ?? '',
        phone_number_id: store.phone_number_id ?? '',
    });
    const url = `/admin/organizations/${organizationId}/stores/${store.id}/whatsapp`;

    const save: FormEventHandler = (e) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, managed: true }));
        form.put(url, { preserveScroll: true });
    };

    return (
        <form onSubmit={save} className="space-y-2 border-b border-gray-100 p-5 last:border-0 dark:border-gray-800">
            <div className="flex items-center justify-between gap-2">
                <b>{store.name}</b>
                {store.whatsapp_managed ? <span className="mdash-pill ok">Géré par ClientlyX</span> : <span className="mdash-pill">Géré par l’entreprise</span>}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
                <input
                    value={form.data.business_account_id}
                    onChange={(e) => form.setData('business_account_id', e.target.value)}
                    className={fieldClasses()}
                    placeholder="WABA ID"
                    aria-label={`WABA ID de ${store.name}`}
                    inputMode="numeric"
                />
                <input
                    value={form.data.phone_number_id}
                    onChange={(e) => form.setData('phone_number_id', e.target.value)}
                    className={fieldClasses()}
                    placeholder="Phone Number ID"
                    aria-label={`Phone Number ID de ${store.name}`}
                    inputMode="numeric"
                />
            </div>
            {(form.errors.business_account_id || form.errors.phone_number_id) && (
                <p className="text-error-500">{form.errors.business_account_id ?? form.errors.phone_number_id}</p>
            )}
            {store.checked_at && (
                <p className="mpage-muted">
                    Dernier test : {store.verified_name ?? '—'} ({store.display_phone_number ?? '?'}), {formatDay(store.checked_at, true)}
                </p>
            )}
            <div className="flex gap-2">
                <button type="submit" className="mdash-btn brand" disabled={form.processing}>
                    {store.whatsapp_managed ? 'Mettre à jour' : 'Gérer par ClientlyX'}
                </button>
                {store.whatsapp_managed && (
                    <button type="button" className="mdash-btn ghost" onClick={() => router.put(url, { managed: false }, { preserveScroll: true })}>
                        Rendre la main à l’entreprise
                    </button>
                )}
            </div>
        </form>
    );
}

function OrganizationShow() {
    const { organization: o, users, stores, platform_whatsapp_ready, credits, payments, logs, options, errors } = usePage<PageProps>().props;
    const base = `/admin/organizations/${o.id}`;
    const [days, setDays] = useState(14);
    const suspendForm = useForm({ reason: '' });

    const suspend: FormEventHandler = (e) => {
        e.preventDefault();
        suspendForm.post(`${base}/suspend`, { preserveScroll: true, onSuccess: () => suspendForm.reset() });
    };

    return (
        <Page
            title={o.name}
            subtitle={
                <>
                    {o.offer} · {o.sector_label} · inscrite le {formatDay(o.created_at)}{o.signup_source ? ` via ${o.signup_source}` : ''} · <StatusPill organization={o} />
                </>
            }
            actions={
                <Link href="/admin/organizations" className="mdash-btn ghost">
                    ← Entreprises
                </Link>
            }
        >
            <StatStrip
                items={[
                    { label: 'Utilisateurs', value: o.users_count },
                    { label: 'Clients', value: o.customers_count },
                    { label: 'Marques / points de vente', value: `${o.brands_count} / ${o.stores_count}` },
                    { label: 'Ventes', value: o.purchases_count },
                    { label: 'Rendez-vous', value: o.appointments_count },
                    { label: 'Dernière activité', value: o.last_activity ? formatDay(o.last_activity, true) : 'Jamais' },
                ]}
            />

            <div className="mdash-grid">
                <Panel title="Offre et essai" className="c7">
                    <div className="space-y-5 p-5 text-sm">
                        <label className="block">
                            <span className="mb-1 block font-medium">Marque</span>
                            <select
                                className={fieldClasses()}
                                value={o.brand}
                                onChange={(e) => router.put(`${base}/brand`, { brand: e.target.value }, { preserveScroll: true })}
                            >
                                {options.brands.map((b) => (
                                    <option key={b.value} value={b.value}>
                                        {b.label}
                                    </option>
                                ))}
                            </select>
                            <span className="mt-1 block text-xs text-gray-500">Belyah Pro : pros du bien-être venus de belyah.com. ClientlyX : toutes les autres PME.</span>
                        </label>
                        {o.belyah_owner && (
                            <label className="block">
                                <span className="mb-1 block font-medium">Vitrines Belyah du compte {o.belyah_owner.name} (+{o.belyah_owner.phone})</span>
                                <select
                                    className={fieldClasses()}
                                    value={o.belyah_owner.custom ? String(o.belyah_owner.limit) : ''}
                                    onChange={(e) => router.put(`${base}/business-limit`, { limit: e.target.value === '' ? null : Number(e.target.value) }, { preserveScroll: true })}
                                >
                                    <option value="">3 (par défaut)</option>
                                    {[5, 10, 20, 50].map((n) => (
                                        <option key={n} value={n}>
                                            {n}
                                        </option>
                                    ))}
                                </select>
                                <span className="mt-1 block text-xs text-gray-500">{o.belyah_owner.businesses} vitrine(s) créée(s) avec ce numéro WhatsApp. À lever pour un groupe ou une agence.</span>
                            </label>
                        )}
                        <label className="block">
                            <span className="mb-1 block font-medium">Plan</span>
                            <select
                                className={fieldClasses()}
                                value={o.plan}
                                onChange={(e) => router.put(`${base}/plan`, { plan: e.target.value }, { preserveScroll: true })}
                            >
                                {options.plans.map((p) => (
                                    <option key={p.value} value={p.value}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {o.client_code && (
                                <span className="block font-medium">
                                    Code client : <span className="mono">{o.client_code}</span>
                                </span>
                        )}
                        {o.status !== 'active' && (
                            <div>
                                <span className="mb-1 block font-medium">
                                    Fin d’essai : {formatDay(o.trial_ends_at)} {o.trial_expired && <span className="mdash-pill warn">terminé</span>}
                                </span>
                                <div className="flex items-center gap-2">
                                    <input type="number" min={1} max={90} value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${fieldClasses()} max-w-24`} aria-label="Nombre de jours" />
                                    <button type="button" className="mdash-btn ghost" onClick={() => router.post(`${base}/trial`, { days }, { preserveScroll: true })}>
                                        Prolonger l’essai
                                    </button>
                                </div>
                                {errors.days && <p className="mt-1 text-error-500">{errors.days}</p>}
                            </div>
                        )}

                        {o.status === 'trial' && (
                            <button type="button" className="mdash-btn brand" onClick={() => router.post(`${base}/activate`, {}, { preserveScroll: true })}>
                                Activer l’abonnement
                            </button>
                        )}
                    </div>
                </Panel>

                <Panel title={o.status === 'suspended' ? 'Entreprise suspendue' : 'Suspendre l’entreprise'} className="c5">
                    <div className="p-5 text-sm">
                        {o.status === 'suspended' ? (
                            <>
                                <p className="mb-3">
                                    Depuis le {formatDay(o.suspended_at, true)} : <b>{o.suspension_reason}</b>. Ses utilisateurs voient la page « compte suspendu ».
                                </p>
                                <button type="button" className="mdash-btn brand" onClick={() => router.post(`${base}/reactivate`, {}, { preserveScroll: true })}>
                                    Réactiver
                                </button>
                            </>
                        ) : (
                            <form onSubmit={suspend} className="space-y-3">
                                <p className="mpage-muted">Ses utilisateurs ne pourront plus ouvrir le CRM. Les données sont conservées.</p>
                                <input
                                    value={suspendForm.data.reason}
                                    onChange={(e) => suspendForm.setData('reason', e.target.value)}
                                    className={fieldClasses()}
                                    placeholder="Motif (ex. abonnement impayé)"
                                    aria-label="Motif de la suspension"
                                />
                                {suspendForm.errors.reason && <p className="text-error-500">{suspendForm.errors.reason}</p>}
                                <button type="submit" className="mdash-btn ghost" disabled={suspendForm.processing}>
                                    Suspendre
                                </button>
                            </form>
                        )}
                    </div>
                </Panel>

                <PaymentsPanel payments={payments} />
                <CreditsPanel organizationId={o.id} credits={credits} />

                <Panel title="WhatsApp géré par ClientlyX" sub="Compte WhatsApp du client partagé avec le portefeuille ClientlyX" className="c12">
                    {!platform_whatsapp_ready && (
                        <p className="px-5 pt-4 text-sm text-warning-600">CLIENTLYX_WHATSAPP_TOKEN n’est pas renseigné sur le serveur : les numéros gérés ne pourront pas envoyer.</p>
                    )}
                    {stores.length === 0 ? <Empty title="Aucun point de vente" /> : stores.map((s) => <ManagedWhatsAppRow key={s.id} organizationId={o.id} store={s} />)}
                </Panel>

                <Panel title="Utilisateurs" className="c7">
                    {users.length === 0 ? (
                        <Empty title="Aucun utilisateur" />
                    ) : (
                        <div className="mdash-tbl mpage-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nom</th>
                                        <th>Email</th>
                                        <th>Rôle</th>
                                        <th>Créé le</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u.id}>
                                            <td className="cell-main">{u.name}</td>
                                            <td>{u.email}</td>
                                            <td>{u.role ?? '—'}</td>
                                            <td>{formatDay(u.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Panel>

                <Panel title="Journal" sub="Actions de l’équipe ClientlyX sur cette entreprise" className="c5">
                    {logs.length === 0 ? (
                        <Empty title="Aucune action pour l’instant" />
                    ) : (
                        <div className="mdash-tbl mpage-table">
                            <table>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log.id}>
                                            <td>{formatDay(log.at, true)}</td>
                                            <td>
                                                <b>{log.action}</b>
                                                {log.description && <div className="mpage-muted">{log.description}</div>}
                                            </td>
                                            <td className="mpage-muted">{log.user ?? 'Système'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Panel>
            </div>
        </Page>
    );
}

OrganizationShow.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default OrganizationShow;
