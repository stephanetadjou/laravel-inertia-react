import { Link, router } from '@inertiajs/react';

import '../../pages/Performance/performance.css';

/**
 * Accueil Belyah Pro : bandeau compact (période, date, nouveau RDV), 5 chiffres clés
 * comparés à la période d'avant et 3 graphiques des ventes (repris de Performance).
 */
export interface BelyahSalesData {
    period: 'day' | 'week' | 'month';
    date: string;
    kpis: { revenue: number; tickets: number; basket: number; services: number; products: number };
    previous: { revenue: number; tickets: number; basket: number };
    lines: { type: 'service' | 'product'; name: string; revenue: number }[];
    payments: { label: string; tickets: number; revenue: number }[];
}

const ICONS = [
    'M3 3v18h18M7 15l4-4 3 3 5-6',
    'M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM10 7v12',
    'M4 8h16l-1.5 11h-13zM9 8V6a3 3 0 0 1 6 0v2',
    'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',
    'M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4',
];

const fmt = (n: number) => n.toLocaleString('fr-FR');
const PREV = { day: 'vs même jour sem. dernière', week: 'vs semaine dernière', month: 'vs mois dernier' } as const;

function Delta({ now, before, period }: { now: number; before: number; period: BelyahSalesData['period'] }) {
    if (before === 0) return <em className="bxp-delta">{now > 0 ? 'Nouveau' : '—'}</em>;
    const pct = Math.round(((now - before) / before) * 100);
    return (
        <em className={`bxp-delta ${pct < 0 ? 'down' : 'up'}`}>
            {pct < 0 ? '▼' : '▲'} {Math.abs(pct)} % {PREV[period]}
        </em>
    );
}

export default function BelyahSales({
    data,
    name,
    appointments,
    toRecall,
}: {
    data: BelyahSalesData;
    name: string;
    appointments: number;
    toRecall: number;
}) {
    const { period, date, kpis, previous, lines, payments } = data;
    const go = (q: Partial<{ period: string; date: string }>) => router.get('/dashboard', { period, date, ...q }, { preserveScroll: true, preserveState: true });
    const top = lines.filter((l) => l.type === 'service').slice(0, 5);
    const topMax = Math.max(1, ...top.map((l) => l.revenue));
    const payMax = Math.max(1, ...payments.map((p) => p.tickets));
    const total = kpis.services + kpis.products || 1;
    const share = (n: number) => Math.round((n / total) * 100);
    const h = new Date().getHours();
    const hello = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const day = new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const r = 70;
    const c = 2 * Math.PI * r;

    return (
        <div className="bxp">
            <header className="bxp-head">
                <div>
                    <h1 className="!text-2xl !normal-case">
                        {hello}, {name}
                    </h1>
                    <p>📅 {day}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <div className="bxp-seg" role="group" aria-label="Période">
                        {(['day', 'week', 'month'] as const).map((p) => (
                            <button key={p} type="button" aria-pressed={period === p} onClick={() => go({ period: p })}>
                                {p === 'day' ? 'Jour' : p === 'week' ? 'Semaine' : 'Mois'}
                            </button>
                        ))}
                    </div>
                    <input type="date" className="bxp-date" value={date} onChange={(e) => e.target.value && go({ date: e.target.value })} aria-label="Date" />
                    <Link href="/appointments" className="flex h-[38px] items-center rounded-[10px] bg-[#16807A] px-4 text-[13px] font-bold text-white hover:bg-[#0F3D3E]">
                        + Nouveau RDV
                    </Link>
                </div>
            </header>

            <section className="bxp-kpis" aria-label="Chiffres clés">
                {(
                    [
                        ['CA encaissé', fmt(kpis.revenue), '#0F3D3E', '/performance', <Delta key="d" now={kpis.revenue} before={previous.revenue} period={period} />],
                        ['Ventes', fmt(kpis.tickets), '#16807A', '/purchases', <Delta key="d" now={kpis.tickets} before={previous.tickets} period={period} />],
                        ['Panier moyen', fmt(kpis.basket), '#7C5CC4', '/performance', <Delta key="d" now={kpis.basket} before={previous.basket} period={period} />],
                        ['RDV du jour', fmt(appointments), '#0E7BD6', '/appointments', <em key="d" className="bxp-delta">Ouvrir l’agenda →</em>],
                        ['Clientes à relancer', fmt(toRecall), '#C9973F', '/actions', <em key="d" className="bxp-delta">Voir →</em>],
                    ] as const
                ).map(([label, value, color, href, foot], i) => (
                    <Link key={label} href={href} className="bxp-kpi hover:border-[#16807A]">
                        <span className="bxp-kpi-ic !h-11 !w-11" style={{ background: color }}>
                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={ICONS[i]} />
                            </svg>
                        </span>
                        <span>
                            <small>{label}</small>
                            <b className="!text-2xl">{value}</b>
                            {foot}
                        </span>
                    </Link>
                ))}
            </section>

            <section className="bxp-row">
                <article className="bxp-panel">
                    <h2>🏆 Top 5 des prestations</h2>
                    <div className="bxp-body">
                        {top.length === 0 && <p className="bxp-empty">Pas encore de prestation encaissée sur la période.</p>}
                        {top.map((l) => (
                            <div key={l.name} className="bxp-hbar">
                                <span className="truncate">{l.name}</span>
                                <span className="bxp-hbar-track">
                                    <i style={{ width: `${(l.revenue / topMax) * 100}%` }} />
                                    <em>{fmt(l.revenue)}</em>
                                </span>
                            </div>
                        ))}
                    </div>
                </article>
                <article className="bxp-panel">
                    <h2>◔ Prestations et produits</h2>
                    <div className="bxp-body flex items-center justify-center gap-6">
                        {kpis.revenue === 0 ? (
                            <p className="bxp-empty">Pas encore de vente sur la période.</p>
                        ) : (
                            <>
                                <svg viewBox="0 0 200 200" className="h-40 w-40" role="img" aria-label={`Prestations ${share(kpis.services)} %, produits ${share(kpis.products)} %`}>
                                    <circle cx="100" cy="100" r={r} fill="none" stroke="#E8C07D" strokeWidth="34" />
                                    <circle cx="100" cy="100" r={r} fill="none" stroke="#0F3D3E" strokeWidth="34" strokeDasharray={`${(kpis.services / total) * c} ${c}`} transform="rotate(-90 100 100)" />
                                    <text x="100" y="106" textAnchor="middle" className="fill-[#0F3D3E] text-[19px] font-bold">
                                        {fmt(kpis.revenue)}
                                    </text>
                                </svg>
                                <ul className="space-y-3 text-sm">
                                    <li>
                                        <span className="bxp-dot bg-[#0F3D3E]" />
                                        Prestations {share(kpis.services)} %
                                    </li>
                                    <li>
                                        <span className="bxp-dot bg-[#E8C07D]" />
                                        Produits {share(kpis.products)} %
                                    </li>
                                </ul>
                            </>
                        )}
                    </div>
                </article>
                <article className="bxp-panel">
                    <h2>💳 Moyens de paiement</h2>
                    <div className="bxp-body">
                        {payments.length === 0 ? (
                            <p className="bxp-empty">Pas encore de vente sur la période.</p>
                        ) : (
                            <div className="bxp-vbars">
                                {payments.map((p) => (
                                    <div key={p.label} title={`${p.label} : ${p.tickets} vente(s), ${fmt(p.revenue)} FCFA`}>
                                        <b>{p.tickets}</b>
                                        <i style={{ height: `${(p.tickets / payMax) * 100}%` }} />
                                        <span>{p.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </article>
            </section>
        </div>
    );
}
