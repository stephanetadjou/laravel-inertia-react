import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

import AppLayout from '../../layout/AppLayout';

/*
 * Écran de caisse en tuiles (comptoir) : on touche une prestation ou un produit,
 * il s'ajoute au ticket à droite ; chaque ligne porte l'employée qui l'a faite ;
 * « Encaisser » enregistre la vente (fiche cliente, fidélité, stock, caisse du jour).
 */

interface Item { id: number; type: 'service' | 'product'; name: string; price: number; category: string | null; duration_minutes: number | null; image_url: string | null }
interface Staff { id: number; name: string; color: string | null }
interface Found { id: number; name: string; phone: string | null }
interface Line { key: number; item: Item; quantity: number; discount: number; staff: number | null }

interface PageProps {
    stores: { id: number; name: string }[];
    store: number;
    items: Item[];
    staff: Staff[];
    payment_methods: Record<string, string>;
    currency: string;
    today: { total: number; tickets: number; by_staff: { id: number; name: string; total: number }[] };
    flash?: { success?: string; error?: string };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

const money = (n: number) => new Intl.NumberFormat('fr-FR').format(n);
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

type Client = { mode: 'existing'; id: number; name: string; phone: string | null } | { mode: 'new'; name: string; phone: string } | { mode: 'anonymous' };

/** Cliente de la vente : on la cherche ; si elle n'existe pas, on la crée (nom + numéro) ; sinon « client de passage ». */
function CustomerPicker({ value, onChange }: { value: Client | null; onChange: (c: Client | null) => void }) {
    const [q, setQ] = useState('');
    const [found, setFound] = useState<Found[]>([]);
    const [searched, setSearched] = useState('');
    const [creating, setCreating] = useState<{ name: string; phone: string } | null>(null);
    useEffect(() => {
        if (q.trim().length < 2) { setFound([]); setSearched(''); return; }
        const ctrl = new AbortController();
        const t = setTimeout(() => {
            fetch(`/purchases/manual/customers?q=${encodeURIComponent(q.trim())}`, { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, signal: ctrl.signal })
                .then((r) => (r.ok ? r.json() : []))
                .then((rows: Found[]) => { setFound(rows); setSearched(q.trim()); })
                .catch(() => undefined);
        }, 200);
        return () => { clearTimeout(t); ctrl.abort(); };
    }, [q]);

    if (value) {
        return (
            <div className="flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-sm dark:bg-white/5">
                <span>
                    {value.mode === 'anonymous' ? '🚶 Client de passage' : <>👤 <b>{value.name}</b>{value.phone ? <span className="text-gray-500"> · {value.phone}</span> : null}{value.mode === 'new' && <span className="ml-1 rounded-full bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-800">nouvelle fiche</span>}</>}
                </span>
                <button type="button" className="text-xs font-semibold text-gray-500 hover:text-gray-800" onClick={() => { onChange(null); setQ(''); setCreating(null); }}>Changer</button>
            </div>
        );
    }
    if (creating) {
        const ok = creating.name.trim() !== '' && creating.phone.replace(/\D/g, '').length >= 8;
        return (
            <div className="space-y-1.5 rounded-xl border border-brand-200 p-2">
                <b className="text-sm">Nouvelle cliente</b>
                <input autoFocus value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} placeholder="Nom et prénom" className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm dark:border-gray-700 dark:bg-transparent" />
                <input value={creating.phone} onChange={(e) => setCreating({ ...creating, phone: e.target.value })} inputMode="tel" placeholder="Numéro WhatsApp (077 12 34 56)" className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm dark:border-gray-700 dark:bg-transparent" />
                <div className="flex gap-2">
                    <button type="button" disabled={!ok} onClick={() => onChange({ mode: 'new', name: creating.name.trim(), phone: creating.phone.trim() })} className="flex-1 rounded-lg bg-brand-500 py-1.5 text-sm font-semibold text-white disabled:opacity-40">Créer la fiche</button>
                    <button type="button" onClick={() => setCreating(null)} className="rounded-lg px-3 text-sm text-gray-500">Annuler</button>
                </div>
            </div>
        );
    }
    const digits = q.replace(/\D/g, '');
    return (
        <div className="relative">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cliente : nom ou numéro" className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-white/[0.03]" />
            {q.trim().length >= 2 && (
                <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900">
                    {found.map((c) => (
                        <li key={c.id}>
                            <button type="button" className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-white/5" onClick={() => onChange({ mode: 'existing', id: c.id, name: c.name, phone: c.phone })}>
                                <b>{c.name}</b> <span className="text-gray-500">{c.phone}</span>
                            </button>
                        </li>
                    ))}
                    {searched === q.trim() && found.length === 0 && <li className="px-3 py-1.5 text-xs text-gray-500">Aucune fiche trouvée.</li>}
                    <li>
                        <button type="button" className="block w-full border-t border-gray-100 px-3 py-2 text-left text-sm font-semibold text-brand-600 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/5" onClick={() => setCreating(digits.length >= 6 ? { name: '', phone: q.trim() } : { name: q.trim(), phone: '' })}>
                            + Créer la fiche « {q.trim()} »
                        </button>
                    </li>
                </ul>
            )}
            <button type="button" className="mt-1 text-xs font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange({ mode: 'anonymous' })}>Client de passage (sans fiche)</button>
        </div>
    );
}

function CashPos() {
    const { stores, store, items, staff, payment_methods, currency, today, flash, errors } = usePage<PageProps>().props;
    const [tab, setTab] = useState<string>('all');
    const [search, setSearch] = useState('');
    const [lines, setLines] = useState<Line[]>([]);
    const [who, setWho] = useState<number | null>(staff.length === 1 ? staff[0].id : null);
    const [customer, setCustomer] = useState<Client | null>(null);
    const [method, setMethod] = useState<string>('cash');
    const [busy, setBusy] = useState(false);

    const tabs = useMemo(() => {
        const cats = Array.from(new Set(items.map((i) => i.category).filter(Boolean))) as string[];
        const both = items.some((i) => i.type === 'product') && items.some((i) => i.type === 'service');
        return [['all', 'Tout'], ...(both ? [['service', '✂️ Prestations'], ['product', '🧴 Produits']] : []), ...cats.map((c) => [`c:${c}`, c])];
    }, [items]);
    const shown = items.filter((i) => (tab === 'all' || (tab === 'product' || tab === 'service' ? i.type === tab : i.category === tab.slice(2))) && (!search || i.name.toLowerCase().includes(search.toLowerCase())));
    const total = lines.reduce((s, l) => s + l.item.price * l.quantity - l.discount, 0);
    const staffName = (id: number | null) => staff.find((s) => s.id === id)?.name;

    const add = (item: Item) => {
        const same = lines.find((l) => l.item.id === item.id && l.staff === who);
        setLines(same ? lines.map((l) => (l === same ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { key: Date.now(), item, quantity: 1, discount: 0, staff: who }]);
    };
    const update = (key: number, patch: Partial<Line>) => setLines(lines.map((l) => (l.key === key ? { ...l, ...patch } : l)));

    const pay = () => {
        setBusy(true);
        router.post('/cash/pos', {
            store_id: store,
            customer_mode: customer?.mode,
            customer_id: customer?.mode === 'existing' ? customer.id : null,
            name: customer?.mode === 'new' ? customer.name : null,
            phone: customer?.mode === 'new' ? customer.phone : null,
            payment_method: method,
            lines: lines.map((l) => ({ catalog_item_id: l.item.id, quantity: l.quantity, unit_price: l.item.price, discount: l.discount, staff_member_id: l.staff })),
        }, {
            preserveScroll: true,
            onSuccess: () => { setLines([]); setCustomer(null); },
            onFinish: () => setBusy(false),
        });
    };

    return (
        <div className="flex flex-col gap-3 p-3 lg:h-[calc(100vh-4rem)] lg:flex-row">
            <Head title="Écran de caisse" />

            {/* Tuiles */}
            <section className="flex min-h-0 flex-1 flex-col rounded-2xl bg-white p-3 shadow-sm dark:bg-white/[0.03]">
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="mr-2 text-lg font-bold">✂️ Encaisser</h1>
                    {stores.length > 1 && (
                        <select value={store} onChange={(e) => router.get('/cash/pos', { store: e.target.value })} className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-700 dark:bg-transparent">
                            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    )}
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une prestation, un produit…" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-transparent" />
                    <Link href="/purchases" className="text-sm font-semibold text-brand-text hover:underline">Historique →</Link>
                    <Link href={`/cash?store=${store}`} className="text-sm font-semibold text-brand-text hover:underline">Clôture de caisse →</Link>
                </div>

                <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
                    {tabs.map(([k, label]) => (
                        <button key={k} type="button" onClick={() => setTab(k)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${tab === k ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-300'}`}>{label}</button>
                    ))}
                </div>

                {staff.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1 text-sm">
                        <span className="whitespace-nowrap text-gray-500">Faite par :</span>
                        {staff.map((s) => (
                            <button key={s.id} type="button" onClick={() => setWho(who === s.id ? null : s.id)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-semibold ${who === s.id ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-white/10' : 'border-gray-200 text-gray-700 dark:border-gray-700 dark:text-gray-300'}`}>
                                <span className="grid h-6 w-6 place-items-center rounded-full text-[10px] text-white" style={{ background: s.color || '#6b7280' }}>{initials(s.name)}</span>{s.name}
                            </button>
                        ))}
                    </div>
                )}

                <div className="mt-2 grid auto-rows-min grid-cols-2 gap-2.5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                    {shown.map((i) => (
                        <button key={i.id} type="button" onClick={() => add(i)} className="group overflow-hidden rounded-xl border border-gray-200 bg-white text-left transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.98] dark:border-gray-700 dark:bg-white/[0.02]">
                            {i.image_url
                                ? <img src={i.image_url} alt="" loading="lazy" className="h-24 w-full object-cover" />
                                : <span className="grid h-24 place-items-center bg-gradient-to-br from-brand-50 to-gray-100 text-3xl dark:from-white/5 dark:to-white/0">{i.type === 'product' ? '🧴' : '✂️'}</span>}
                            <span className="block p-2">
                                <b className="line-clamp-2 text-sm leading-tight">{i.name}</b>
                                <span className="mt-0.5 block text-sm font-semibold text-brand-text">{money(i.price)} {currency}</span>
                            </span>
                        </button>
                    ))}
                    {shown.length === 0 && <p className="col-span-full rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-white/5">Aucune prestation ni produit. Ajoutez-les dans Ventes › Catalogue (prestations et produits vendus), avec une photo.</p>}
                </div>
            </section>

            {/* Ticket */}
            <aside className="flex w-full flex-col rounded-2xl bg-white p-3 shadow-sm lg:w-[360px] dark:bg-white/[0.03]">
                {flash?.success && <p className="mb-2 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-800">✅ {flash.success}</p>}
                <h2 className="flex items-center justify-between font-bold">Ticket <span className="text-sm font-normal text-gray-500">{lines.length} ligne{lines.length > 1 ? 's' : ''}</span></h2>
                <div className="mt-2"><CustomerPicker value={customer} onChange={setCustomer} /></div>

                <ul className="mt-2 space-y-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                    {lines.map((l) => (
                        <li key={l.key} className="rounded-xl border border-gray-200 p-2 text-sm dark:border-gray-700">
                            <div className="flex items-start justify-between gap-2">
                                <b className="leading-tight">{l.item.name}</b>
                                <b className="whitespace-nowrap">{money(l.item.price * l.quantity - l.discount)}</b>
                            </div>
                            <div className="mt-1.5 flex items-center gap-1.5">
                                <button type="button" className="h-7 w-7 rounded-lg bg-gray-100 font-bold dark:bg-white/10" onClick={() => (l.quantity > 1 ? update(l.key, { quantity: l.quantity - 1 }) : setLines(lines.filter((x) => x.key !== l.key)))} aria-label="Moins">−</button>
                                <span className="w-6 text-center">{l.quantity}</span>
                                <button type="button" className="h-7 w-7 rounded-lg bg-gray-100 font-bold dark:bg-white/10" onClick={() => update(l.key, { quantity: l.quantity + 1 })} aria-label="Plus">+</button>
                                {staff.length > 0 && (
                                    <select value={l.staff ?? ''} onChange={(e) => update(l.key, { staff: e.target.value ? Number(e.target.value) : null })} className="ml-auto min-w-0 rounded-lg border border-gray-200 px-1.5 py-1 text-xs dark:border-gray-700 dark:bg-transparent" aria-label="Employée">
                                        <option value="">Employée ?</option>
                                        {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                )}
                                <input type="number" min={0} value={l.discount || ''} placeholder="Remise" onChange={(e) => update(l.key, { discount: Math.max(0, Number(e.target.value) || 0) })} className={`${staff.length > 0 ? '' : 'ml-auto'} w-20 rounded-lg border border-gray-200 px-1.5 py-1 text-xs dark:border-gray-700 dark:bg-transparent`} aria-label="Remise" />
                            </div>
                        </li>
                    ))}
                    {lines.length === 0 && <li className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-white/5">Touchez une prestation ou un produit pour l’ajouter.{staff.length > 0 && ' Choisissez d’abord l’employée qui l’a faite.'}</li>}
                </ul>

                <div className="mt-2 border-t border-gray-200 pt-2 dark:border-gray-700">
                    <div className="flex flex-wrap gap-1.5">
                        {Object.entries(payment_methods).filter(([k]) => ['cash', 'airtel_money', 'moov_money', 'card'].includes(k)).map(([k, label]) => (
                            <button key={k} type="button" onClick={() => setMethod(k)} className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${method === k ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300'}`}>{label}</button>
                        ))}
                    </div>
                    {errors && Object.values(errors)[0] && <p className="mt-2 text-sm text-red-600">{Object.values(errors)[0]}</p>}
                    <div className="mt-2 flex items-baseline justify-between text-lg font-bold"><span>Total</span><span>{money(total)} {currency}</span></div>
                    {lines.some((l) => l.staff === null) && staff.length > 0 && <p className="text-xs text-amber-700">Une ligne n’a pas d’employée : elle ne comptera pour personne.</p>}
                    <button type="button" disabled={lines.length === 0 || busy || customer === null} onClick={pay} className="mt-2 w-full rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white hover:bg-emerald-700 disabled:opacity-40">
                        {busy ? 'Encaissement…' : customer === null && lines.length > 0 ? 'Choisissez la cliente' : `Encaisser ${money(total)} ${currency}`}
                    </button>
                    {lines.length > 0 && <button type="button" className="mt-1 w-full py-1 text-xs font-semibold text-gray-500 hover:text-gray-800" onClick={() => { setLines([]); setCustomer(null); }}>Vider le ticket</button>}
                </div>

                <div className="mt-2 rounded-xl bg-gray-50 p-2.5 text-xs dark:bg-white/5">
                    <div className="flex justify-between font-semibold"><span>Aujourd’hui · {today.tickets} ticket{today.tickets > 1 ? 's' : ''}</span><span>{money(today.total)} {currency}</span></div>
                    {today.by_staff.map((s) => <div key={s.id} className="mt-0.5 flex justify-between text-gray-600 dark:text-gray-400"><span>{s.name}</span><span>{money(s.total)}</span></div>)}
                    {staffName(who) && <p className="mt-1 text-gray-500">Sélection : {staffName(who)}</p>}
                </div>
            </aside>
        </div>
    );
}

CashPos.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default CashPos;
