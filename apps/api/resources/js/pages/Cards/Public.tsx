import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

import { MenentiaSymbol } from '../../components/common/MenentiaLogo';
import CardQr from './CardQr';
import { SocialLink, SocialRow } from './SocialIcon';
import { t } from '../../lib/i18n';

/*
 * Page publique d'une carte digitale (/c/{slug}), pensée pour le téléphone :
 * WhatsApp, appel, enregistrement du contact, prise de RDV, formulaire de
 * contact. Chaque clic est compté (statistiques de la carte).
 */

interface PublicCard {
    slug: string;
    url: string;
    name: string;
    job_title: string | null;
    company: string;
    phone: string | null;
    whatsapp: string | null;
    email: string | null;
    website: string | null;
    socials: SocialLink[];
    address: string | null;
    bio: string | null;
    color: string;
    photo_url: string | null;
    booking_url: string | null;
}

interface PageProps {
    card: PublicCard;
    branding: boolean;
    signupUrl: string;
    brand?: 'belya' | 'clientlyx';
    belyaUrl?: string;
    flash?: { success?: string | null };
    [key: string]: unknown;
}

const initials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');

function track(slug: string, type: 'whatsapp' | 'call' | 'booking' | 'social') {
    try {
        const body = new Blob([JSON.stringify({ type })], { type: 'application/json' });
        if (!navigator.sendBeacon?.(`/c/${slug}/clic`, body)) {
            fetch(`/c/${slug}/clic`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ type }), keepalive: true });
        }
    } catch {
        // Statistique perdue : sans conséquence pour le visiteur.
    }
}

/** Logo Belya : B azur à deux feuilles jaunes sur bleu nuit. */
function BelyaMark({ className = 'h-6 w-6' }: { className?: string }) {
    return (
        <svg viewBox="0 0 80 80" className={`shrink-0 ${className}`} aria-hidden="true">
            <rect width="80" height="80" rx="18" fill="#0F3D3E" />
            <path fillRule="evenodd" fill="#16807A" transform="translate(10 6)" d="M12 14h27a13 13 0 0 1 9 22.4A14.5 14.5 0 0 1 41 64H12v-5h5V19h-5zM26 19v15h12a7.5 7.5 0 0 0 0-15zM26 39v20h14a10 10 0 0 0 0-20z" />
            <path transform="translate(1 5)" d="M23 23c-5-8-2-16 5-19 1 8-1 14-5 19z" fill="#E8C07D" />
            <path transform="translate(1 5)" d="M23 23c-8-3-14 0-16 6 7 2 12 0 16-6z" fill="#E8C07D" fillOpacity="0.75" />
        </svg>
    );
}

export default function CardPublic() {
    const { card: raw, branding, signupUrl, flash, brand, belyaUrl } = usePage<PageProps>().props;
    // Pros du bien-être : carte aux couleurs de Belya (azur, bleu nuit, soleil).
    const belya = brand === 'belya';
    const card = belya ? { ...raw, color: '#16807A' } : raw;
    const ink = belya ? '#0F3D3E' : '#2B1A3D';
    const [showContact, setShowContact] = useState(false);
    const [showQr, setShowQr] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', phone: '', message: '', consent: false, site_web: '' });
    const waText = encodeURIComponent(`Bonjour ${card.name}, je vous contacte depuis votre carte digitale.`);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/c/${card.slug}/contact`, { preserveScroll: true, onSuccess: () => reset() });
    };

    const btn = 'inline-flex h-12 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition active:scale-[.98]';
    const input = 'h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-[16px] text-gray-900 focus:border-gray-500 focus:outline-none';

    return (
        <>
            <Head title={`${card.name}${card.company ? ` · ${card.company}` : ''}`} />
            <div className={`min-h-screen px-4 py-6 sm:py-10 ${belya ? 'bg-[#EEF6F4]' : 'bg-[#F5F3F7]'}`}>
                <main className="mx-auto w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-xl" style={{ ['--ink' as string]: ink }}>
                    <div className="relative h-32" style={{ background: belya ? 'radial-gradient(80% 120% at 90% 0%, rgba(232,192,125,.35), transparent 60%), linear-gradient(135deg, #0F3D3E, #16807A)' : `linear-gradient(135deg, ${card.color}, ${card.color}bb)` }}>
                        {belya && (
                            <a href={belyaUrl || '#'} className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/15 py-1 pl-1 pr-3 text-[13px] font-extrabold text-white backdrop-blur">
                                <BelyaMark className="h-6 w-6" />
                                <span>Bel<span className="text-[#E8C07D]">y</span>a</span>
                            </a>
                        )}
                    </div>
                    <div className="-mt-14 flex flex-col items-center px-6 pb-6 text-center">
                        <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-4 border-white text-3xl font-bold text-white shadow-md" style={{ background: card.color }}>
                            {card.photo_url ? <img src={card.photo_url} alt={card.name} className="h-full w-full object-cover" /> : initials(card.name)}
                        </div>
                        <h1 className="mt-3 text-2xl font-bold leading-tight text-[var(--ink)]">{card.name}</h1>
                        {card.job_title && <p className="text-[15px] text-gray-600">{card.job_title}</p>}
                        <p className="text-[15px] font-semibold" style={{ color: card.color }}>
                            {card.company}
                        </p>
                        {card.bio && <p className="mt-3 text-[15px] leading-relaxed text-gray-600">{card.bio}</p>}

                        {flash?.success && <p className="mt-4 w-full rounded-xl bg-green-50 px-4 py-3 text-[15px] font-medium text-green-800">{flash.success}</p>}

                        <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                            {card.whatsapp && (
                                <a href={`https://wa.me/${card.whatsapp}?text=${waText}`} onClick={() => track(card.slug, 'whatsapp')} className={`${btn} bg-[#25D366] text-white`} target="_blank" rel="noreferrer">
                                    WhatsApp
                                </a>
                            )}
                            {card.phone && (
                                <a href={`tel:${card.phone}`} onClick={() => track(card.slug, 'call')} className={`${btn} text-white`} style={{ background: card.color }}>
                                    {t('Appeler')}
                                </a>
                            )}
                            <a href={`/c/${card.slug}/vcard`} className={`${btn} border border-gray-300 text-[var(--ink)]`}>
                                {t('Enregistrer le contact')}
                            </a>
                            {card.booking_url ? (
                                <a href={card.booking_url} onClick={() => track(card.slug, 'booking')} className={`${btn} border border-gray-300 text-[var(--ink)]`}>
                                    {t('Prendre RDV')}
                                </a>
                            ) : (
                                <button type="button" onClick={() => setShowContact(true)} className={`${btn} border border-gray-300 text-[var(--ink)]`}>
                                    {t('Être rappelé')}
                                </button>
                            )}
                        </div>

                        {card.socials.length > 0 && (
                            <div className="mt-5">
                                <SocialRow links={card.socials} color={card.color} onClick={() => track(card.slug, 'social')} />
                            </div>
                        )}

                        <ul className="mt-5 w-full space-y-2 rounded-2xl bg-[#FAFAF9] p-4 text-left text-[15px] text-gray-800">
                            {card.phone && <li className="break-all">📞 {card.phone}</li>}
                            {card.email && (
                                <li className="break-all">
                                    ✉️{' '}
                                    <a href={`mailto:${card.email}`} className="underline-offset-2 hover:underline">
                                        {card.email}
                                    </a>
                                </li>
                            )}
                            {card.website && (
                                <li className="break-all">
                                    🌐{' '}
                                    <a href={card.website} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                                        {card.website.replace(/^https?:\/\//, '')}
                                    </a>
                                </li>
                            )}
                            {card.address && <li>📍 {card.address}</li>}
                        </ul>

                        {showContact || errors.name || errors.phone ? (
                            <form onSubmit={submit} className="mt-5 w-full space-y-3 text-left">
                                <p className="text-lg font-bold text-[var(--ink)]">{t('Laissez vos coordonnées')}</p>
                                <input className={input} placeholder={t('Votre nom')} value={data.name} onChange={(e) => setData('name', e.target.value)} autoComplete="name" required />
                                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                                <input className={input} placeholder={t('Votre numéro WhatsApp')} type="tel" inputMode="tel" value={data.phone} onChange={(e) => setData('phone', e.target.value)} autoComplete="tel" required />
                                {errors.phone && <p className="text-sm text-red-600">{errors.phone}</p>}
                                <textarea className={`${input} h-24 py-3`} placeholder={t('Votre message (facultatif)')} value={data.message} onChange={(e) => setData('message', e.target.value)} />
                                <input type="text" name="site_web" value={data.site_web} onChange={(e) => setData('site_web', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                                <label className="flex items-start gap-2 text-sm text-gray-600">
                                    <input type="checkbox" className="mt-1" checked={data.consent} onChange={(e) => setData('consent', e.target.checked)} />
                                    {t('J’accepte de recevoir des messages WhatsApp de :name.', { name: card.company ?? card.name })}
                                </label>
                                <button type="submit" disabled={processing} className={`${btn} w-full text-white`} style={{ background: card.color }}>
                                    {processing ? t('Envoi…') : t('Envoyer')}
                                </button>
                            </form>
                        ) : (
                            <button type="button" onClick={() => setShowContact(true)} className="mt-5 text-[15px] font-semibold underline-offset-4 hover:underline" style={{ color: card.color }}>
                                {t('Laisser mes coordonnées')}
                            </button>
                        )}

                        <div className="mt-6 w-full border-t border-gray-100 pt-5">
                            {showQr ? (
                                <div className="flex flex-col items-center gap-2">
                                    <CardQr value={`${card.url}?src=qr`} className="h-44 w-44" />
                                    <p className="text-sm text-gray-500">{t('Faites scanner ce code pour partager la carte.')}</p>
                                </div>
                            ) : (
                                <button type="button" onClick={() => setShowQr(true)} className="text-sm font-semibold text-gray-600 underline-offset-4 hover:underline">
                                    {t('Afficher le QR code pour partager')}
                                </button>
                            )}
                        </div>
                    </div>
                </main>
                {belya && (
                    <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[13px] text-gray-500">
                        <BelyaMark className="h-4 w-4" />
                        {t('Retrouvez-moi sur')}{' '}
                        <a href={belyaUrl || '#'} className="font-extrabold text-[#0F3D3E]">
                            <span>Bel<span className="text-[#16807A]">y</span>a</span>
                        </a>
                        · {t('les pros du bien-être près de chez vous')}
                    </p>
                )}
                {branding && !belya && (
                    <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[13px] text-gray-500">
                        <MenentiaSymbol className="h-4 w-4" />
                        {t('Créé avec')}{' '}
                        <a href={signupUrl} className="font-extrabold text-[var(--color-ink-strong)]">
                            Cliently<span className="text-[var(--color-brand)]">X</span>
                        </a>{' '}
                        · {t('Créez votre carte gratuite')}
                    </p>
                )}
            </div>
        </>
    );
}
