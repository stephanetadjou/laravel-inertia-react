import { router, useForm, usePage } from '@inertiajs/react';

import { Page, Panel } from '../../components/page/Page';
import ShareLink from '../../components/share/ShareLink';
import AppLayout from '../../layout/AppLayout';

/* Paramètres › Ma page en ligne : les choix « Que souhaitez-vous ? » et le partage du lien. */

interface Props {
    enabled: boolean;
    available: { key: string; label: string; sub: string; stage_label: string }[];
    selected: string[];
    url: string;
    rideUrl: string | null;
    name: string;
    marketplace: {
        listed: boolean;
        slogan: string;
        description: string;
        problem: string;
        logo_url: string | null;
        items: { id: number; name: string; type: string; image_url: string | null }[];
        events: { id: number; title: string; starts_at: string; venue: string | null; city: string | null; price: number | null; capacity: number | null; places_left: number | null; registrations: { id: number; name: string; phone: string; seats: number }[] }[];
        stats: { view: number; whatsapp: number; booking: number; contact: number };
        deals: { id: number; title: string; price: number | null; old_price: number | null; starts_on: string; ends_on: string; item: string | null; views: number; skips: number; opens: number; saves: number }[];
        country: string;
        countries: Record<string, string>;
        cities: string[];
        url: string;
    };
    [key: string]: unknown;
}

function OnlinePageSettings() {
    const { enabled, available, selected, url, rideUrl, name, marketplace } = usePage<Props>().props;
    const vitrine = useForm<{ listed: boolean; slogan: string; description: string; problem: string; country: string; logo: File | null }>({
        listed: marketplace.listed,
        slogan: marketplace.slogan,
        description: marketplace.description,
        problem: marketplace.problem,
        country: marketplace.country,
        logo: null,
    });
    const today = new Date().toISOString().slice(0, 10);
    const ev = useForm<{ title: string; description: string; starts_at: string; venue: string; city: string; price: string; capacity: string; image: File | null }>({ title: '', description: '', starts_at: '', venue: '', city: marketplace.cities[0] ?? '', price: '', capacity: '', image: null });
    // Bon plan suggéré par « Ma vitrine » (bouton Modifier) : le formulaire arrive prérempli.
    const prefill = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const deal = useForm({
        title: prefill.get('bp_title') ?? '',
        description: prefill.get('bp_description') ?? '',
        catalog_item_id: prefill.get('bp_item') ?? '',
        price: prefill.get('bp_price') ?? '',
        old_price: prefill.get('bp_old_price') ?? '',
        starts_on: today,
        ends_on: prefill.get('bp_ends_on') ?? today,
    });
    const uploadPhoto = (id: number, file: File | null) => router.post(`/settings/marketplace/items/${id}/photo`, { photo: file }, { forceFormData: true, preserveScroll: true });
    const { data, setData, put, processing } = useForm({ enabled, choices: selected });
    const toggle = (key: string) => setData('choices', data.choices.includes(key) ? data.choices.filter((k) => k !== key) : [...data.choices, key]);

    return (
        <Page title="Ma page en ligne" subtitle="Le lien que vos clients ouvrent depuis WhatsApp, vos statuts, vos réseaux sociaux ou votre carte digitale">
            <Panel title="Partager mon lien">
                <div className="space-y-5">
                    <ShareLink url={url} label="Lien de votre entreprise" message={`Bonjour ! Réservez ou posez votre question à ${name} ici :`} filename="lien-entreprise.png" />
                    {rideUrl && <ShareLink url={rideUrl} label="Lien des courses et transferts" message={`Besoin d’une course ou d’un transfert ? ${name} :`} filename="lien-courses.png" />}
                </div>
            </Panel>
            <Panel title="Que souhaitez-vous ?" sub="Les choix proposés à vos clients, selon leur étape (découverte, intéressé, rendez-vous ou essai, commande)">
                <form
                    className="space-y-4 text-sm"
                    onSubmit={(e) => {
                        e.preventDefault();
                        put('/settings/online-page', { preserveScroll: true });
                    }}
                >
                    <label className="flex items-center gap-2 font-medium">
                        <input type="checkbox" checked={data.enabled} onChange={(e) => setData('enabled', e.target.checked)} />
                        Afficher « Que souhaitez-vous ? » en page d’accueil du lien (sinon, le lien ouvre directement la prise de rendez-vous)
                    </label>
                    <div className="grid gap-2 sm:grid-cols-2">
                        {available.map((c) => (
                            <label key={c.key} className={`flex items-start gap-2 rounded-xl border p-3 ${data.choices.includes(c.key) ? 'border-brand-300 bg-brand-50' : 'border-gray-200'}`}>
                                <input type="checkbox" className="mt-1" checked={data.choices.includes(c.key)} onChange={() => toggle(c.key)} />
                                <span>
                                    <b className="block">{c.label}</b>
                                    <span className="text-xs text-gray-500">
                                        {c.sub} · étape {c.stage_label}
                                    </span>
                                </span>
                            </label>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500">Chaque demande crée la fiche client (source « Lien en ligne ») et une tâche dans « À faire ». Avec une carte digitale, la demande est attribuée au collaborateur de la carte.</p>
                    <button type="submit" className="mdash-btn brand" disabled={processing}>
                        Enregistrer
                    </button>
                </form>
            </Panel>
            <div id="vitrine" />
            <Panel title="Ma vitrine : résultats des 30 derniers jours" sub="Ce que Belyah vous apporte. Partagez votre lien et imprimez votre affiche pour être vu davantage.">
                <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                    {[
                        ['Fiche vue', marketplace.stats.view],
                        ['Clics WhatsApp', marketplace.stats.whatsapp],
                        ['Clics réservation', marketplace.stats.booking],
                        ['Demandes reçues', marketplace.stats.contact],
                    ].map(([label, n]) => (
                        <div key={label} className="rounded-xl border border-gray-200 p-3">
                            <b className="block text-2xl">{n}</b>
                            <span className="text-xs text-gray-500">{label}</span>
                        </div>
                    ))}
                </div>
                <div className="mt-4 space-y-3">
                    {/* Belyah Pro : un seul lien, celui de « Partager mon lien » (la vitrine). */}
                    {url !== marketplace.url && <ShareLink url={marketplace.url} label="Lien de votre vitrine Belyah" message={`Retrouvez ${name} sur Belyah : prestations, bons plans et réservation en ligne`} filename="vitrine-connectlyx.png" />}
                    <a href="/settings/marketplace/affiche" target="_blank" rel="noreferrer" className="mdash-btn">
                        Imprimer mon affiche QR (A4)
                    </a>
                </div>
            </Panel>
            <Panel title="Ma vitrine sur Belyah" sub="Votre page d’entreprise sur Belyah : vos clients vous trouvent par pays, ville et activité, vous écrivent et réservent en ligne">
                <form
                    className="space-y-4 text-sm"
                    onSubmit={(e) => {
                        e.preventDefault();
                        vitrine.post('/settings/marketplace', { forceFormData: true, preserveScroll: true, onSuccess: () => vitrine.setData('logo', null) });
                    }}
                >
                    <div className="flex items-center gap-4">
                        {marketplace.logo_url ? (
                            <img src={marketplace.logo_url} alt="" className="h-20 w-20 rounded-2xl border border-gray-200 object-cover" />
                        ) : (
                            <span className="grid h-20 w-20 place-items-center rounded-2xl bg-gray-100 text-xs text-gray-400">Aucune image</span>
                        )}
                        <label className="block">
                            <span className="font-medium">Image de profil (logo ou photo, 3 Mo maximum)</span>
                            <input type="file" accept="image/*" className="mt-1 block text-xs" onChange={(e) => vitrine.setData('logo', e.target.files?.[0] ?? null)} />
                            {vitrine.errors.logo && <span className="text-xs text-red-600">{vitrine.errors.logo}</span>}
                        </label>
                    </div>
                    <VitrineField label="Slogan (120 caractères)" error={vitrine.errors.slogan}>
                        <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={120} value={vitrine.data.slogan} onChange={(e) => vitrine.setData('slogan', e.target.value)} placeholder="Ex. : Votre beauté, notre savoir-faire depuis 2015" />
                    </VitrineField>
                    <VitrineField label="Le problème que vous résolvez pour vos clients" error={vitrine.errors.problem}>
                        <textarea className="w-full rounded-xl border border-gray-200 p-3" rows={3} maxLength={600} value={vitrine.data.problem} onChange={(e) => vitrine.setData('problem', e.target.value)} placeholder="Ex. : Plus besoin d’attendre des heures au salon : vous réservez votre créneau et on vous rappelle la veille." />
                    </VitrineField>
                    <VitrineField label="Présentation (qui vous êtes, ce qui vous distingue)" error={vitrine.errors.description}>
                        <textarea className="w-full rounded-xl border border-gray-200 p-3" rows={4} maxLength={600} value={vitrine.data.description} onChange={(e) => vitrine.setData('description', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Pays">
                        <select className="block rounded-xl border border-gray-200 p-2" value={vitrine.data.country} onChange={(e) => vitrine.setData('country', e.target.value)}>
                            {Object.entries(marketplace.countries).map(([code, label]) => (
                                <option key={code} value={code}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </VitrineField>
                    <p className="text-xs text-gray-500">
                        Villes affichées : {marketplace.cities.length ? marketplace.cities.join(', ') : 'aucune (renseignez la ville de vos établissements)'}. Prestations, prix et réservation en ligne viennent de votre catalogue et de vos réglages de réservation.
                    </p>
                    <label className="flex items-center gap-2 font-medium">
                        <input type="checkbox" checked={vitrine.data.listed} onChange={(e) => vitrine.setData('listed', e.target.checked)} />
                        Afficher mon entreprise sur Belyah
                    </label>
                    {marketplace.listed && (
                        <p className="text-xs">
                            Votre vitrine :{' '}
                            <a href={marketplace.url} target="_blank" rel="noreferrer" className="underline">
                                {marketplace.url}
                            </a>
                        </p>
                    )}
                    <button type="submit" className="mdash-btn brand" disabled={vitrine.processing}>
                        Enregistrer ma vitrine
                    </button>
                </form>
            </Panel>
            <Panel title="Mes événements" sub="Atelier, soirée, journée portes ouvertes, tournoi… Publiez-le sur Belyah : le public s’inscrit en ligne et vous suivez vos inscrits ici.">
                <form
                    className="grid gap-3 text-sm sm:grid-cols-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        ev.post('/settings/marketplace/events', { forceFormData: true, preserveScroll: true, onSuccess: () => ev.reset() });
                    }}
                >
                    <VitrineField label="Titre" error={ev.errors.title}>
                        <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={120} value={ev.data.title} onChange={(e) => ev.setData('title', e.target.value)} placeholder="Ex. : Journée beauté portes ouvertes" />
                    </VitrineField>
                    <VitrineField label="Date et heure" error={ev.errors.starts_at}>
                        <input type="datetime-local" className="w-full rounded-xl border border-gray-200 p-2" value={ev.data.starts_at} onChange={(e) => ev.setData('starts_at', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Lieu" error={ev.errors.venue}>
                        <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={160} value={ev.data.venue} onChange={(e) => ev.setData('venue', e.target.value)} placeholder="Ex. : Salon Louis, face à la pharmacie" />
                    </VitrineField>
                    <VitrineField label="Ville" error={ev.errors.city}>
                        <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={80} value={ev.data.city} onChange={(e) => ev.setData('city', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Prix (FCFA, vide = gratuit)" error={ev.errors.price}>
                        <input type="number" min={0} className="w-full rounded-xl border border-gray-200 p-2" value={ev.data.price} onChange={(e) => ev.setData('price', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Nombre de places (vide = illimité)" error={ev.errors.capacity}>
                        <input type="number" min={1} className="w-full rounded-xl border border-gray-200 p-2" value={ev.data.capacity} onChange={(e) => ev.setData('capacity', e.target.value)} />
                    </VitrineField>
                    <div className="sm:col-span-2">
                        <VitrineField label="Description" error={ev.errors.description}>
                            <textarea rows={3} className="w-full rounded-xl border border-gray-200 p-2" value={ev.data.description} onChange={(e) => ev.setData('description', e.target.value)} />
                        </VitrineField>
                    </div>
                    <VitrineField label="Affiche ou photo" error={ev.errors.image}>
                        <input type="file" accept="image/*" className="text-xs" onChange={(e) => ev.setData('image', e.target.files?.[0] ?? null)} />
                    </VitrineField>
                    <div className="self-end">
                        <button type="submit" className="mdash-btn brand" disabled={ev.processing}>
                            Publier l’événement
                        </button>
                    </div>
                </form>
                {marketplace.events.length > 0 && (
                    <ul className="mt-5 space-y-3 text-sm">
                        {marketplace.events.map((e) => (
                            <li key={e.id} className="rounded-xl border border-gray-200 p-3">
                                <div className="flex items-start justify-between gap-3">
                                    <span>
                                        <b className="block">{e.title}</b>
                                        <span className="text-xs text-gray-500">
                                            {new Date(e.starts_at.replace(' ', 'T')).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · {[e.venue, e.city].filter(Boolean).join(', ')} · {e.price ? `${e.price.toLocaleString('fr-FR')} FCFA` : 'Gratuit'}
                                        </span>
                                    </span>
                                    <button type="button" className="text-xs text-gray-500 underline" onClick={() => confirm('Retirer cet événement et ses inscriptions ?') && router.delete(`/settings/marketplace/events/${e.id}`, { preserveScroll: true })}>
                                        Retirer
                                    </button>
                                </div>
                                <details className="mt-2">
                                    <summary className="cursor-pointer text-xs font-semibold">
                                        {e.registrations.reduce((n, r) => n + r.seats, 0)} inscrit(s){e.capacity ? ` sur ${e.capacity} · ${e.places_left} place(s) restante(s)` : ''}
                                    </summary>
                                    <ul className="mt-2 divide-y divide-gray-100">
                                        {e.registrations.map((r) => (
                                            <li key={r.id} className="flex items-center justify-between py-1.5 text-xs">
                                                <span>
                                                    {r.name} · {r.seats} place(s)
                                                </span>
                                                <a href={`https://wa.me/${r.phone}`} target="_blank" rel="noreferrer" className="font-semibold text-green-700 underline">
                                                    WhatsApp
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
            <div id="bons-plans" />
            <Panel title="Mes bons plans du jour" sub="Une offre limitée dans le temps, mise en avant sur l’accueil de Belyah et sur votre vitrine. Idéal pour remplir vos heures creuses.">
                <form
                    className="grid gap-3 text-sm sm:grid-cols-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        deal.post('/settings/marketplace/deals', { preserveScroll: true, onSuccess: () => deal.reset('title', 'description', 'price', 'old_price', 'catalog_item_id') });
                    }}
                >
                    <VitrineField label="Titre du bon plan" error={deal.errors.title}>
                        <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={120} value={deal.data.title} onChange={(e) => deal.setData('title', e.target.value)} placeholder="Ex. : -20 % sur les tresses ce week-end" />
                    </VitrineField>
                    <VitrineField label="Prestation ou produit (facultatif)" error={deal.errors.catalog_item_id}>
                        <select className="w-full rounded-xl border border-gray-200 p-2" value={deal.data.catalog_item_id} onChange={(e) => deal.setData('catalog_item_id', e.target.value)}>
                            <option value="">Aucun</option>
                            {marketplace.items.map((i) => (
                                <option key={i.id} value={i.id}>
                                    {i.name}
                                </option>
                            ))}
                        </select>
                    </VitrineField>
                    <VitrineField label="Prix du bon plan (FCFA)" error={deal.errors.price}>
                        <input type="number" min={0} className="w-full rounded-xl border border-gray-200 p-2" value={deal.data.price} onChange={(e) => deal.setData('price', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Prix habituel (FCFA, barré)" error={deal.errors.old_price}>
                        <input type="number" min={0} className="w-full rounded-xl border border-gray-200 p-2" value={deal.data.old_price} onChange={(e) => deal.setData('old_price', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Du" error={deal.errors.starts_on}>
                        <input type="date" min={today} className="w-full rounded-xl border border-gray-200 p-2" value={deal.data.starts_on} onChange={(e) => deal.setData('starts_on', e.target.value)} />
                    </VitrineField>
                    <VitrineField label="Au (30 jours au plus)" error={deal.errors.ends_on}>
                        <input type="date" min={deal.data.starts_on} className="w-full rounded-xl border border-gray-200 p-2" value={deal.data.ends_on} onChange={(e) => deal.setData('ends_on', e.target.value)} />
                    </VitrineField>
                    <div className="sm:col-span-2">
                        <VitrineField label="Conditions (facultatif)" error={deal.errors.description}>
                            <input className="w-full rounded-xl border border-gray-200 p-2" maxLength={300} value={deal.data.description} onChange={(e) => deal.setData('description', e.target.value)} placeholder="Ex. : du lundi au jeudi, sur rendez-vous" />
                        </VitrineField>
                    </div>
                    <div className="sm:col-span-2">
                        <button type="submit" className="mdash-btn brand" disabled={deal.processing}>
                            Publier le bon plan
                        </button>
                    </div>
                </form>
                {marketplace.deals.length > 0 && (
                    <ul className="mt-5 divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm">
                        {marketplace.deals.map((d) => (
                            <li key={d.id} className="flex items-center justify-between gap-3 p-3">
                                <span>
                                    <b className="block">{d.title}</b>
                                    <span className="text-xs text-gray-500">
                                        {d.item ? `${d.item} · ` : ''}
                                        {d.price !== null ? `${d.price.toLocaleString('fr-FR')} FCFA` : ''}
                                        {d.old_price !== null ? ` (au lieu de ${d.old_price.toLocaleString('fr-FR')})` : ''} · du {new Date(d.starts_on).toLocaleDateString('fr-FR')} au {new Date(d.ends_on).toLocaleDateString('fr-FR')}
                                    </span>
                                    <span className="mt-1 block text-xs text-gray-600" title="Résultats dans le swiper des bons plans de Belyah">
                                        👁 {d.views} vue{d.views > 1 ? 's' : ''} · 👆 {d.opens} offre{d.opens > 1 ? 's' : ''} ouverte{d.opens > 1 ? 's' : ''} · ❤ {d.saves} gardé{d.saves > 1 ? 's' : ''} · {d.skips} passé{d.skips > 1 ? 's' : ''}
                                    </span>
                                </span>
                                <button type="button" className="text-xs text-gray-500 underline" onClick={() => router.delete(`/settings/marketplace/deals/${d.id}`, { preserveScroll: true })}>
                                    Retirer
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
            {marketplace.items.length > 0 && (
                <Panel title="Photos de vos prestations et produits" sub="Affichées sur votre vitrine Belyah. Une photo nette, de préférence au format paysage.">
                    <ul className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {marketplace.items.map((i) => (
                            <li key={i.id} className="flex items-center gap-3 rounded-xl border border-gray-200 p-2">
                                {i.image_url ? <img src={i.image_url} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="h-14 w-14 rounded-lg bg-gray-100" />}
                                <span className="min-w-0 flex-1">
                                    <b className="block truncate">{i.name}</b>
                                    <label className="cursor-pointer text-xs text-brand-700 underline">
                                        {i.image_url ? 'Changer' : 'Ajouter une photo'}
                                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(i.id, e.target.files[0])} />
                                    </label>
                                    {i.image_url && (
                                        <button type="button" className="ml-3 text-xs text-gray-500 underline" onClick={() => uploadPhoto(i.id, null)}>
                                            Retirer
                                        </button>
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}
        </Page>
    );
}

function VitrineField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <label className="block">
            <span className="font-medium">{label}</span>
            <div className="mt-1">{children}</div>
            {error && <span className="text-xs text-red-600">{error}</span>}
        </label>
    );
}

OnlinePageSettings.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default OnlinePageSettings;
