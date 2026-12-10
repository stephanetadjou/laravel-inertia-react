import { brandLabel } from '@/components/common/MenentiaLogo';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

import Button from '../../components/ui/button/Button';
import MenentiaLogo from '../../components/common/MenentiaLogo';
import { locale, t } from '../../lib/i18n';

type Field = 'organization_name' | 'sector' | 'store_name' | 'name' | 'email' | 'password' | 'password_confirmation';

interface Sector {
    key: string;
    label: string;
    description: string;
    modules: string[];
    module_labels: string[];
}

interface Family {
    key: string;
    label: string;
    sector: string;
    metiers: { label: string; name?: string; sector: string }[];
}

interface RegisterProps {
    sectors: Sector[];
    families: Family[];
    /** Venue du créateur de carte du site (?offre=carte) : champs préremplis. */
    prefill?: { name: string; organization_name: string; email: string; offer: string } | null;
    [key: string]: unknown;
}

interface RegisterForm {
    organization_name: string;
    sector: string;
    activity: string;
    store_name: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    ai_agents: boolean;
}

// Ce que chaque secteur gagne avec ClientlyX : affiché quand on ouvre la carte (flèche).
const BENEFITS: Record<string, { resource: string; points: string[] }> = {
    beaute: {
        resource: 'Remplir les créneaux de vos intervenantes',
        points: [
            'Rappel WhatsApp la veille, moins de rendez-vous oubliés',
            'Les clientes qui dépassent leur délai habituel sont relancées, message prêt',
            'Réservation en ligne : vos clientes choisissent elles-mêmes un créneau libre',
        ],
    },
    sante: {
        resource: 'Remplir l’agenda de vos praticiens',
        points: [
            'Rappel WhatsApp la veille avec confirmation : moins de patients absents',
            'Rappel du contrôle (détartrage, suivi) au bon moment, message prêt',
            'Fiche de chaque patient, personnes suivies pour un parent',
        ],
    },
    optique: {
        resource: 'Remplir l’agenda des examens de vue',
        points: [
            'Examen de vue, ordonnance puis devis lunettes accepté sur WhatsApp',
            'Montures et verres en stock : alerte avant la rupture',
            'Rappel du contrôle annuel au bon moment, message prêt',
        ],
    },
    technique: {
        resource: 'Occuper l’atelier et vos mécaniciens',
        points: [
            'Rendez-vous atelier et rappel du prochain entretien (vidange, révision)',
            'Devis relancés à J+3, demandes de devis suivies par étapes',
            'Message « véhicule prêt » et historique de chaque client',
        ],
    },
    sport: {
        resource: 'Garder vos abonnés actifs, chaque semaine',
        points: [
            'Chaque membre suivi : moins de 2 venues par semaine = alerte de décrochage',
            'Abonnements, échéances et relances de paiement suivis',
            'Appel et absences : les membres qui décrochent sont repérés',
        ],
    },
    formation: {
        resource: 'Remplir chaque session et chaque salle',
        points: [
            'Heures, progression et examens de chaque apprenant',
            'Formation payée en plusieurs fois, tranches relancées',
            'Alerte de décrochage avant l’abandon',
        ],
    },
    vehicules: {
        resource: 'Toujours une voiture prête, aucune qui dort au parking',
        points: [
            'Planning de la flotte, contrats courte et longue durée, avec ou sans chauffeur',
            'Alerte quand il reste moins de 2 véhicules libres, ou qu’un véhicule ne sort plus',
            'Entretien, assurance, visite technique et véhicules à vendre suivis',
        ],
    },
    pro: {
        resource: 'Bien répartir les heures de votre équipe',
        points: [
            'Prospects suivis par étapes, relance du devis à J+3',
            'Commerciaux, objectifs et résultats sans Excel',
            'Aucune demande WhatsApp perdue',
        ],
    },
    immobilier: {
        resource: 'Transformer chaque visite en mandat ou en vente',
        points: [
            'Prospects suivis par étape, de la demande à la signature',
            'Visites dans l’agenda, rappel WhatsApp la veille',
            'Devis et relances au bon moment, message prêt',
        ],
    },
    commerce: {
        resource: 'Comprendre vos clients à partir de vos ventes',
        points: [
            'Import régulier des ventes de votre logiciel, chaque vente rattachée au client',
            'Segments RFM, clients à risque et analyse par famille',
            'Relances et campagnes WhatsApp ciblées',
        ],
    },
};

const STEP2_FIELDS: Field[] = ['organization_name', 'store_name', 'name', 'email', 'password', 'password_confirmation'];

const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-800 focus:border-brand-300 focus:outline-hidden dark:border-gray-700 dark:bg-white/[0.03] dark:text-white/90';

function Arrow({ open }: { open: boolean }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

export default function Register() {
    const { sectors, families, prefill, app_brand } = usePage<RegisterProps>().props;
    // Venu de Belyah : seulement les métiers de la marketplace (beauté, bien-être, sport).
    const belyah = app_brand === 'belyah';
    const BELYAH_KEYS = ['beaute', 'sante', 'sport', 'image'];
    const { data, setData, post, processing, errors } = useForm<RegisterForm>({
        organization_name: prefill?.organization_name ?? '',
        sector: '',
        activity: '',
        store_name: prefill?.organization_name ?? '',
        name: prefill?.name ?? '',
        email: prefill?.email ?? '',
        password: '',
        password_confirmation: '',
        ai_agents: false,
    });
    const [step, setStep] = useState<1 | 2>(1);
    const [family, setFamily] = useState<Family | null>(null);
    const [localErrors, setLocalErrors] = useState<Partial<Record<Field, string>>>({});

    // Un seul choix : le secteur prépare modules, étapes de suivi et réponses automatiques.
    const sector = sectors.find((s) => s.key === data.sector);
    const shown = sector;
    const pickFamily = (f: Family) => {
        setFamily(f);
        setData((d) => ({ ...d, sector: f.metiers.length ? '' : f.sector, activity: f.metiers.length ? '' : f.label }));
    };

    // Étape 1 → 2 : le secteur est choisi.
    const next: FormEventHandler = (e) => {
        e.preventDefault();
        if (sector) setStep(2);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        const missing: Partial<Record<Field, string>> = {};
        STEP2_FIELDS.forEach((f) => {
            if (!data[f].trim()) missing[f] = t('Ce champ est obligatoire.');
        });
        if (data.password && data.password !== data.password_confirmation) {
            missing.password_confirmation = t('Les deux mots de passe ne correspondent pas.');
        }
        setLocalErrors(missing);
        if (Object.keys(missing).length > 0) return;

        post('/register', {
            // Secteur refusé : retour à la première étape.
            onError: (errs) => {
                if ('sector' in errs) setStep(1);
            },
        });
    };

    const field = (id: Field, label: string, type = 'text', hint?: string) => {
        const error = errors[id] ?? localErrors[id];
        return (
            <div>
                <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
                <input id={id} type={type} value={data[id]} onChange={(e) => setData(id, e.target.value)} className={inputClass} />
                {hint && !error && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
                {error && <p className="mt-1.5 text-sm text-error-500">{error}</p>}
            </div>
        );
    };

    const header = (title: string, lead: string) => (
        <div className="mb-6">
            <div className="mb-5 lg:hidden">
                <MenentiaLogo symbolClassName="h-9 w-9" wordmarkClassName="text-2xl" />
            </div>
            <p className="mb-2 text-xs font-semibold text-brand-text">{t('Étape :n sur 2', { n: step })}</p>
            <h1 className="text-xl font-bold text-ink-strong dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{lead}</p>
            {prefill?.offer === 'carte' && (
                <p className="mt-4 max-w-md rounded-lg bg-[#FFF4E6] px-4 py-2 text-sm font-medium text-[#B8460A]">{t('Votre carte digitale gratuite sera créée avec les informations saisies, juste après l’inscription.')}</p>
            )}
            {prefill?.offer === 'devis' && (
                <p className="mt-4 max-w-md rounded-lg bg-[#FFF4E6] px-4 py-2 text-sm font-medium text-[#B8460A]">{t('Devis express : 3 devis gratuits par mois.')}</p>
            )}
        </div>
    );

    return (
        <>
            <Head title={t('Créer un compte entreprise')} />

            <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dark:bg-gray-900">
                <aside className={`relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col xl:p-14 ${belyah ? 'bg-[#0F3D3E]' : 'bg-[#2B1A3D]'}`}>
                    <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/5" />
                    <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />
                    <MenentiaLogo onDark symbolClassName="h-10 w-10" wordmarkClassName="text-[28px]" />
                    <div className="relative mt-auto mb-auto py-10">
                        <h2 className="text-3xl leading-tight font-bold xl:text-4xl">
                            {belyah ? t('Le logiciel des pros de la beauté, du bien-être, du sport et de l’image.') : t('Mieux connaître vos clients, mieux leur parler, faire grandir votre activité.')}
                        </h2>
                        <p className="mt-4 text-base text-white/75">
                            {belyah
                                ? t('Votre vitrine sur Belyah, vos rendez-vous, vos clientes et WhatsApp au même endroit.')
                                : t('Le CRM WhatsApp des PME africaines : clients, rendez-vous, ventes et relances.')}
                        </p>
                        <ul className="mt-8 space-y-4 text-[15px]">
                            {[
                                ['📅', t('Agenda et réservation en ligne, rappel WhatsApp la veille')],
                                ['👥', t('Une fiche par client : visites, achats, habitudes')],
                                ['🔔', t('Les clients à relancer chaque jour, message prêt')],
                                ['📊', t('Le rapport du soir : chiffre, rendez-vous, nouveaux clients')],
                            ].map(([icon, text]) => (
                                <li key={text} className="flex items-start gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lg">{icon}</span>
                                    <span className="pt-1.5 text-white/90">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <ol className="relative space-y-3 border-t border-white/15 pt-6 text-sm">
                        {[t('Votre activité et votre métier'), t('Votre entreprise et votre accès'), t('C’est prêt : tout est déjà réglé')].map((label, i) => {
                            const n = i + 1;
                            const done = n < step;
                            const current = n === step;
                            return (
                                <li key={label} className={`flex items-center gap-3 ${current ? 'font-semibold text-white' : 'text-white/60'}`}>
                                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${current ? (belyah ? 'bg-[#E8C07D] text-[#0F3D3E]' : 'bg-white text-[#2B1A3D]') : done ? 'bg-white/25' : 'border border-white/30'}`}>{done ? '✓' : n}</span>
                                    {label}
                                </li>
                            );
                        })}
                    </ol>
                </aside>

                <main className="flex items-center justify-center px-5 py-10 sm:px-10 xl:px-16">
                {step === 1 ? (
                    <div className="w-full max-w-3xl">
                        {header(t('Créer un compte entreprise'), t(`Choisissez votre activité puis votre métier : ${brandLabel()} se règle tout seul.`))}

                        <form onSubmit={next} className="space-y-6">
                            {[
                                { title: t('Beauté, bien-être, sport et image'), keys: BELYAH_KEYS, big: true },
                                ...(belyah ? [] : [{ title: t('Autres établissements de services'), keys: families.map((f) => f.key).filter((k) => !BELYAH_KEYS.includes(k)), big: false }]),
                            ].map((group) => (
                                <div key={group.title}>
                                    <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">{group.title}</p>
                                    <div role="radiogroup" aria-label={group.title} className={`grid gap-2.5 ${group.big ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'}`}>
                                        {families
                                            .filter((f) => group.keys.includes(f.key))
                                            .map((f) => {
                                                const on = family?.key === f.key;
                                                return (
                                                    <button
                                                        key={f.key}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={on}
                                                        onClick={() => pickFamily(f)}
                                                        className={`rounded-xl border text-left font-semibold transition-colors ${group.big ? 'px-4 py-4 text-[15px]' : 'px-3 py-2.5 text-[13px]'} ${
                                                            on ? 'border-brand-500 bg-brand-50 text-ink-strong ring-1 ring-brand-500 dark:bg-white/10 dark:text-white' : 'border-gray-200 text-gray-800 hover:border-gray-300 dark:border-gray-700 dark:text-white/90'
                                                        } ${f.metiers.length === 0 ? 'border-dashed' : ''}`}
                                                    >
                                                        {f.label}
                                                    </button>
                                                );
                                            })}
                                    </div>
                                </div>
                            ))}

                            {family && family.metiers.length > 0 && (
                                <div>
                                    <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">{t('Votre métier')}</p>
                                    <div role="radiogroup" aria-label={t('Métier')} className="flex flex-wrap gap-2">
                                        {family.metiers.map((m) => {
                                            const on = data.activity === m.label;
                                            return (
                                                <button
                                                    key={m.label}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={on}
                                                    onClick={() => setData((d) => ({ ...d, sector: m.sector, activity: m.label }))}
                                                    className={`rounded-full border px-3.5 py-1.5 text-sm ${on ? 'border-brand-500 bg-brand-500 text-white' : 'border-gray-200 text-gray-700 hover:border-brand-300 dark:border-gray-700 dark:text-gray-300'}`}
                                                >
                                                    {m.name ?? m.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {shown && BENEFITS[shown.key] && (
                                <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-5 dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold text-brand-text">{t(`:sector : ce que ${brandLabel()} vous apporte`, { sector: shown.label })}</p>
                                    <p className="mt-1 text-base font-bold text-ink-strong dark:text-white">{t(BENEFITS[shown.key].resource)}</p>
                                    <ul className="mt-3 grid gap-2 text-sm text-gray-700 dark:text-gray-300">
                                        {BENEFITS[shown.key].points.map((p) => (
                                            <li key={p} className="flex gap-2">
                                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                                                {t(p)}
                                            </li>
                                        ))}
                                    </ul>
                                    {shown.module_labels.length > 0 && (
                                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                                            {t('Prêt à l’emploi : :modules. Tout reste modifiable dans Paramètres › Modules.', { modules: shown.module_labels.join(', ') })}
                                        </p>
                                    )}
                                </div>
                            )}

                            {errors.sector && <p className="text-sm text-error-500">{t('Choisissez votre activité et votre métier.')}</p>}

                            <div className="flex flex-col gap-4 border-t border-gray-100 pt-5 2xl:flex-row 2xl:items-center 2xl:justify-between dark:border-gray-800">
                                {belyah ? <span /> : (
                                <label className="flex cursor-pointer items-start gap-3 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={data.ai_agents}
                                        onChange={(e) => setData('ai_agents', e.target.checked)}
                                        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-500"
                                    />
                                    <span>
                                        <span className="block font-semibold text-gray-800 dark:text-white/90">{t('Activer les Agents IA')}</span>
                                        <span className="block text-xs leading-snug text-gray-500 dark:text-gray-400">
                                            {t('Un assistant répond à vos clients sur WhatsApp, 24 h/24, et passe la main à votre équipe si besoin.')}
                                        </span>
                                    </span>
                                </label>
                                )}
                                <div className="flex shrink-0 items-center justify-end gap-4">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                        {t('Déjà un compte ?')}{' '}
                                        <Link href={typeof window !== "undefined" && window.location.search.includes("marque=belyah") ? "/login?marque=belyah" : "/login"} className="font-medium text-brand-text hover:underline">
                                            {t('Se connecter')}
                                        </Link>
                                    </span>
                                    <Button disabled={!sector}>{t('Continuer')}</Button>
                                    <span className="text-xs text-gray-400">
                                        <a href="?lang=fr" className={locale() === 'fr' ? 'font-bold text-gray-700' : 'hover:underline'}>FR</a> |{' '}
                                        <a href="?lang=en" className={locale() === 'en' ? 'font-bold text-gray-700' : 'hover:underline'}>EN</a>
                                    </span>
                                </div>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="w-full max-w-lg">
                        {header(t('Votre entreprise et votre accès'), t('Activité : :activity. Il reste à créer votre compte.', { activity: data.activity || sector?.label || '' }))}

                        <form onSubmit={submit} className="space-y-5" noValidate>
                            <fieldset className="space-y-4">
                                <legend className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">{t('Entreprise')}</legend>
                                {field('organization_name', t("Nom de l'entreprise"))}
                                {field('store_name', t('Premier établissement'), 'text', t('Vous pourrez en ajouter d’autres plus tard.'))}
                            </fieldset>

                            <fieldset className="space-y-4">
                                <legend className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">{t('Votre compte')}</legend>
                                {field('name', t('Nom complet'))}
                                {field('email', 'Email', 'email')}
                                {field('password', t('Mot de passe'), 'password')}
                                {field('password_confirmation', t('Confirmer le mot de passe'), 'password')}
                            </fieldset>

                            <div className="flex gap-3">
                                <button type="button" onClick={() => setStep(1)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300">
                                    {t('Retour')}
                                </button>
                                <Button className="flex-1 justify-center" disabled={processing}>
                                    {processing ? t('Création...') : t('Créer mon compte')}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
                </main>
            </div>
        </>
    );
}
