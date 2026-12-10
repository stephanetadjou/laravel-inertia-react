import { Link } from '@inertiajs/react';

/**
 * Accueil Belyah Pro : le pouls client du jour (ancienne page « Ma journée »).
 * Elles viennent aujourd'hui, attendent votre relance, doivent encore payer, s'éloignent.
 */
type Who = { id: number; name: string } | null;
export interface DayPulseData {
    appointments: { time: string; customer: Who; what: string }[];
    quotes: { id: number; customer: Who; what: string; amount: number; days: number }[];
    balances: { id: number; customer: Who; what: string; amount: number; late: boolean }[];
    drifting: { customer: Who; since: number | null }[];
}

const fmt = (n: number) => n.toLocaleString('fr-FR');

function Col({ title, color, href, empty, rows }: { title: string; color: string; href: string; empty: string; rows: { key: string; who: Who; detail: string; tone?: string }[] }) {
    return (
        <article className="bxp-panel">
            <h2 className="flex items-center justify-between" style={{ background: color }}>
                <span>
                    {title} · {rows.length}
                </span>
                <Link href={href} className="text-[12px] font-semibold normal-case text-white/85 hover:text-white">
                    Voir →
                </Link>
            </h2>
            <ul className="flex-1 divide-y divide-[#eef3f2] px-4 py-1 text-[13px]">
                {rows.length === 0 && <li className="py-5 text-center text-[#55706b]">{empty}</li>}
                {rows.map((r) => (
                    <li key={r.key} className="flex items-center justify-between gap-2 py-2">
                        {r.who ? (
                            <Link href={`/customers/${r.who.id}`} className="truncate font-semibold hover:underline">
                                {r.who.name}
                            </Link>
                        ) : (
                            <span className="truncate font-semibold">—</span>
                        )}
                        <span className={`shrink-0 text-[12px] ${r.tone ?? 'text-[#55706b]'}`}>{r.detail}</span>
                    </li>
                ))}
            </ul>
        </article>
    );
}

export default function DayPulse({ data }: { data: DayPulseData }) {
    return (
        <section className="grid gap-[14px] md:grid-cols-2 xl:grid-cols-4" aria-label="Vos clientes aujourd’hui">
            <Col
                title="Elles viennent aujourd’hui"
                color="#7C5CC4"
                href="/appointments"
                empty="Aucun rendez-vous aujourd’hui."
                rows={data.appointments.map((a, i) => ({ key: `a${i}`, who: a.customer, detail: `${a.time} · ${a.what}` }))}
            />
            <Col
                title="Elles attendent votre relance"
                color="#C9973F"
                href="/invoices?type=quote"
                empty="Aucun devis en attente."
                rows={data.quotes.map((q) => ({ key: `q${q.id}`, who: q.customer, detail: `${fmt(q.amount)} F · ${q.days} j` }))}
            />
            <Col
                title="Elles doivent encore payer"
                color="#C0244A"
                href="/invoices"
                empty="Aucun solde à encaisser."
                rows={data.balances.map((b) => ({ key: `b${b.id}`, who: b.customer, detail: `${fmt(b.amount)} F${b.late ? ' · en retard' : ''}`, tone: b.late ? 'text-[#C0244A] font-semibold' : undefined }))}
            />
            <Col
                title="Elles s’éloignent"
                color="#0E7BD6"
                href="/actions?list=at_risk"
                empty="Aucune cliente à risque."
                rows={data.drifting.map((d, i) => ({ key: `d${i}`, who: d.customer, detail: d.since !== null ? `${d.since} j sans venir` : 'à relancer' }))}
            />
        </section>
    );
}
