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
            <Panel title="Ma vitrine sur ConnectlyX" sub="Votre page d’entreprise dans l’annuaire public ClientlyX : vos clients vous trouvent par pays, ville et activité, vous écrivent et réservent en ligne">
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
                        Afficher mon entreprise sur ConnectlyX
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
            {marketplace.items.length > 0 && (
                <Panel title="Photos de vos prestations et produits" sub="Affichées sur votre vitrine ConnectlyX. Une photo nette, de préférence au format paysage.">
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
