import { Head, Link } from '@inertiajs/react';

import { MenentiaSymbol, brandLabel } from '../../components/common/MenentiaLogo';
import { t } from '../../lib/i18n';
import './booking.css';

interface PageProps {
    organization: { name: string };
    reason: 'closed' | 'no_services';
    /** Membre connecté de l'entreprise : on lui indique le réglage à faire. */
    isMember: boolean;
}

/** Page de réservation pas encore ouverte (ou sans prestation réservable). */
export default function BookingClosed({ organization, reason, isMember }: PageProps) {
    return (
        <div className="mbook">
            <Head title={`${t('Prendre rendez-vous')} · ${organization.name}`} />

            <div className="mbook-done">
                <span className="mbook-badge off" aria-hidden="true">
                    ⏳
                </span>
                <h1>{organization.name}</h1>
                <p className="mbook-muted">{t('La prise de rendez-vous en ligne n’est pas encore disponible. Contactez directement l’établissement.')}</p>

                {isMember && (
                    <div className="mbook-recap" style={{ display: 'block' }}>
                        <b>{t('Pour ouvrir cette page')}</b>
                        {reason === 'closed' ? (
                            <p className="mbook-muted" style={{ margin: '6px 0 0' }}>
                                {t('Allez dans Paramètres › Réservation en ligne, cochez « Page de réservation ouverte » puis enregistrez. Vérifiez aussi les horaires de chaque établissement.')}
                            </p>
                        ) : (
                            <p className="mbook-muted" style={{ margin: '6px 0 0' }}>
                                {t('La page est ouverte mais aucune prestation n’est réservable : ajoutez vos prestations dans Ventes › Catalogue (case « Réservable en ligne »).')}
                            </p>
                        )}
                        <Link className="mbook-link" href={reason === 'closed' ? '/settings/booking' : '/catalog'}>
                            {reason === 'closed' ? t('Ouvrir les réglages') : t('Ouvrir le catalogue')}
                        </Link>
                    </div>
                )}
            </div>

            <footer className="mbook-foot">
                <MenentiaSymbol className="h-4 w-4" /> {t(`Réservation par ${brandLabel()}`)}
            </footer>
        </div>
    );
}
