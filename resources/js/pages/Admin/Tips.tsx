import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AppLayout from '../../layout/AppLayout';
import { Empty, Page, Panel } from '../../components/page/Page';
import { fieldClasses } from './shared';

/*
 * Back-office plateforme › Conseils des pros à relire avant publication sur
 * Belyah : publier, ou refuser avec un motif que le pro voit dans « Mes conseils ».
 */

interface Tip {
    id: number;
    slug: string;
    title: string;
    summary: string;
    steps: { title: string; text: string }[];
    trade_label: string;
    theme_label: string;
    status: string;
    review_note: string | null;
    author: { name: string; slug: string } | null;
}

interface PageProps {
    status: string;
    counts: Record<string, number>;
    tips: Tip[];
    [key: string]: unknown;
}

const TABS = [
    { value: 'pending', label: 'À relire' },
    { value: 'published', label: 'Publiés' },
    { value: 'rejected', label: 'Refusés' },
];

function TipCard({ tip }: { tip: Tip }) {
    const [note, setNote] = useState(tip.review_note ?? '');
    const decide = (status: string) => router.put(`/admin/tips/${tip.id}`, { status, review_note: note || null }, { preserveScroll: true });

    return (
        <div className="mpage-card" style={{ padding: 16, marginBottom: 12 }}>
            <div className="mpage-muted">
                {tip.author?.name ?? 'Belyah'} · {tip.trade_label} · {tip.theme_label}
            </div>
            <h3 style={{ fontWeight: 700, margin: '4px 0' }}>{tip.title}</h3>
            <p>{tip.summary}</p>
            <ol style={{ margin: '8px 0 8px 18px', listStyle: 'decimal' }}>
                {tip.steps.map((s, i) => (
                    <li key={i}>
                        <b>{s.title}</b> : {s.text}
                    </li>
                ))}
            </ol>
            <textarea className={fieldClasses()} rows={2} value={note} placeholder="Motif (obligatoire pour refuser)" aria-label="Motif" onChange={(e) => setNote(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {tip.status !== 'published' && (
                    <button type="button" className="mdash-btn" onClick={() => decide('published')}>
                        Publier
                    </button>
                )}
                {tip.status !== 'rejected' && (
                    <button type="button" className="mdash-btn ghost" disabled={note.trim() === ''} onClick={() => decide('rejected')}>
                        Refuser
                    </button>
                )}
            </div>
        </div>
    );
}

function AdminTips() {
    const { status, counts, tips } = usePage<PageProps>().props;

    return (
        <Page
            title="Conseils des pros"
            subtitle="Relecture avant publication sur Belyah : utile, sans publicité déguisée ni promesse de guérison."
            filters={
                <div style={{ display: 'flex', gap: 8 }}>
                    {TABS.map((t) => (
                        <button key={t.value} type="button" className={`mdash-btn ${t.value === status ? '' : 'ghost'}`} onClick={() => router.get('/admin/tips', { status: t.value })}>
                            {t.label} ({counts[t.value] ?? 0})
                        </button>
                    ))}
                </div>
            }
        >
            <Panel>{tips.length === 0 ? <Empty title="Aucun conseil">Les conseils écrits par les pros dans Gérer › Mes conseils arrivent ici.</Empty> : tips.map((t) => <TipCard key={t.id} tip={t} />)}</Panel>
        </Page>
    );
}

AdminTips.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default AdminTips;
