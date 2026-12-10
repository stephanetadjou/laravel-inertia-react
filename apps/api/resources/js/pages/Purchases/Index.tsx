import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import AppLayout from '../../layout/AppLayout';
import { formatCompact, formatNumber } from '../../components/dashboard/Charts';
import { Delta, Kpi, percentChange } from '../../components/dashboard/Kpi';
import { useHeaderHeight } from '../../components/dashboard/useHeaderHeight';
import PurchaseImportModal, { PurchaseImportPreview } from './PurchaseImportModal';
import ManualSaleModal, { ManualSaleOptions } from './ManualSaleModal';
import '../Dashboard/dashboard.css';
import './purchases.css';
import { customerUrl } from '../../components/common/customerUrl';

type Preset = 'today' | '7d' | '30d' | '90d';

interface Filters {
    from: string;
    to: string;
    preset: Preset | null;
    days: number;
    brand: number | null;
    brand_locked: boolean;
    brand_hidden: boolean;
    brands: { id: number; name: string }[];
    store: number | null;
    category: string | null;
    kind: 'service' | 'product' | null;
    q: string;
    status: 'cancelled' | 'all' | null;
    type: 'sale' | 'return' | null;
    anonymous: '1' | '0' | null;
    batch: number | null;
    sort: 'date' | 'amount';
    dir: 'asc' | 'desc';
    per_page: number;
}

interface Totals {
    revenue: number;
    purchases: number;
    buyers: number;
    quantity: number;
    returns: number;
    anonymous: number;
}

interface PurchaseRow {
    id: number;
    receipt_number: string | null;
    type: 'sale' | 'return';
    status: 'valid' | 'cancelled';
    buyer_name: string | null;
    purchased_at: string;
    contact: { id: number | null; customer_id: number | null; name: string | null; phone_e164: string | null };
    store_name: string;
    brand_name: string | null;
    product_category: string | null;
    lines: { name: string; type: 'service' | 'product' | null; quantity: number }[];
    quantity: number | null;
    amount: number;
}

interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

interface PageProps {
    filters: Filters;
    stores: { id: number; name: string }[];
    categories: string[];
    kpis: { current: Totals; previous: Totals };
    purchases: Paginated<PurchaseRow>;
    preview: PurchaseImportPreview | null;
    canExport: boolean;
    manualSale: ManualSaleOptions | null;
    posUrl?: string | null;
    auth: { organization: { sells_products: boolean } | null };
    flash?: { success: string | null; error: string | null };
    [key: string]: unknown;
}

type QueryValue = string | number | null;

const PRESETS: { key: Preset; label: string }[] = [
    { key: 'today', label: "Aujourd'hui" },
    { key: '7d', label: '7 j' },
    { key: '30d', label: '30 j' },
    { key: '90d', label: '90 j' },
];

function formatDate(day: string): string {
    const [y, m, d] = day.split('-');
    return `${d}/${m}/${y}`;
}

function plural(n: number, word: string, pluralWord = word + 's'): string {
    return `${formatNumber(n)} ${n > 1 ? pluralWord : word}`;
}

function PurchasesIndex() {
    const { filters, stores, categories, kpis, purchases, preview, flash, canExport, manualSale, posUrl, auth } = usePage<PageProps>().props;
    const retail = auth.organization?.sells_products ?? false;
    const headerHeight = useHeaderHeight();
    const [isImportOpen, setIsImportOpen] = useState(() => preview !== null);
    const [isSaleOpen, setIsSaleOpen] = useState(false);
    const [customFrom, setCustomFrom] = useState(filters.from);
    const [customTo, setCustomTo] = useState(filters.to);
    const [search, setSearch] = useState(filters.q);

    useEffect(() => {
        setCustomFrom(filters.from);
        setCustomTo(filters.to);
    }, [filters.from, filters.to]);

    useEffect(() => setSearch(filters.q), [filters.q]);

    useEffect(() => {
        if (preview) setIsImportOpen(true);
    }, [preview]);

    /** Paramètres actuels + modifications ; un changement de filtre revient à la page 1. */
    function visit(overrides: Record<string, QueryValue>, keepPage = false) {
        const current: Record<string, QueryValue> = {
            period: filters.preset,
            from: filters.preset ? null : filters.from,
            to: filters.preset ? null : filters.to,
            brand: filters.brand_locked ? null : filters.brand,
            store: filters.store,
            category: filters.category,
            kind: filters.kind,
            q: filters.q || null,
            status: filters.status,
            type: filters.type,
            anonymous: filters.anonymous,
            batch: filters.batch,
            sort: filters.sort === 'date' ? null : filters.sort,
            dir: filters.dir === 'desc' ? null : filters.dir,
            per_page: filters.per_page === 25 ? null : filters.per_page,
            page: keepPage ? purchases.current_page : null,
        };
        const query = Object.fromEntries(
            Object.entries({ ...current, ...overrides }).filter(([, v]) => v !== null && v !== ''),
        ) as Record<string, string | number>;
        router.get('/purchases', query, { preserveState: true, preserveScroll: true, replace: !('page' in overrides) });
    }

    function applyCustomRange(from: string, to: string) {
        setCustomFrom(from);
        setCustomTo(to);
        if (from && to && from <= to) {
            visit({ period: null, from, to });
        }
    }

    // Recherche : appliquée après une courte pause de frappe.
    useEffect(() => {
        if (search === filters.q) return;
        const timer = setTimeout(() => visit({ q: search.trim() || null }), 350);
        return () => clearTimeout(timer);
    }, [search]);

    function toggleSort(column: 'date' | 'amount') {
        const dir = filters.sort === column && filters.dir === 'desc' ? 'asc' : 'desc';
        visit({ sort: column === 'date' ? null : column, dir: dir === 'desc' ? null : dir });
    }

    const { current, previous } = kpis;
    const basket = current.purchases ? current.revenue / current.purchases : 0;
    const previousBasket = previous.purchases ? previous.revenue / previous.purchases : 0;
    const selectedBrandName = filters.brands.find((b) => b.id === filters.brand)?.name;
    const hasFilters = Boolean(
        filters.store || filters.category || filters.kind || filters.q || filters.status || filters.type || filters.anonymous || filters.batch || (filters.brand && !filters.brand_locked),
    );
    const exportQuery = new URLSearchParams(
        Object.entries({
            period: filters.preset,
            from: filters.preset ? null : filters.from,
            to: filters.preset ? null : filters.to,
            brand: filters.brand_locked ? null : filters.brand,
            store: filters.store,
            category: filters.category,
            q: filters.q || null,
            status: filters.status,
            type: filters.type,
            anonymous: filters.anonymous,
            batch: filters.batch,
        })
            .filter(([, v]) => v !== null && v !== '')
            .map(([k, v]) => [k, String(v)]),
    ).toString();

    const sortArrow = (column: 'date' | 'amount') => (filters.sort === column ? (filters.dir === 'desc' ? '↓' : '↑') : '↕');

    return (
        <div className="mdash mpur">
            <Head title="Ventes" />

            <header className="mdash-top" style={{ top: headerHeight }}>
                <div className="mdash-top-in">
                    <div className="mpur-title">
                        <div>
                            <h1>Historique des ventes</h1>
                            <small>{retail ? 'Tickets et factures de tous vos points de vente' : 'Prestations encaissées et ventes de produits, par établissement'}</small>
                        </div>
                        <div className="mpur-actions">
                            <input
                                type="search"
                                className="mpur-search"
                                aria-label="Rechercher un client, un numéro ou un produit"
                                placeholder="Rechercher client, numéro ou produit"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {canExport && (
                                <a className="mdash-btn ghost" href={`/purchases/export${exportQuery ? `?${exportQuery}` : ''}`}>
                                    Exporter
                                </a>
                            )}
                            {retail ? (
                                <Link href="/sales-imports" className="mdash-btn ghost">
                                    Importer des ventes
                                </Link>
                            ) : (
                                <button type="button" className="mdash-btn ghost" onClick={() => setIsImportOpen(true)}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
                                    </svg>
                                    Importer un historique
                                </button>
                            )}
                            {posUrl && (
                                <Link href="/cash" className="mdash-btn ghost">
                                    Clôture de caisse
                                </Link>
                            )}
                            {posUrl ? (
                                <Link href={posUrl} className="mdash-btn brand">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                                        <path d="M12 5v14M5 12h14" />
                                    </svg>
                                    Encaisser une vente
                                </Link>
                            ) : manualSale && (
                                <button type="button" className="mdash-btn brand" onClick={() => setIsSaleOpen(true)}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                                        <path d="M12 5v14M5 12h14" />
                                    </svg>
                                    Ajouter une vente
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="mdash-filters">
                        {!retail && (
                        <div className="mdash-fgroup">
                            <span>Type de vente</span>
                            <div className="mdash-seg" role="group" aria-label="Type de vente">
                                {(
                                    [
                                        [null, 'Tout'],
                                        ['service', 'Prestations'],
                                        ['product', 'Produits'],
                                    ] as [Filters['kind'], string][]
                                ).map(([key, label]) => (
                                    <button key={label} type="button" aria-pressed={filters.kind === key} onClick={() => visit({ kind: key })}>
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        )}
                        <div className="mdash-fgroup">
                            <span>Période</span>
                            <div className="mdash-seg" role="group" aria-label="Période">
                                {PRESETS.map((p) => (
                                    <button key={p.key} type="button" aria-pressed={filters.preset === p.key} onClick={() => visit({ period: p.key, from: null, to: null })}>
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mdash-fgroup">
                            <span>Du / au</span>
                            <div className="mdash-range">
                                <input type="date" aria-label="Date de début" value={customFrom} max={customTo} onChange={(e) => applyCustomRange(e.target.value, customTo)} />
                                <span>→</span>
                                <input type="date" aria-label="Date de fin" value={customTo} min={customFrom} onChange={(e) => applyCustomRange(customFrom, e.target.value)} />
                            </div>
                        </div>
                        {!filters.brand_hidden && (
                            <div className="mdash-fgroup">
                                <label htmlFor="mpur-brand">Marque</label>
                                <select
                                    id="mpur-brand"
                                    value={filters.brand ?? ''}
                                    disabled={filters.brand_locked}
                                    title={filters.brand_locked ? 'Votre rôle est limité à cette marque' : undefined}
                                    onChange={(e) => visit({ brand: e.target.value ? Number(e.target.value) : null, store: null })}
                                >
                                    {!filters.brand_locked && <option value="">Toutes les marques</option>}
                                    {filters.brands.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        {!filters.brand_hidden && stores.length > 1 && (
                            <div className="mdash-fgroup">
                                <label htmlFor="mpur-store">Boutique</label>
                                <select id="mpur-store" value={filters.store ?? ''} onChange={(e) => visit({ store: e.target.value ? Number(e.target.value) : null })}>
                                    <option value="">Toutes les boutiques</option>
                                    {stores.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="mdash-fgroup">
                            <label htmlFor="mpur-type">Tickets</label>
                            <select
                                id="mpur-type"
                                value={`${filters.status ?? ''}|${filters.type ?? ''}`}
                                onChange={(e) => {
                                    const [status, type] = e.target.value.split('|');
                                    visit({ status: status || null, type: type || null });
                                }}
                            >
                                <option value="|">Ventes et retours</option>
                                <option value="|sale">Ventes seulement</option>
                                <option value="|return">Retours seulement</option>
                                <option value="cancelled|">Tickets annulés</option>
                                <option value="all|">Tous, annulés compris</option>
                            </select>
                        </div>
                        <div className="mdash-fgroup">
                            <label htmlFor="mpur-anon">Client</label>
                            <select id="mpur-anon" value={filters.anonymous ?? ''} onChange={(e) => visit({ anonymous: e.target.value || null })}>
                                <option value="">Tous</option>
                                <option value="0">Clients identifiés</option>
                                <option value="1">Ventes anonymes</option>
                            </select>
                        </div>
                        <div className="mdash-fgroup">
                            <label htmlFor="mpur-category">{retail ? 'Famille' : 'Catégorie'}</label>
                            <select id="mpur-category" value={filters.category ?? ''} onChange={(e) => visit({ category: e.target.value || null })}>
                                <option value="">{retail ? 'Toutes les familles' : 'Toutes les catégories'}</option>
                                {categories.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                <div className="mdash-scope">
                    Vous regardez <b>{selectedBrandName ?? (filters.brand_hidden ? 'votre boutique' : 'toutes les marques')}</b> · du{' '}
                    <b>{formatDate(filters.from)}</b> au <b>{formatDate(filters.to)}</b>
                    {filters.category && (
                        <>
                            {' '}
                            · {retail ? 'famille' : 'catégorie'} <b>{filters.category}</b>
                        </>
                    )}
                    {filters.batch && (
                        <>
                            {' '}
                            · import <Link href={`/sales-imports/${filters.batch}`}>n° {filters.batch}</Link>{' '}
                            <button type="button" className="mdash-btn ghost sm" onClick={() => visit({ batch: null })}>
                                ×
                            </button>
                        </>
                    )}
                </div>
            </header>

            {flash?.success && <div className="mdash-flash ok">{flash.success}</div>}
            {flash?.error && <div className="mdash-flash bad">{flash.error}</div>}

            <section className="mdash-grid" aria-label="Ventes">
                <div className="c12 mdash-kpis four">
                    <Kpi
                        hero
                        label={retail ? 'CA net de la période' : 'CA de la période'}
                        value={formatCompact(current.revenue)}
                        unit="FCFA"
                        delta={<Delta value={percentChange(current.revenue, previous.revenue)} />}
                    />
                    <Kpi
                        label="Ventes"
                        value={formatNumber(current.purchases)}
                        delta={<Delta value={percentChange(current.purchases, previous.purchases)} />}
                        foot={current.returns > 0 ? `${plural(current.quantity, 'article')} · retours ${formatNumber(current.returns)} F` : plural(current.quantity, 'article')}
                    />
                    <Kpi
                        label="Clients acheteurs"
                        value={formatNumber(current.buyers)}
                        delta={<Delta value={percentChange(current.buyers, previous.buyers)} />}
                        foot={current.anonymous > 0 ? `+ ${plural(current.anonymous, 'vente anonyme', 'ventes anonymes')}` : undefined}
                    />
                    <Kpi label="Panier moyen" value={formatNumber(basket)} unit="FCFA" delta={<Delta value={percentChange(basket, previousBasket)} />} />
                </div>

                <article className="mdash-panel c12 mpur-table">
                    <div className="mdash-ph">
                        <h2>{filters.kind === 'service' ? 'Prestations' : filters.kind === 'product' ? 'Ventes de produits' : 'Ventes'}</h2>
                        <span className="mdash-sub">{plural(purchases.total, 'vente')} sur la période</span>
                    </div>
                    {purchases.data.length === 0 ? (
                        <div className="mpur-empty">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
                            </svg>
                            <b>Aucune vente pour ces filtres</b>
                            <span>
                                {hasFilters ? 'Retirez un filtre ou élargissez la période.' : "Élargissez la période ou importez un historique d'achats."}
                            </span>
                            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                                <button type="button" className="mdash-btn ghost" onClick={() => visit({ period: '90d', from: null, to: null })}>
                                    Voir les 90 derniers jours
                                </button>
                                {hasFilters && (
                                    <button type="button" className="mdash-btn ghost" onClick={() => visit({ brand: null, store: null, category: null, kind: null, q: null })}>
                                        Retirer les filtres
                                    </button>
                                )}
                            </span>
                        </div>
                    ) : (
                        <div className="mdash-tbl">
                            <table>
                                <thead>
                                    <tr>
                                        <th>
                                            <button type="button" className="mpur-sort" aria-pressed={filters.sort === 'date'} onClick={() => toggleSort('date')}>
                                                Date {sortArrow('date')}
                                            </button>
                                        </th>
                                        <th>Client</th>
                                        <th>{retail ? 'Point de vente' : 'Boutique'}</th>
                                        <th>Détail</th>
                                        <th className="r">Qté</th>
                                        <th className="r">
                                            <button type="button" className="mpur-sort" aria-pressed={filters.sort === 'amount'} onClick={() => toggleSort('amount')}>
                                                Montant {sortArrow('amount')}
                                            </button>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {purchases.data.map((p) => (
                                        <tr key={p.id} style={p.status === 'cancelled' ? { opacity: 0.55 } : undefined}>
                                            <td className="cell-main">
                                                <b>
                                                    <Link href={`/purchases/${p.id}`} className="mono">
                                                        {formatDate(p.purchased_at)}
                                                    </Link>
                                                </b>
                                                <span className="mono">
                                                    {p.receipt_number ? `n° ${p.receipt_number}` : ''}
                                                    {p.type === 'return' && <span className="mdash-pill warn"> Retour</span>}
                                                    {p.status === 'cancelled' && <span className="mdash-pill bad"> Annulé</span>}
                                                </span>
                                            </td>
                                            <td className="cell-main">
                                                {p.contact.id ? (
                                                    <>
                                                        <b>
                                                            <Link href={customerUrl(p.contact as { id: number; customer_id: number | null })}>{p.contact.name ?? 'Contact supprimé'}</Link>
                                                        </b>
                                                        <span className="mono">{p.contact.phone_e164}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="mdash-pill idle">Anonyme</span>
                                                        {p.buyer_name && <span>{p.buyer_name}</span>}
                                                    </>
                                                )}
                                            </td>
                                            <td className="cell-main wrap">
                                                <b style={{ fontWeight: 500 }}>{p.store_name}</b>
                                                {p.brand_name && <span>{p.brand_name}</span>}
                                            </td>
                                            <td className="wrap">
                                                {p.lines.length > 0 ? (
                                                    <span className="mpur-lines">
                                                        {p.lines.map((l, i) => (
                                                            <span key={i} className={`mpur-line ${l.type ?? 'free'}`} title={l.type === 'service' ? 'Prestation' : l.type === 'product' ? 'Produit' : 'Ligne libre'}>
                                                                {l.name}
                                                                {l.quantity > 1 ? ` × ${l.quantity}` : ''}
                                                            </span>
                                                        ))}
                                                    </span>
                                                ) : p.product_category ? (
                                                    <span className="mpur-cat">{p.product_category}</span>
                                                ) : (
                                                    <span className="mdash-src">—</span>
                                                )}
                                            </td>
                                            <td className="r mono">{p.quantity ?? '—'}</td>
                                            <td className="mpur-amount">{formatNumber(p.amount)} F</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {purchases.total > 0 && (
                        <div className="mpur-pager">
                            <span>
                                {purchases.from}–{purchases.to} sur {formatNumber(purchases.total)}
                            </span>
                            <div className="btns">
                                <select aria-label="Lignes par page" value={filters.per_page} onChange={(e) => visit({ per_page: Number(e.target.value) === 25 ? null : Number(e.target.value) })}>
                                    {[25, 50, 100].map((n) => (
                                        <option key={n} value={n}>
                                            {n} / page
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="mdash-btn ghost"
                                    disabled={purchases.current_page <= 1}
                                    onClick={() => visit({ page: purchases.current_page - 1 })}
                                >
                                    Précédent
                                </button>
                                <button
                                    type="button"
                                    className="mdash-btn ghost"
                                    disabled={purchases.current_page >= purchases.last_page}
                                    onClick={() => visit({ page: purchases.current_page + 1 })}
                                >
                                    Suivant
                                </button>
                            </div>
                        </div>
                    )}
                </article>
            </section>

            <PurchaseImportModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} preview={preview} />
            {manualSale && isSaleOpen && <ManualSaleModal options={manualSale} onClose={() => setIsSaleOpen(false)} />}
        </div>
    );
}

PurchasesIndex.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default PurchasesIndex;
