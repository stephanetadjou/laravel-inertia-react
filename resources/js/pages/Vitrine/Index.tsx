import { Head, Link } from '@inertiajs/react';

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
}

const fmt = (n: number) => n.toLocaleString('fr-FR');

function VitrineIndex({ vitrine, current, previous, daily }: Props) {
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
