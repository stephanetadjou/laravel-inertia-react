import { Head, Link, router, usePage } from '@inertiajs/react';

import { Delta, Kpi, percentChange } from '../../components/dashboard/Kpi';
import { Page, Panel } from '../../components/page/Page';
import { CalenderIcon, ChatIcon, DollarLineIcon, EyeIcon, PaperPlaneIcon, TaskIcon } from '../../icons';
import AppLayout from '../../layout/AppLayout';

/** Ma vitrine (Belyah Pro) : ce que la vitrine rapporte sur 30 jours. Réglages dans l'onglet « Ma page ». */
type Summary = Record<'view' | 'whatsapp' | 'booking' | 'contact' | 'rdv' | 'honored' | 'revenue', number>;

interface Props {
    vitrine: { listed: boolean; url: string; incomplete: boolean };
    current: Summary;
    previous: Summary;
    daily: { day: string; view: number; whatsapp: number; booking: number }[];
    suggestions: Suggestion[];
}

interface Offer {
    title: string;
    description: string;
    catalog_item_id: number | null;
    price: number | null;
    old_price: number | null;
    ends_on: string;
}
interface Suggestion {
    date: string;
    period: string;
    label: string;
    free_hours: number;
    rate: number;
    offer: Offer;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

function editUrl(o: Offer): string {
    const q = new URLSearchParams({ bp_title: o.title, bp_description: o.description, bp_ends_on: o.ends_on });
    if (o.catalog_item_id) q.set('bp_item', String(o.catalog_item_id));
    if (o.price !== null) q.set('bp_price', String(o.price));
    if (o.old_price !== null) q.set('bp_old_price', String(o.old_price));
    return `/settings/online-page?${q.toString()}#bons-plans`;
}

function publish(o: Offer) {
    router.post('/settings/marketplace/deals', { ...o, catalog_item_id: o.catalog_item_id ?? '', price: o.price ?? '', old_price: o.old_price ?? '', starts_on: todayIso() }, { preserveScroll: true });
}

const fmt = (n: number) => n.toLocaleString('fr-FR');

function VitrineIndex({ vitrine, current, previous, daily, suggestions }: Props) {
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const max = Math.max(1, ...daily.map((d) => d.view + d.whatsapp + d.booking));
    const kpi = (label: string, key: keyof Summary, icon: React.ReactNode, tone: 'blue' | 'cyan' | 'indigo' | 'amber' | 'rose' | 'emerald', unit?: string) => (
        <Kpi label={label} value={fmt(current[key])} unit={unit} icon={icon} tone={tone} delta={<Delta value={percentChange(current[key], previous[key])} />} />
    );
    const conversion = current.view > 0 ? Math.round(((current.whatsapp + current.booking) / current.view) * 100) : 0;

    return (
        <Page
            title="Ma vitrine"
            subtitle="Ce que votre vitrine Belyah vous rapporte sur les 30 derniers jours, comparé aux 30 jours d’avant"
            actions={
                <a href={vitrine.url} target="_blank" rel="noreferrer" className="rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-white">
                    Voir ma vitrine ↗
                </a>
            }
        >
            <Head title="Ma vitrine" />

            {flash?.success && <div className="mdash-flash ok c12">{flash.success}</div>}
            {flash?.error && <div className="mdash-flash bad c12">{flash.error}</div>}
            {!vitrine.listed && (
                <div className="mdash-flash bad c12">
                    Votre vitrine n’est pas visible sur Belyah.{' '}
                    <Link href="/settings/online-page#vitrine" className="font-semibold underline">
                        L’afficher
                    </Link>
                </div>
            )}
            {vitrine.incomplete && (
                <div className="mdash-flash c12">
                    Ajoutez votre logo et votre slogan : une vitrine complète est plus visitée.{' '}
                    <Link href="/settings/online-page#vitrine" className="font-semibold underline">
                        Compléter ma vitrine
                    </Link>
                </div>
            )}

            <div className="c12 mdash-kpis grid grid-cols-2 gap-3 lg:grid-cols-4">
                {kpi('Fiche vue', 'view', <EyeIcon />, 'blue')}
                {kpi('Clics WhatsApp', 'whatsapp', <ChatIcon />, 'emerald')}
                {kpi('Clics réservation', 'booking', <CalenderIcon />, 'indigo')}
                {kpi('Demandes reçues', 'contact', <PaperPlaneIcon />, 'amber')}
                {kpi('RDV pris en ligne', 'rdv', <TaskIcon />, 'cyan')}
                {kpi('RDV honorés', 'honored', <TaskIcon />, 'emerald')}
                {kpi('CA des RDV en ligne', 'revenue', <DollarLineIcon />, 'rose', 'FCFA')}
                <Kpi label="Taux de contact" value={`${conversion}`} unit="%" tone="blue" icon={<EyeIcon />} delta={null} foot="clics WhatsApp + réservation / vues" />
            </div>

            {suggestions.length > 0 && (
                <Panel title="Bons plans suggérés" sub="Vos demi-journées les plus creuses des 7 prochains jours, avec un bon plan déjà rédigé (-20 %)" className="c12">
                    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {suggestions.map((s) => (
                            <li key={`${s.date}-${s.period}`} className="flex flex-col gap-2 rounded-lg border border-gray-200 p-3 dark:border-gray-800">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-[var(--color-brand-text)] first-letter:uppercase">{s.label}</span>
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">{s.rate} % réservé · {s.free_hours} h libres</span>
                                </div>
                                <b className="text-[15px]">{s.offer.title}</b>
                                {s.offer.price !== null && (
                                    <p className="text-sm">
                                        <b>{fmt(s.offer.price)} FCFA</b> <s className="text-gray-400">{fmt(s.offer.old_price ?? 0)} FCFA</s>
                                    </p>
                                )}
                                <p className="text-xs text-gray-500">{s.offer.description}</p>
                                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                                    <Link href={`/appointments?date=${s.date}`} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700">
                                        Voir sur l’agenda
                                    </Link>
                                    <Link href={editUrl(s.offer)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50 dark:border-gray-700">
                                        Modifier
                                    </Link>
                                    <button type="button" onClick={() => publish(s.offer)} className="rounded-lg bg-[var(--color-brand)] px-3 py-1.5 text-xs font-semibold text-white">
                                        Publier tel quel
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}

            <Panel title="Activité jour par jour" sub="Vues, clics WhatsApp et clics réservation" className="c12">
                <div className="flex h-44 items-end gap-1" role="img" aria-label="Activité de la vitrine sur 30 jours">
                    {daily.map((d) => {
                        const total = d.view + d.whatsapp + d.booking;
                        return (
                            <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${new Date(d.day).toLocaleDateString('fr-FR')} : ${d.view} vues, ${d.whatsapp} WhatsApp, ${d.booking} réservation`}>
                                <div className="rounded-t-sm bg-[var(--color-brand-600)]" style={{ height: `${(d.booking / max) * 100}%` }} />
                                <div className="bg-[#25D366]" style={{ height: `${(d.whatsapp / max) * 100}%` }} />
                                <div className={`bg-[var(--color-brand-200)] ${total === d.view ? 'rounded-t-sm' : ''}`} style={{ height: `${(d.view / max) * 100}%` }} />
                            </div>
                        );
                    })}
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[var(--color-brand-200)]" />Vues</span>
                    <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#25D366]" />Clics WhatsApp</span>
                    <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[var(--color-brand-600)]" />Clics réservation</span>
                </div>
            </Panel>

            <Panel title="Être vu davantage" className="c12">
                <ul className="grid gap-3 text-sm sm:grid-cols-3">
                    <li>
                        <Link href="/settings/online-page#vitrine" className="font-semibold text-[var(--color-brand-text)]">Ma page →</Link>
                        <p className="text-gray-500">Logo, slogan, présentation et photos de vos prestations.</p>
                    </li>
                    <li>
                        <Link href="/settings/online-page" className="font-semibold text-[var(--color-brand-text)]">Bons plans et événements →</Link>
                        <p className="text-gray-500">Une offre du jour est mise en avant sur l’accueil de Belyah.</p>
                    </li>
                    <li>
                        <Link href="/settings/marketplace/affiche" className="font-semibold text-[var(--color-brand-text)]">Affiche avec QR code →</Link>
                        <p className="text-gray-500">À imprimer pour votre comptoir : vos clientes réservent en un scan.</p>
                    </li>
                </ul>
            </Panel>
        </Page>
    );
}

VitrineIndex.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default VitrineIndex;
