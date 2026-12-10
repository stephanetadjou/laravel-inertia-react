import { Head, router } from '@inertiajs/react';

import AppLayout from '../../layout/AppLayout';
import './performance.css';

/**
 * Performance (Belyah Pro) : tableau de bord des ventes du jour, de la semaine ou du mois.
 * Indicateurs, top 5 des prestations, prestations / produits, moyens de paiement et tableau complet.
 */
interface Line {
    type: 'service' | 'product';
    name: string;
    revenue: number;
    quantity: number;
    average: number;
}
interface Props {
    period: 'day' | 'week' | 'month';
    date: string;
    range: { from: string; to: string };
    kpis: { revenue: number; tickets: number; basket: number; services: number; products: number };
    lines: Line[];
    payments: { label: string; tickets: number; revenue: number }[];
}

const fmt = (n: number) => n.toLocaleString('fr-FR');
const long = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const short = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
const TITLES = { day: 'Ventes détaillées du jour', week: 'Ventes détaillées de la semaine', month: 'Ventes détaillées du mois' } as const;

const Icon = ({ d }: { d: string }) => (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
    </svg>
);
const ICONS = {
    revenue: 'M3 3v18h18M7 15l4-4 3 3 5-6',
    tickets: 'M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM10 7v12',
    basket: 'M4 8h16l-1.5 11h-13zM9 8V6a3 3 0 0 1 6 0v2',
    services: 'M6 4l6 8M18 4l-6 8M12 12v8M8 20h8',
    products: 'M12 3l8 4v10l-8 4-8-4V7zM12 11l8-4M12 11v10M12 11L4 7',
};

function Donut({ a, b }: { a: number; b: number }) {
    const total = a + b || 1;
    const r = 70;
    const c = 2 * Math.PI * r;
    return (
        <svg viewBox="0 0 200 200" className="h-48 w-48" role="img" aria-label={`Prestations ${fmt(a)} FCFA, produits ${fmt(b)} FCFA`}>
            <circle cx="100" cy="100" r={r} fill="none" stroke="#E8C07D" strokeWidth="34" />
            <circle cx="100" cy="100" r={r} fill="none" stroke="#0F3D3E" strokeWidth="34" strokeDasharray={`${(a / total) * c} ${c}`} transform="rotate(-90 100 100)" />
            <text x="100" y="98" textAnchor="middle" className="fill-[#0F3D3E] text-[19px] font-bold">{fmt(a + b)}</text>
            <text x="100" y="118" textAnchor="middle" className="fill-gray-500 text-[11px]">FCFA encaissés</text>
        </svg>
    );
}

function PerformanceIndex({ period, date, range, kpis, lines, payments }: Props) {
    const go = (q: Partial<{ period: string; date: string }>) => router.get('/performance', { period, date, ...q }, { preserveScroll: true });
    const top = lines.filter((l) => l.type === 'service').slice(0, 5);
    const topMax = Math.max(1, ...top.map((l) => l.revenue));
    const payMax = Math.max(1, ...payments.map((p) => p.tickets));
    const half = Math.ceil(lines.length / 2);
    const columns = [lines.slice(0, half), lines.slice(half)];
    const pct = (n: number) => (kpis.revenue > 0 ? Math.round((n / kpis.revenue) * 1000) / 10 : 0);
    const totalQty = lines.reduce((s, l) => s + l.quantity, 0);

    const cards: [string, string, keyof typeof ICONS, string][] = [
        ['CA encaissé', `${fmt(kpis.revenue)}`, 'revenue', '#0F3D3E'],
        ['Ventes', fmt(kpis.tickets), 'tickets', '#16807A'],
        ['Panier moyen', fmt(kpis.basket), 'basket', '#7C5CC4'],
        ['CA prestations', fmt(kpis.services), 'services', '#0E7BD6'],
        ['CA produits', fmt(kpis.products), 'products', '#C9973F'],
    ];

    return (
        <div className="bxp">
            <Head title={TITLES[period]} />
            <header className="bxp-head">
                <div>
                    <h1>{TITLES[period]}</h1>
                    <p>📅 {period === 'day' ? long(date) : `du ${short(range.from)} au ${short(range.to)}`}</p>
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
                </div>
            </header>

            <section className="bxp-kpis" aria-label="Chiffres clés">
                {cards.map(([label, value, icon, color]) => (
                    <div key={label} className="bxp-kpi">
                        <span className="bxp-kpi-ic" style={{ background: color }}>
                            <Icon d={ICONS[icon]} />
                        </span>
                        <span>
                            <small>{label}</small>
                            <b>{value}</b>
                        </span>
                    </div>
                ))}
            </section>

            <section className="bxp-row">
                <article className="bxp-panel">
                    <h2>🏆 Top 5 des prestations</h2>
                    <div className="bxp-body">
                        {top.length === 0 && <p className="bxp-empty">Aucune prestation encaissée sur la période.</p>}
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
                        <Donut a={kpis.services} b={kpis.products} />
                        <ul className="space-y-4 text-sm">
                            <li>
                                <span className="bxp-dot bg-[#0F3D3E]" />Prestations<b className="block text-lg">{fmt(kpis.services)}</b>({pct(kpis.services)} %)
                            </li>
                            <li>
                                <span className="bxp-dot bg-[#E8C07D]" />Produits<b className="block text-lg">{fmt(kpis.products)}</b>({pct(kpis.products)} %)
                            </li>
                        </ul>
                    </div>
                </article>
                <article className="bxp-panel">
                    <h2>💳 Ventes par moyen de paiement</h2>
                    <div className="bxp-body">
                        {payments.length === 0 && <p className="bxp-empty">Aucune vente sur la période.</p>}
                        <div className="bxp-vbars">
                            {payments.map((p) => (
                                <div key={p.label} title={`${p.label} : ${p.tickets} vente(s), ${fmt(p.revenue)} FCFA`}>
                                    <b>{p.tickets}</b>
                                    <i style={{ height: `${(p.tickets / payMax) * 100}%` }} />
                                    <span>{p.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </article>
            </section>

            <article className="bxp-panel bxp-table">
                <h2>▦ Performance par prestation et produit</h2>
                <div className="grid lg:grid-cols-2">
                    {columns.map((col, i) => (
                        <table key={i}>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Prestation / produit</th>
                                    <th className="r">CA</th>
                                    <th className="r">Qté</th>
                                    <th className="r">Prix moyen</th>
                                </tr>
                            </thead>
                            <tbody>
                                {col.map((l) => (
                                    <tr key={`${l.type}-${l.name}`}>
                                        <td>{l.type === 'service' ? 'Prestation' : 'Produit'}</td>
                                        <td>{l.name}</td>
                                        <td className="r">{fmt(l.revenue)}</td>
                                        <td className="r">{l.quantity}</td>
                                        <td className="r">{fmt(l.average)}</td>
                                    </tr>
                                ))}
                                {col.length === 0 && i === 0 && (
                                    <tr>
                                        <td colSpan={5} className="bxp-empty">Aucune vente sur la période.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    ))}
                </div>
                <div className="bxp-total">
                    <span>Total</span>
                    <b>{fmt(kpis.revenue)} FCFA</b>
                    <b>{kpis.tickets} vente(s)</b>
                    <b>{totalQty} article(s)</b>
                    <b>Panier {fmt(kpis.basket)}</b>
                </div>
            </article>
        </div>
    );
}

PerformanceIndex.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default PerformanceIndex;
