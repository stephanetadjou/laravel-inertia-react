import { router, usePage } from '@inertiajs/react';

import AppLayout from '../../layout/AppLayout';
import { Empty, Page, Panel } from '../../components/page/Page';

/*
 * Back-office plateforme › Vitrines créées par Belyah que des pros revendiquent :
 * appeler le numéro de la fiche pour vérifier, puis confier la vitrine ou refuser.
 */

interface Claim {
    id: number;
    created_at: string | null;
    name: string;
    phone: string;
    role: string;
    message: string | null;
    business: string | null;
    slug: string | null;
    listed_phone: string | null;
    same_phone: boolean;
}

interface PageProps {
    status: string;
    counts: Record<string, number>;
    claims: Claim[];
    [key: string]: unknown;
}

const TABS = [
    { value: 'pending', label: 'À vérifier' },
    { value: 'approved', label: 'Confiées' },
    { value: 'rejected', label: 'Refusées' },
];

function ClaimCard({ claim, pending }: { claim: Claim; pending: boolean }) {
    const decide = (decision: 'approve' | 'reject') => {
        const question = decision === 'approve' ? `Confier « ${claim.business} » à ${claim.name} (${claim.phone}) ?` : 'Refuser cette demande ?';
        if (window.confirm(question)) {
            router.put(`/admin/claims/${claim.id}`, { decision }, { preserveScroll: true });
        }
    };

    return (
        <div className="mpage-card" style={{ padding: 16, marginBottom: 12 }}>
            <div className="mpage-muted">{claim.created_at ? new Date(claim.created_at).toLocaleString('fr-FR') : ''}</div>
            <h3 style={{ fontWeight: 700, margin: '4px 0' }}>{claim.business}</h3>
            <p>
                <b>{claim.name}</b> · {claim.role} ·{' '}
                <a href={`https://wa.me/${claim.phone}`} target="_blank" rel="noreferrer">
                    +{claim.phone}
                </a>
            </p>
            <p className="mpage-muted">
                Numéro de la fiche : {claim.listed_phone ?? '—'} {claim.same_phone ? '✅ identique' : '⚠️ différent : appelez le numéro de la fiche pour vérifier'}
            </p>
            {claim.message && <p style={{ marginTop: 6 }}>« {claim.message} »</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                {pending && (
                    <>
                        <button type="button" className="mdash-btn" onClick={() => decide('approve')}>
                            Confier la vitrine
                        </button>
                        <button type="button" className="mdash-btn ghost" onClick={() => decide('reject')}>
                            Refuser
                        </button>
                    </>
                )}
                {claim.slug && (
                    <a className="mdash-btn ghost" href={`/api/public/v1/marketplace/businesses/${claim.slug}`} target="_blank" rel="noreferrer">
                        Données de la vitrine
                    </a>
                )}
            </div>
        </div>
    );
}

function AdminClaims() {
    const { status, counts, claims } = usePage<PageProps>().props;

    return (
        <Page
            title="Vitrines revendiquées"
            subtitle="Fiches créées par Belyah : vérifiez au numéro de la fiche avant de confier la vitrine. Le pro se connecte ensuite sur Belyah avec son numéro WhatsApp."
            filters={
                <div style={{ display: 'flex', gap: 8 }}>
                    {TABS.map((t) => (
                        <button key={t.value} type="button" className={`mdash-btn ${t.value === status ? '' : 'ghost'}`} onClick={() => router.get('/admin/claims', { status: t.value })}>
                            {t.label} ({counts[t.value] ?? 0})
                        </button>
                    ))}
                </div>
            }
        >
            <Panel>
                {claims.length === 0 ? (
                    <Empty title="Aucune demande">Les pros qui cliquent sur « Revendiquer ce profil » depuis une vitrine arrivent ici.</Empty>
                ) : (
                    claims.map((c) => <ClaimCard key={c.id} claim={c} pending={status === 'pending'} />)
                )}
            </Panel>
        </Page>
    );
}

AdminClaims.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default AdminClaims;
