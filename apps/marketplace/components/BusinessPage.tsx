'use client';

import { ProTips } from '@/components/ProTips';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { ShareShowcase } from '@/components/ShareShowcase';
import { ClaimBanner } from '@/components/ClaimBanner';
import { PlansSection } from '@/components/Plans';
import { sectorTheme } from '@/lib/sectors';
import { DealsRow } from '@/components/Deals';
import { EventsRow } from '@/components/Events';
import { rememberChat } from '@/lib/local';
import { clearMini, setMini } from '@/lib/miniSite';
import { encodeQr, qrPath } from '@/lib/qrcode';
import { type BusinessDetail, type Deal, type GroupClass, type Item, formatPrice, getBusiness, isMock, sectorCover, sendContact, setFahberAssistant, track, waLink } from '@/lib/api';

/*
 * Fiche entreprise = landing page de site pro : en-tête (slogan), problème
 * résolu, présentation, prestations et produits en photos, adresses,
 * réservation et contact.
 */

/** mini : mini-site du pro (/v/), sans le menu Belyah. */
export function BusinessPage({ mini = false }: { mini?: boolean }) {
  const query = useSearchParams();
  const slug = query.get('s') ?? '';
  const [b, setB] = useState<BusinessDetail | null | undefined>(undefined);
  const [deal, setDeal] = useState<Deal | null>(null);

  // Mes RDV : toute réservation ou demande WhatsApp depuis la fiche est gardée sur le téléphone.
  useEffect(() => {
    if (!b) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      const href = a?.getAttribute('href') ?? '';
      const kind = href.startsWith('https://wa.me') ? 'whatsapp' : href.includes('/rdv/') || href.includes('/reserver/') ? 'rdv' : null;
      if (kind) track(kind === 'rdv' ? 'booking' : 'whatsapp', b.slug);
      if (kind) rememberChat({ slug: b.slug, name: b.name, sector_label: b.sector_label, city: b.cities[0] ?? null, logo_url: b.logo_url, kind, url: href });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [b]);
  const [error, setError] = useState(false);
  const [gallery, setGallery] = useState<number | null | false>(false);

  useEffect(() => {
    if (!slug) return setB(null);
    getBusiness(slug).then(setB).catch(() => setError(true));
  }, [slug]);

  // Arrivée depuis un bon plan de l'accueil (?offre=) : l'offre s'ouvre directement.
  useEffect(() => {
    const id = Number(query.get('offre'));
    if (b && id) setDeal(b.deals?.find((d) => d.id === id) ?? null);
    // Arrivée depuis une offre du fil (?item=) : la prestation ou le produit s'ouvre avec son action.
    const item = Number(query.get('item'));
    if (b && item) {
      const all = [...b.services, ...(b.vehicles ?? []).map((v) => ({ id: -v.id })), ...b.products];
      const at = all.findIndex((x) => x.id === item);
      if (at >= 0) setGallery(at);
    }
  }, [b, query]);

  // Visite du mini-site (offre payante) : la suite du parcours reste sur le site du pro.
  useEffect(() => {
    if (mini && b?.mini_site) setMini({ slug: b.slug, name: b.name });
  }, [mini, b]);

  useEffect(() => {
    if (b) track('view', b.slug);
  }, [b?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (b) document.title = `${b.name}${b.slogan ? ` · ${b.slogan}` : ''} · Belyah`;
  }, [b]);

  if (error) return <Notice text="La fiche est momentanément indisponible. Réessayez dans un instant." />;
  if (b === undefined) return <div className="h-[460px] animate-pulse bg-soft" />;
  if (b === null) return <Notice text="Cette entreprise n’est pas (ou plus) sur Belyah." />;
  // Mini-site réservé aux offres payantes : sinon, la vitrine Belyah classique.
  if (mini && !b.mini_site) {
    if (typeof window !== 'undefined') window.location.replace(`/entreprise/?s=${encodeURIComponent(b.slug)}`);
    return <div className="h-[460px] animate-pulse bg-soft" />;
  }

  // Assistant IA Belyah s'il est en place, sinon le WhatsApp de l'entreprise.
  setFahberAssistant(b.assistant_number, b.slug);
  const whatsapp = b.assistant_number ?? b.stores.find((s) => s.whatsapp)?.whatsapp ?? null;
  const wa = waLink(whatsapp, b.claim ? `Bonjour ${b.name}, je vous ai trouvé sur Belyah (belyah.com). Je souhaiterais avoir des informations sur vos prestations et vos tarifs.` : `Bonjour ${b.name}, je vous ai trouvé sur Belyah.`);
  const place = [...b.cities, b.country_label].join(', ');
  const fleet: Item[] = (b.vehicles ?? []).map((v) => ({
    id: -v.id,
    name: v.name,
    category: [v.category, v.city].filter(Boolean).join(' · ') || null,
    price: v.sale_price ?? v.price_day,
    unit: v.sale_price ? 'à vendre' : '/ jour',
    image_url: v.image_url,
  }));
  const catalog = [...b.services, ...fleet, ...b.products];
  const details = (item: Item) => setGallery(Math.max(0, catalog.findIndex((x) => x.id === item.id)));
  const phone = whatsapp ? `+${whatsapp}` : null;
  // Réservation dans Belyah (créneaux réels du SaaS), sans quitter le site.
  const cta = b.booking ? { href: reserveUrl(b), label: 'Prendre rendez-vous' } : { href: '#contact', label: 'Demander un devis' };

  // Couleur de l'univers (Éclat rose, Énergie vert, Vitalité bleu, Image orange) : en-tête et bandeaux.
  const theme = b.color || sectorTheme(b.univers ?? b.sector);
  // Mini-site : une page à la fois (?p=), comme un site web classique.
  const page = mini ? (query.get('p') || 'accueil') : '';
  const on = (...pages: string[]) => !mini || pages.includes(page);
  const services = mini && page === 'accueil' ? b.services.slice(0, 4) : b.services;
  const shade = { backgroundImage: `linear-gradient(90deg, ${theme} 0%, ${theme}E6 40%, ${theme}66 75%, ${theme}26 100%)` };

  return (
    <div style={{ ['--cx-theme' as string]: theme }}>
       {mini && <MiniSiteTop b={b} page={page} cta={cta} wa={wa} phone={phone} place={place} cover={catalog.find((i) => i.image_url && !i.image_url.endsWith('.svg'))?.image_url || sectorCover(b.univers ?? b.sector)} />}

      {/* En-tête façon Planity : nom, adresse et activité, actions à droite ; puis la mosaïque de photos. */}
      {!mini && <>
      <section className="mx-auto max-w-wide px-4 pt-5">
        {!mini && <Link href="/explorer/" className="text-sm text-muted hover:text-ink">← Tous les pros</Link>}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={b.name} url={b.logo_url} size="h-14 w-14 text-lg" />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{b.name}</h1>
              <p className="text-sm text-muted">📍 {place} · {[b.sector_label, b.profile === 'independant' ? 'Indépendant' : null].filter(Boolean).join(' · ')}{(b.views ?? 0) > 0 ? ` · 👁 ${b.views} visite${b.views! > 1 ? 's' : ''}` : ''}</p>
              {b.slogan && <p className="text-sm font-semibold text-green-text">{b.slogan}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!b.claim && <a href={chatUrl(b)} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-navy/40">💬 Discuter</a>}
            {phone && <a href={`tel:${phone}`} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-navy/40">☎ Appeler</a>}
            {b.booking || !wa
              ? <a href={cta.href} className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-deep">{cta.label}</a>
              : <a href={wa} target="_blank" rel="noreferrer" className="rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95">{b.claim ? 'Écrire sur WhatsApp' : 'Réserver sur WhatsApp'}</a>}
          </div>
        </div>
      </section>

      </>}

      {/* Galerie photos en mosaïque : la grande à gauche, quatre petites, « Voir les N photos ». */}
      {/* Site du pro (accueil) : infos clés, prestations en cartes photo, pourquoi nous, galerie. */}
      {mini && page === 'accueil' && <MiniHome b={b} place={place} details={details} />}

      {(mini ? page === 'galerie' : true) && <div className={mini ? 'pt-6' : ''}><PhotoMosaic items={catalog} sector={b.univers ?? b.sector} onOpen={(at) => setGallery(at)} /></div>}

      {b.claim && <div className="mx-auto max-w-wide px-4 pt-6"><ClaimBanner slug={b.slug} name={b.name} claim={b.claim} /></div>}

      {isMock && <p className="mx-auto mt-6 max-w-wide px-4 text-sm text-muted">Fiche d’exemple : la réservation et l’envoi sont simulés.</p>}

      {on('accueil', 'prestations', 'a-propos', 'conseils') && <div className="mx-auto grid max-w-wide gap-8 px-4 py-8 sm:py-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-10">
          {/* Prestations : chacune avec son bouton de réservation. */}
          {/* Vitrine à revendiquer : les prestations ne sont pas encore confirmées par le pro. */}
          {on('accueil', 'prestations') && b.claim && (
            <section id="catalogue" className="scroll-mt-28 rounded-2xl border border-line bg-soft p-5">
              <h2 className="font-display text-xl font-bold">Prestations et tarifs</h2>
              <p className="mt-1 text-sm text-muted">Les prestations et tarifs de {b.name} seront bientôt disponibles. En attendant, écrivez-lui sur WhatsApp pour connaître ses services.</p>
              {wa && <a href={wa} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-95">Écrire sur WhatsApp</a>}
            </section>
          )}
          {on('accueil', 'prestations') && !b.claim && services.length > 0 && !(mini && page === 'accueil') && (
            <section id="catalogue" className="scroll-mt-28">
              {page !== 'prestations' && <h2 className="font-display text-2xl font-bold sm:text-3xl">{mini ? 'Nos prestations phares' : 'Prestations'}</h2>}
              <p className="mt-1 text-sm text-muted">Choisissez votre prestation et réservez votre créneau en ligne.</p>
              <ServiceList items={services} b={b} whatsapp={whatsapp} onDetails={details} />
              {services.length < b.services.length && <Link href={miniUrl(b.slug, 'prestations')} className="mt-3 inline-block font-semibold text-green-text hover:underline">Toutes les prestations et tarifs →</Link>}
            </section>
          )}

          {/* Bons plans du moment */}
          {on('accueil', 'prestations') && (b.deals?.length ?? 0) > 0 && (
            <div id="bons-plans" className="-mx-4 rounded-none bg-green-soft/40 sm:mx-0 sm:rounded-3xl">
              <DealsRow deals={b.deals!} title="Bons plans du moment" sub="Offres limitées : touchez une offre pour la voir et réserver." onSelect={setDeal} />
            </div>
          )}

          {/* Formules : séance, pack, mois, année */}
          {on('prestations') && <PlansSection slug={b.slug} name={b.name} plans={b.plans ?? []} sessionFrom={b.price_from} />}

          {/* Séances collectives de la semaine */}
          {on('prestations') && (b.classes?.length ?? 0) > 0 && (
            <section id="seances">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Planning de la semaine</h2>
              <Schedule classes={b.classes!} />
            </section>
          )}

          {/* Véhicules (loueurs) */}
          {on('prestations') && fleet.length > 0 && (
            <section id="vehicules">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Véhicules</h2>
              <ServiceList items={fleet} b={b} whatsapp={whatsapp} onDetails={details} />
            </section>
          )}

          {/* Produits */}
          {on('prestations') && b.products.length > 0 && (
            <section id="produits" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">🧴 Produits en vente au salon</h2>
              <p className="mt-1 text-sm text-muted">Soins, huiles, accessoires… à acheter sur place, ou à réserver sur WhatsApp.</p>
              <ItemGrid items={b.products} sector={b.sector} b={b} whatsapp={whatsapp} onDetails={details} product />
            </section>
          )}

          {on('a-propos') && (b.events?.length ?? 0) > 0 && <EventsRow events={b.events!} title={`Événements de ${b.name}`} />}

          {on('conseils') && <ProTips slug={b.slug} name={b.name} univers={mini ? (b.univers ?? b.sector) : null} bare={mini} />}

          {/* Formations proposées par le pro : apprendre un métier, ouvrir son salon. */}
          {on('accueil', 'a-propos') && (b.trainings?.length ?? 0) > 0 && (
            <section id="formations" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-bold">🎓 Formations</h2>
              <p className="mt-1 text-sm text-muted">{b.name} forme aussi aux métiers de la beauté et accompagne l’ouverture de salons.</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {b.trainings!.map((t, n) => (
                  <li key={n} className="flex flex-col rounded-2xl border border-line bg-white p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">{t.kind === 'ouverture' ? 'Ouvrir son salon' : 'Apprendre un métier'}</span>
                    <b className="mt-1 font-display text-lg">{t.title}</b>
                    <span className="text-sm text-muted">{[t.duration, t.level, t.price != null ? formatPrice(t.price) : null].filter(Boolean).join(' · ')}</span>
                    {t.next_session && <span className="mt-1 text-sm font-semibold text-green-text">Prochaine session : {t.next_session}</span>}
                    {t.description && <p className="mt-2 whitespace-pre-line text-sm">{t.description}</p>}
                    {wa && <a href={`${wa.split('?')[0]}?text=${encodeURIComponent(`Bonjour, je vous contacte via Belyah : je suis intéressé(e) par la formation « ${t.title} ».`)}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex self-start rounded-xl bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:brightness-95">Je suis intéressé(e)</a>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {on('accueil', 'a-propos') && b.description && (
            <section id="a-propos" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">À propos</h2>
              <p className="mt-3 whitespace-pre-line text-ink/80">{b.description}</p>
              {b.problem && <p className="mt-3 whitespace-pre-line border-l-4 border-sun pl-4 text-ink/80">{b.problem}</p>}
            </section>
          )}
        </div>

        {/* Colonne : adresse, horaires, contact. */}
        <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
          {b.stores.map((s) => (
            <div key={s.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <b className="font-display text-lg">{s.name}</b>
              {s.city && <p className="text-sm text-muted">📍 {s.city}</p>}
              {s.hours && <Hours hours={s.hours} pause={s.break ?? null} />}
              <div className="mt-4 grid gap-2">
                {b.booking && <a href={reserveUrl(b)} className="cx-btn w-full">Prendre rendez-vous</a>}
                {s.whatsapp && <a href={waLink(s.whatsapp, `Bonjour ${s.name}, je vous ai trouvé sur Belyah.`)!} target="_blank" rel="noreferrer" className="cx-btn-ghost w-full">WhatsApp</a>}
              </div>
            </div>
          ))}
          {/* Partager = la vitrine Belyah (les clients reviennent sur Belyah). La carte digitale reste l'outil du pro, dans Gérer. */}
          {!mini && <div className="rounded-2xl border border-line bg-white p-4"><p className="mb-2 text-sm font-semibold">Partager cette vitrine</p><ShareShowcase slug={b.slug} name={b.name} path={`/entreprise/?s=${encodeURIComponent(b.slug)}`} /></div>}
          {/* Site web du pro, sans l'en-tête Belyah (offres payantes). */}
          {!mini && b.mini_site && (
            <a href={miniUrl(b.slug)} target="_blank" rel="noreferrer" className="block rounded-2xl border border-line bg-white p-4 text-sm hover:border-green">
              <span className="block font-semibold">🌐 Site web de {b.name}</span>
              <span className="block truncate text-green-text">{(typeof window !== 'undefined' ? window.location.host : 'belyah.com') + miniUrl(b.slug)} ↗</span>
            </a>
          )}
          {b.website && (
            <a href={b.website} target="_blank" rel="noreferrer" className="block rounded-2xl border border-line bg-white p-4 text-sm font-semibold text-green-text hover:underline">
              {b.website.replace(/^https?:\/\//, '')} ↗
            </a>
          )}
        </aside>
      </div>}

      {/* Contact */}
      {on('accueil', 'contact') && <section id="contact" className="scroll-mt-28 border-t border-line bg-soft">
        <div className="mx-auto grid max-w-wide gap-8 px-4 py-10 sm:py-14 md:grid-cols-2 md:items-start">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Une question, un besoin particulier ?</h2>
            <p className="mt-2 text-muted">Écrivez à {b.name} : la réponse arrive sur WhatsApp.</p>
            <QrCard b={b} whatsapp={whatsapp} />
          </div>
          <div className="rounded-2xl bg-navy p-1"><ContactForm b={b} /></div>
        </div>
      </section>}

      {mini && page === 'contact' && (
        <div className="mx-auto grid max-w-wide gap-4 px-4 py-10 sm:grid-cols-2">
          {b.stores.map((st) => (
            <div key={st.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <b className="font-display text-lg">{st.name}</b>
              {st.city && <p className="text-sm text-muted">📍 {st.city}</p>}
              {st.hours && <Hours hours={st.hours} pause={st.break ?? null} />}
            </div>
          ))}
        </div>
      )}

      {deal && <DealModal d={deal} b={b} whatsapp={whatsapp} onClose={() => setDeal(null)} />}
      {gallery !== false && <Gallery b={b} items={catalog} start={gallery} onClose={() => setGallery(false)} />}

      {/* Barre d'action sur téléphone */}
      <div className={`sticky ${mini ? 'bottom-0' : 'bottom-14'} z-20 flex gap-2 border-t border-line bg-white p-3 sm:hidden`}>
        <a href={cta.href} className="cx-btn flex-1">{cta.label}</a>
        <a href={chatUrl(b)} className="cx-btn-ghost">💬 Discuter</a>
      </div>

      {/* Mini-site : seule trace de Belyah, en bas (à masquer plus tard sur les offres payantes). */}
      {mini && <MiniSiteFooter b={b} phone={phone} />}
    </div>
  );
}

/** Mosaïque façon Planity : une grande photo, quatre petites, la dernière « Voir les N photos ». */
function PhotoMosaic({ items, sector, onOpen }: { items: Item[]; sector: string; onOpen: (at: number) => void }) {
  if (items.length === 0) return null;
  // Les vraies photos d'abord, puis les prestations sans photo (image de l'univers).
  const order = items.map((i, at) => ({ i, at })).sort((x, y) => Number(!x.i.image_url) - Number(!y.i.image_url));
  const photos = order.filter((x) => x.i.image_url).length;
  const tiles = order.slice(0, 5);
  const img = (t: { i: Item }) => t.i.image_url || sectorCover(sector);
  return (
    <section className="mx-auto max-w-wide px-4 pt-4">
      <div className="grid h-60 grid-cols-[2fr_1fr] grid-rows-2 gap-2 sm:h-[26rem] sm:grid-cols-[2fr_1fr_1fr]">
        {tiles.map((t, n) => {
          const last = n === tiles.length - 1 && n > 0;
          return (
            <button key={t.i.id} type="button" onClick={() => onOpen(t.at)}
              className={`relative overflow-hidden rounded-2xl bg-soft ${n === 0 ? 'row-span-2' : ''} ${n >= 3 ? 'hidden sm:block' : ''} ${last && tiles.length === 4 ? 'sm:col-span-2' : ''} ${tiles.length === 2 && n === 1 ? 'row-span-2' : ''}`}
              aria-label={last ? 'Voir toutes les photos' : `Voir ${t.i.name}`}>
              <img src={img(t)} alt={t.i.name} className={`h-full w-full object-cover transition duration-500 hover:scale-[1.02] ${last ? 'blur-sm brightness-50' : ''} ${t.i.image_url ? '' : 'saturate-50'}`} />
              {last && <span className="absolute inset-0 grid place-items-center text-sm font-semibold text-white">Voir les {Math.max(photos, items.length)} photos</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Liste des prestations, façon site pro : nom, durée, prix, et « Réserver » en face. */
function ServiceList({ items, b, whatsapp, onDetails }: { items: Item[]; b: BusinessDetail; whatsapp: string | null; onDetails: (i: Item) => void }) {
  const groups = items.reduce<Record<string, Item[]>>((acc, i) => {
    (acc[i.category || ''] ??= []).push(i);
    return acc;
  }, {});
  return (
    <div className="mt-5 space-y-6">
      {Object.entries(groups).map(([cat, list]) => (
        <div key={cat || 'all'}>
          {cat && <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">{cat}</h3>}
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {list.map((i) => (
              <li key={i.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                {/* Chaque prestation a une image : la sienne, sinon celle de l'univers. */}
                <button type="button" onClick={() => onDetails(i)} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-soft sm:h-20 sm:w-20" aria-label={`Voir ${i.name}`}>
                  <img src={i.image_url || sectorCover(b.univers ?? b.sector)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
                <div className="min-w-0 flex-1">
                  <button type="button" onClick={() => onDetails(i)} className="text-left font-semibold leading-snug hover:underline">{i.name}</button>
                  <p className="text-sm text-muted">
                    {[i.duration_minutes ? duration(i.duration_minutes) : null, formatPrice(i.price) ? `${formatPrice(i.price)}${i.unit ? ` ${i.unit}` : ''}` : 'Sur devis'].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <BookButton item={i} b={b} whatsapp={whatsapp} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function BookButton({ item, b, whatsapp }: { item: Item; b: BusinessDetail; whatsapp: string | null }) {
  const online = b.booking && item.bookable;
  const href = online ? reserveUrl(b, item.id) : waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur Belyah. Je souhaite réserver : ${item.name}.`) ?? '#contact';
  return (
    <a href={href} target={href.startsWith('https://wa.me') ? '_blank' : undefined} rel="noreferrer"
      className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold ${online ? 'bg-navy text-white hover:bg-navy-deep' : 'border border-line text-ink hover:border-navy/40'}`}>
      {online ? 'Réserver' : 'Demander'}
    </a>
  );
}

function DealModal({ d, b, whatsapp, onClose }: { d: Deal; b: BusinessDetail; whatsapp: string | null; onClose: () => void }) {
  const item = [...b.services, ...b.products].find((i) => i.name === d.item);
  const text = `Bonjour ${b.name}, je vous ai trouvé sur Belyah. Je souhaite profiter du bon plan « ${d.title} »${d.price !== null ? ` à ${formatPrice(d.price)}` : ''}.`;
  const book = b.booking && item?.bookable ? reserveUrl(b, item.id) : null;
  const wa = waLink(whatsapp, text);
  const pct = d.price !== null && d.old_price ? Math.round((1 - d.price / d.old_price) * 100) : null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={d.title} className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-navy/70" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white sm:max-w-lg sm:rounded-3xl">
        <div className="relative h-44 bg-navy sm:h-52">
          <img src={d.image_url ?? sectorCover(b.univers ?? b.sector)} alt="" className={`h-full w-full object-cover ${d.image_url ? '' : 'opacity-60'}`} />
          {pct ? <span className="absolute left-4 top-4 rounded-full bg-green px-3 py-1 text-sm font-bold text-white">-{pct} %</span> : null}
          <button type="button" onClick={onClose} aria-label="Fermer" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-xl text-ink">
            ×
          </button>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-text">Bon plan · {b.name}</p>
          <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">{d.title}</h3>
          {d.item && <p className="mt-1 text-sm text-muted">Sur : {d.item}</p>}
          <p className="mt-3 text-2xl font-bold">
            {formatPrice(d.price) ?? ''}
            {d.old_price ? <s className="ml-2 text-base font-normal text-muted">{formatPrice(d.old_price)}</s> : null}
          </p>
          {d.description && <p className="mt-2 text-sm text-ink/80">{d.description}</p>}
          <p className="mt-2 text-sm text-muted">Valable jusqu’au {new Date(`${d.ends_on}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>
          <div className="mt-5 grid gap-2">
            {book && (
              <a href={book} className="cx-btn w-full py-3">
                Réserver en ligne
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center rounded-xl bg-[#25D366] py-3 font-semibold text-white">
                {book ? 'Ou demander sur WhatsApp' : 'Réserver sur WhatsApp'}
              </a>
            )}
            {!book && !wa && (
              <a href="#contact" onClick={onClose} className="cx-btn w-full py-3">
                Demander ce bon plan
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Fenêtre « catalogue » : toutes les images du business, avec une vue agrandie. */
function Gallery({ b, items, start, onClose }: { b: BusinessDetail; items: Item[]; start: number | null; onClose: () => void }) {
  const [current, setCurrent] = useState<number | null>(start);
  const item = current === null ? null : items[current];
  const move = (step: number) => setCurrent((c) => (c === null ? c : (c + step + items.length) % items.length));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') (current === null ? onClose() : setCurrent(null));
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  });

  return (
    <div role="dialog" aria-modal="true" aria-label={`Catalogue de ${b.name}`} className="fixed inset-0 z-50 flex flex-col bg-navy-deep text-white">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-sm" />
          <div>
            <p className="font-display font-bold">Catalogue · {b.name}</p>
            <p className="text-xs text-white/60">
              {items.length} prestation{items.length > 1 ? 's' : ''} et produits
            </p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-2xl leading-none hover:bg-white/10" aria-label="Fermer">
          ×
        </button>
      </div>

      {item ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-auto p-4">
          <div className="relative w-full max-w-4xl">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-navy sm:aspect-[16/9]">
              <Picture item={item} sector={b.sector} large />
            </div>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} aria-label="Précédent" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink hover:bg-sun">
                  ‹
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Suivant" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink hover:bg-sun">
                  ›
                </button>
              </>
            )}
          </div>
          <div className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-bold">{item.name}</p>
              <p className="text-sm text-white/70">{[item.category, item.duration_minutes ? duration(item.duration_minutes) : null].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-sun">{formatPrice(item.price) ?? 'Sur devis'}</span>
              {b.booking && item.bookable ? (
                <a href={reserveUrl(b, item.id)} className="cx-btn">Réserver</a>
              ) : (
                <a href="#contact" onClick={onClose} className="cx-btn">Demander</a>
              )}
            </div>
          </div>
          <button type="button" onClick={() => setCurrent(null)} className="text-sm text-white/70 underline hover:text-sun">
            Retour au catalogue
          </button>
        </div>
      ) : (
        <ul className="grid flex-1 auto-rows-min grid-cols-2 gap-3 overflow-auto p-4 sm:grid-cols-3 sm:p-6 lg:grid-cols-4">
          {items.map((i, index) => (
            <li key={i.id}>
              <button type="button" onClick={() => setCurrent(index)} className="group block w-full overflow-hidden rounded-2xl bg-white/5 text-left ring-1 ring-white/10 hover:ring-sun">
                <div className="aspect-square overflow-hidden bg-navy">
                  <Picture item={i} sector={b.sector} />
                </div>
                <div className="p-3">
                  <p className="truncate font-semibold">{i.name}</p>
                  <p className="text-sm text-sun">{formatPrice(i.price) ?? 'Sur devis'}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Picture({ item, sector, large = false, plain = false }: { item: Item; sector: string; large?: boolean; plain?: boolean }) {
  if (item.image_url) return <img src={item.image_url} alt={item.name} className={`h-full w-full ${large ? 'object-contain' : 'object-cover transition duration-500 group-hover:scale-105'}`} />;
  return (
    <span className="relative block h-full w-full">
      <img src={sectorCover(sector)} alt="" className="h-full w-full object-cover opacity-30 grayscale" />
      {!plain && <span className={`absolute inset-0 place-items-center px-3 text-center ${large ? 'grid' : 'hidden sm:grid'} font-display font-bold text-white ${large ? 'text-3xl' : 'text-sm sm:text-lg'}`}>{item.name}</span>}
    </span>
  );
}

const today = () => ((new Date().getDay() + 6) % 7) + 1; // lundi = 1
const hhmm = (t: string) => t.replace(':', 'h');

/* Horaires d'ouverture d'un établissement : aujourd'hui en avant, ouvert ou fermé. */
function Hours({ hours, pause }: { hours: NonNullable<BusinessDetail['stores'][number]['hours']>; pause: { start: string; end: string } | null }) {
  const d = today();
  const now = new Date().toTimeString().slice(0, 5);
  const h = hours.find((x) => x.day === d);
  const open = !!h?.open && h.open <= now && now < h.close! && !(pause && pause.start <= now && now < pause.end);
  return (
    <details className="group mt-3 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${open ? 'bg-emerald-500' : 'bg-warn'}`} />
        <b className={open ? 'text-emerald-700' : 'text-warn'}>{open ? 'Ouvert' : 'Fermé'}</b>
        <span className="text-muted">· aujourd’hui {h?.open ? `${hhmm(h.open)} – ${hhmm(h.close!)}` : 'fermé'}</span>
        <span className="ml-auto text-xs text-green-text group-open:hidden">Tous les horaires</span>
      </summary>
      <table className="mt-2 w-full">
        <tbody>
          {hours.map((x) => (
            <tr key={x.day} className={x.day === d ? 'font-semibold' : 'text-muted'}>
              <td className="py-0.5">{x.label}</td>
              <td className="py-0.5 text-right">{x.open ? `${hhmm(x.open)} – ${hhmm(x.close!)}` : 'Fermé'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {pause && <p className="mt-1 text-xs text-muted">Pause chaque jour de {hhmm(pause.start)} à {hhmm(pause.end)}</p>}
    </details>
  );
}

/* Planning des séances, regroupé par jour. */
function Schedule({ classes }: { classes: GroupClass[] }) {
  const days = [...new Set(classes.map((c) => c.day))].sort();
  const d = today();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {days.map((day) => (
        <div key={day} className={`rounded-2xl border bg-white p-4 ${day === d ? 'border-green' : 'border-line'}`}>
          <p className="font-display text-lg font-bold">
            {classes.find((c) => c.day === day)!.day_label}
            {day === d && <span className="ml-2 rounded-full bg-green-soft px-2 py-0.5 text-xs text-green-text">Aujourd’hui</span>}
          </p>
          <ul className="mt-3 space-y-2">
            {classes.filter((c) => c.day === day).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-soft p-3">
                <span>
                  <b className="block">{c.name}</b>
                  <span className="text-sm text-muted">
                    {hhmm(c.start)} – {hhmm(c.end)}
                    {c.store ? ` · ${c.store}` : ''}
                  </span>
                </span>
                <span className="text-right text-sm">
                  {formatPrice(c.price) && <b className="block">{formatPrice(c.price)}</b>}
                  {c.places_left === null ? null : c.places_left === 0 ? (
                    <span className="text-warn">Complet</span>
                  ) : (
                    <a href="#contact" className="font-semibold text-green-text hover:underline">
                      {c.places_left} place{c.places_left > 1 ? 's' : ''} · S’inscrire
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/*
 * Réservation express : une barre de champs adaptée au domaine de
 * l'entreprise ; « Envoyer sur WhatsApp » ouvre WhatsApp avec la demande prête.
 */
type ExpressField = { key: string; label: string; type: 'choice' | 'date' | 'time' | 'text'; placeholder?: string; icon?: string };

const CHOICE = (label: string): ExpressField => ({ key: 'choice', label, type: 'choice' });
const DATE = (label = 'Date'): ExpressField => ({ key: 'date', label, type: 'date', icon: '📅' });
const TIME = (label = 'Heure'): ExpressField => ({ key: 'time', label, type: 'time', icon: '🕒' });
const TEXT = (key: string, label: string, placeholder: string, icon?: string): ExpressField => ({ key, label, type: 'text', placeholder, icon });

const EXPRESS: Record<string, { title: string; fields: ExpressField[] }> = {
  location: { title: 'Réservation express', fields: [CHOICE('Service'), DATE(), TIME(), TEXT('from', 'Prise en charge', 'Ex. : Aéroport, Bonapriso', '📍'), TEXT('to', 'Destination', 'Ex. : Akwa, Kribi', '🏁')] },
  beaute: { title: 'Réservation express', fields: [CHOICE('Prestation'), DATE(), TIME(), TEXT('name', 'Votre prénom', 'Ex. : Awa', '👤')] },
  sante: { title: 'Rendez-vous express', fields: [CHOICE('Soin ou consultation'), DATE(), TIME(), TEXT('reason', 'Motif', 'Ex. : première visite', '📝')] },
  sport: { title: 'Séance d’essai express', fields: [CHOICE('Activité'), DATE('Jour'), TIME(), TEXT('level', 'Niveau ou objectif', 'Ex. : débutant, perte de poids', '🎯')] },
  formation: { title: 'Inscription express', fields: [CHOICE('Formation'), DATE('Début souhaité'), TEXT('slot', 'Créneau préféré', 'Ex. : samedi matin', '🕒'), TEXT('name', 'Nom de l’apprenant', 'Ex. : Junior', '👤')] },
  technique: { title: 'Intervention express', fields: [CHOICE('Service'), DATE(), TIME(), TEXT('place', 'Adresse d’intervention', 'Ex. : Louis, près de…', '📍'), TEXT('issue', 'Problème', 'Ex. : climatisation en panne', '🔧')] },
  pro: { title: 'Demande de devis express', fields: [CHOICE('Service'), DATE('Date souhaitée'), TEXT('budget', 'Budget', 'Ex. : 200 000 FCFA', '💰'), TEXT('details', 'Votre projet', 'En quelques mots', '📝')] },
  immobilier: { title: 'Visite express', fields: [CHOICE('Projet'), TEXT('area', 'Quartier', 'Ex. : Bastos, Akwa', '📍'), TEXT('budget', 'Budget', 'Ex. : 300 000 FCFA / mois', '💰'), DATE('Date de visite')] },
  commerce: { title: 'Commande express', fields: [CHOICE('Produit'), TEXT('qty', 'Quantité', 'Ex. : 2', '🔢'), TEXT('place', 'Livraison ou retrait', 'Ex. : livraison à Louis', '📍')] },
};
EXPRESS.vehicules = EXPRESS.location;
EXPRESS.optique = EXPRESS.sante;

function QrCard({ b, whatsapp, compact = false }: { b: BusinessDetail; whatsapp: string | null; compact?: boolean }) {
  const target = waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur Belyah.`) ?? (typeof window !== 'undefined' ? window.location.href : '');
  if (!target) return null;
  const qr = encodeQr(target, 'M');
  const box = qr.size + 8;
  return (
    <div className={`mt-6 flex items-center gap-4 rounded-2xl bg-white p-4 text-ink ${compact ? 'w-fit' : ''}`}>
      <svg viewBox={`0 0 ${box} ${box}`} className={compact ? 'h-24 w-24' : 'h-28 w-28 sm:h-32 sm:w-32'} shapeRendering="crispEdges" role="img" aria-label="QR code">
        <rect width={box} height={box} fill="#fff" />
        <path d={qrPath(qr)} fill="#0F3D3E" />
      </svg>
      <div className="text-sm">
        <b className="block font-display text-base">Scannez pour {whatsapp ? 'écrire sur WhatsApp' : 'ouvrir cette page'}</b>
        <span className="text-muted">Avec l’appareil photo de votre téléphone, {b.name} vous répond directement.</span>
      </div>
    </div>
  );
}

function ReserveButton({ item, b, whatsapp, className = '' }: { item: Item; b: BusinessDetail; whatsapp: string | null; className?: string }) {
  const href = b.booking && item.bookable ? reserveUrl(b, item.id) : waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur Belyah. Je souhaite réserver : ${item.name}.`) ?? '#contact';
  return (
    <a href={href} target={href.startsWith('https://wa.me') ? '_blank' : undefined} rel="noreferrer" className={`inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm text-white shadow-card hover:brightness-95 ${className}`}>
      Réserver
    </a>
  );
}

function ItemGrid({ items, sector, b, whatsapp, onDetails, extra, product }: { items: Item[]; sector: string; b: BusinessDetail; whatsapp: string | null; onDetails: (i: Item) => void; extra?: React.ReactNode; product?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {items.map((i) => (
        <li key={i.id} className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-card sm:rounded-2xl">
          <button type="button" onClick={() => onDetails(i)} className="relative aspect-square overflow-hidden bg-navy sm:aspect-[16/10]" aria-label={`Voir ${i.name}`}>
            <Picture item={i} sector={sector} />
            {i.category && <span className="absolute left-2 top-2 hidden rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink sm:inline-block">{i.category}</span>}
          </button>
          <div className="flex flex-1 flex-col p-3 sm:p-5">
            <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug sm:text-lg">{i.name}</h3>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              {[i.duration_minutes ? duration(i.duration_minutes) : null, formatPrice(i.price) ? `${formatPrice(i.price)}${i.unit ? ` ${i.unit}` : ''}` : 'Sur devis'].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-auto flex items-center gap-4 pt-3 sm:pt-4">
              {product && !whatsapp && <a href="#contact" className="inline-flex w-full justify-center rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-deep sm:w-auto">Commander</a>}
              {product
                ? whatsapp && <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Bonjour, je vous contacte via Belyah : je voudrais commander « ${i.name} »${formatPrice(i.price) ? ` (${formatPrice(i.price)})` : ''}. Est-il disponible ?`)}`} target="_blank" rel="noreferrer" className="inline-flex w-full justify-center rounded-xl bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 sm:w-auto">Commander</a>
                : <ReserveButton item={i} b={b} whatsapp={whatsapp} className="w-full justify-center sm:w-auto" />}
              <button type="button" onClick={() => onDetails(i)} className="hidden text-sm font-semibold text-navy hover:text-green-text sm:inline">
                En savoir plus →
              </button>
            </div>
          </div>
        </li>
      ))}
      {extra}
    </ul>
  );
}

function ContactForm({ b }: { b: BusinessDetail }) {
  const [form, setForm] = useState({ name: '', phone: '', message: '', website: '', store_id: b.stores[0]?.id });
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const field = (k: 'name' | 'phone' | 'message') => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
    'aria-invalid': !!errors[k],
  });

  if (state === 'sent') {
    return (
      <div className="rounded-2xl bg-white p-6 text-ink">
        <h3 className="font-display text-xl font-bold text-green-text">Message envoyé</h3>
        <p className="mt-1">{b.name} vous répond sur WhatsApp au numéro indiqué.</p>
      </div>
    );
  }

  return (
    <form
      className="space-y-3 rounded-2xl bg-white p-4 text-ink shadow-float sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const r = await sendContact(b.slug, form);
        if (r.ok) return setState('sent');
        setErrors(r.errors);
        setState('idle');
      }}
    >
      <h3 className="font-display text-lg font-bold sm:text-xl">Écrire à {b.name}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Votre nom" error={errors.name}>
          <input className="cx-input" autoComplete="name" required maxLength={120} {...field('name')} />
        </Field>
        <Field label="Votre numéro WhatsApp" error={errors.phone}>
          <input className="cx-input" type="tel" autoComplete="tel" required maxLength={30} placeholder="077 12 34 56" {...field('phone')} />
        </Field>
      </div>
      {b.stores.length > 1 && (
        <Field label="Établissement">
          <select className="cx-input" value={form.store_id} onChange={(e) => setForm({ ...form, store_id: Number(e.target.value) })}>
            {b.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Votre message" error={errors.message}>
        <textarea className="cx-input" rows={4} required maxLength={1000} placeholder="Votre besoin, le jour qui vous arrange…" {...field('message')} />
      </Field>
      {/* Piège à robots : invisible pour une personne. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
      {errors.form && <p className="text-sm text-warn">{errors.form}</p>}
      <button type="submit" className="cx-btn w-full" disabled={state === 'sending'}>
        {state === 'sending' ? 'Envoi…' : 'Envoyer'}
      </button>
      <p className="text-xs text-muted">Vos coordonnées sont transmises uniquement à {b.name}, pour vous répondre.</p>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-warn">{error}</span>}
    </label>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <div className="mx-auto max-w-wide px-4 py-20 text-center">
      <p className="text-lg text-muted">{text}</p>
      <Link href="/" className="cx-btn mt-6">
        Retour aux entreprises
      </Link>
    </div>
  );
}

function duration(min: number): string {
  const h = Math.floor(min / 60),
    m = min % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
}

/** Page de réservation de Belyah pour cette entreprise (et la prestation choisie). */
function reserveUrl(b: BusinessDetail, item?: number): string {
  return `/reserver/?s=${encodeURIComponent(b.slug)}${item ? `&item=${item}` : ''}`;
}

/** Discussion dans l'app avec l'entreprise et son assistant IA. */
function chatUrl(b: BusinessDetail): string {
  return `/discussion/?s=${encodeURIComponent(b.slug)}`;
}

/* Mini-site d'un pro (offres payantes) : menu du site, grand bandeau d'accueil, pied de page. */
/** Accueil du site du pro : bandeau d'infos, prestations phares en cartes photo, atouts, galerie. */
function MiniHome({ b, place, details }: { b: BusinessDetail; place: string; details: (i: Item) => void }) {
  const store = b.stores[0];
  const today = ((new Date().getDay() + 6) % 7) + 1;
  const h = store?.hours?.find((x) => x.day === today);
  const photos = b.services.filter((i) => i.image_url && !i.image_url.endsWith('.svg'));
  const featured = (photos.length >= 3 ? photos : b.services).slice(0, 6);
  const facts: [string, string, string][] = [
    ['🕘', 'Aujourd’hui', h?.open ? `${h.open} – ${h.close}` : 'Fermé'],
    ['📍', 'Adresse', place],
    ['📅', 'Réservation', b.booking ? 'En ligne, 24 h/24' : 'Par WhatsApp'],
    ['💳', 'Paiement', 'Espèces, Airtel et Moov Money'],
  ];
  return (
    <>
      <section className="relative z-10 mx-auto -mt-10 max-w-wide px-4">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line shadow-float ring-1 ring-line md:grid-cols-4">
          {facts.map(([icon, label, value]) => (
            <li key={label} className="flex items-center gap-3 bg-white p-4">
              <span className="text-2xl" aria-hidden>{icon}</span>
              <span className="min-w-0"><span className="block text-xs uppercase tracking-wider text-muted">{label}</span><b className="block truncate text-sm">{value}</b></span>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-wide px-4 pt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--cx-theme)' }}>Nos prestations</p>
              <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Nos incontournables</h2>
            </div>
            <Link href={miniUrl(b.slug, 'prestations')} className="hidden shrink-0 font-semibold text-green-text hover:underline sm:inline">Toute la carte →</Link>
          </div>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((i) => (
              <li key={i.id} className="group overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition hover:-translate-y-1 hover:shadow-float">
                <button type="button" onClick={() => details(i)} className="relative block aspect-[4/3] w-full overflow-hidden">
                  <img src={i.image_url || ''} alt={i.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  {i.category && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">{i.category}</span>}
                </button>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <b className="block truncate font-display text-lg">{i.name}</b>
                    <span className="text-sm text-muted">{[i.duration_minutes ? `${i.duration_minutes >= 60 ? `${Math.floor(i.duration_minutes / 60)} h${i.duration_minutes % 60 ? ` ${i.duration_minutes % 60}` : ''}` : `${i.duration_minutes} min`}` : null, formatPrice(i.price)].filter(Boolean).join(' · ')}</span>
                  </div>
                  {b.booking && i.bookable !== false
                    ? <a href={reserveUrl(b, i.id)} className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-white hover:brightness-110" style={{ background: 'var(--cx-theme)' }}>Réserver</a>
                    : null}
                </div>
              </li>
            ))}
          </ul>
          <Link href={miniUrl(b.slug, 'prestations')} className="mt-5 inline-block font-semibold text-green-text hover:underline sm:hidden">Toute la carte →</Link>
        </section>
      )}

      <section className="mx-auto max-w-wide px-4 pt-16">
        <div className="grid gap-4 rounded-3xl p-6 text-white sm:grid-cols-3 sm:p-10" style={{ background: 'var(--cx-theme)' }}>
          {[['✨', 'Des professionnels', 'Une équipe passionnée, à l’écoute, qui vous conseille sur mesure.'], ['⏱️', 'À l’heure', b.booking ? 'Réservez votre créneau en ligne : pas d’attente, un rappel la veille sur WhatsApp.' : 'Écrivez-nous sur WhatsApp : on vous répond et on fixe votre créneau.'], ['💖', 'Un accueil soigné', 'Un cadre agréable, des produits de qualité et le sourire en prime.']].map(([icon, t, d]) => (
            <div key={t}>
              <span className="text-3xl" aria-hidden>{icon}</span>
              <h3 className="mt-2 font-display text-xl font-bold">{t}</h3>
              <p className="mt-1 text-sm text-white/85">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {b.products.length > 0 && (
        <section className="mx-auto max-w-wide px-4 pt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--cx-theme)' }}>La boutique</p>
              <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Nos produits</h2>
            </div>
            <Link href={`${miniUrl(b.slug, 'prestations')}#produits`} className="hidden shrink-0 font-semibold text-green-text hover:underline sm:inline">Tous les produits →</Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {b.products.slice(0, 4).map((i) => (
              <li key={i.id} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
                <button type="button" onClick={() => details(i)} className="block aspect-square w-full overflow-hidden bg-soft">
                  {i.image_url ? <img src={i.image_url} alt={i.name} loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-4xl">🧴</span>}
                </button>
                <div className="p-3"><b className="block truncate">{i.name}</b><span className="text-sm text-muted">{formatPrice(i.price)}</span></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {photos.length > 3 && (
        <section className="mx-auto max-w-wide px-4 pt-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--cx-theme)' }}>Galerie</p>
          <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Nos réalisations</h2>
          <div className="mt-6 grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4">
            {photos.slice(0, 5).map((i, n) => (
              <button key={i.id} type="button" onClick={() => details(i)} className={`group overflow-hidden rounded-2xl ${n === 0 ? 'col-span-2 row-span-2' : ''}`}>
                <img src={i.image_url || ''} alt={i.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function MiniSiteTop({ b, page, cta, wa, phone, place, cover }: { b: BusinessDetail; page: string; cta: { href: string; label: string }; wa: string | null; phone: string | null; place: string; cover: string }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [page]);
  const pages = MINI_PAGES.filter(([k]) => (k !== 'prestations' || b.services.length + b.products.length > 0) );
  const title = MINI_PAGES.find(([k]) => k === page)?.[1] ?? '';
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-wide items-center justify-between gap-4 px-4 py-3">
          <Link href={miniUrl(b.slug)} className="flex min-w-0 items-center gap-2.5">
            <Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-sm" />
            <b className="truncate font-display text-lg">{b.name}</b>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            {pages.map(([k, label]) => (
              <Link key={k} href={miniUrl(b.slug, k)} className={`border-b-2 py-1 ${page === k ? 'border-[var(--cx-theme)] text-ink' : 'border-transparent text-ink/70 hover:text-ink'}`}>{label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/" onClick={clearMini} className="hidden text-xs font-semibold text-muted hover:text-ink lg:inline">Voir plus sur Belyah</Link>
            <a href={cta.href} className="hidden shrink-0 rounded-full sm:inline-flex px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110" style={{ background: 'var(--cx-theme)' }}>{cta.label}</a>
            <button type="button" onClick={() => setMenu(!menu)} className="rounded-full p-2 ring-1 ring-line md:hidden" aria-label="Menu" aria-expanded={menu}>☰</button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-line bg-white px-4 py-2 md:hidden">
            {pages.map(([k, label]) => <Link key={k} href={miniUrl(b.slug, k)} className={`block py-2.5 font-semibold ${page === k ? 'text-ink' : 'text-ink/70'}`}>{label}</Link>)}
            <Link href="/" onClick={clearMini} className="block border-t border-line py-2.5 text-sm font-semibold text-green-text">Voir plus sur Belyah →</Link>
          </nav>
        )}
      </header>

      {page === 'accueil' ? (
        <section className="relative isolate overflow-hidden">
          <img src={cover} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/50 to-black/10" aria-hidden />
          <div className="mx-auto flex min-h-[420px] max-w-wide flex-col justify-center px-4 py-16 text-white sm:min-h-[520px]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{b.sector_label}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">{b.name}</h1>
            {b.slogan && <p className="mt-4 max-w-2xl text-lg text-white/90 sm:text-xl">{b.slogan}</p>}
            <p className="mt-3 text-sm text-white/80">📍 {place}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={cta.href} className="rounded-full px-6 py-3 font-semibold text-white shadow-lg hover:brightness-110" style={{ background: 'var(--cx-theme)' }}>{cta.label}</a>
              {wa && <a href={wa} target="_blank" rel="noreferrer" className="rounded-full bg-white px-6 py-3 font-semibold text-ink hover:bg-white/90">WhatsApp</a>}
              {phone && <a href={`tel:${phone}`} className="rounded-full px-6 py-3 font-semibold text-white ring-1 ring-white/60 hover:bg-white/10">☎ Appeler</a>}
            </div>
          </div>
        </section>
      ) : (
        <section className="relative isolate overflow-hidden">
          <img src={cover} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-black/60" aria-hidden />
          <div className="mx-auto max-w-wide px-4 py-12 text-white sm:py-16">
            <p className="text-sm text-white/70"><Link href={miniUrl(b.slug)} className="hover:underline">Accueil</Link> › {title}</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">{title}</h1>
          </div>
        </section>
      )}
    </>
  );
}

const MINI_PAGES: [string, string][] = [['accueil', 'Accueil'], ['prestations', 'Prestations'], ['galerie', 'Galerie'], ['a-propos', 'À propos'], ['conseils', 'Conseils & Astuces'], ['contact', 'Contact']];
const miniUrl = (slug: string, p?: string) => `/v/?s=${encodeURIComponent(slug)}${p && p !== 'accueil' ? `&p=${p}` : ''}`;

function MiniSiteFooter({ b, phone }: { b: BusinessDetail; phone: string | null }) {
  const store = b.stores[0];
  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto grid max-w-wide gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5"><Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-sm" /><b className="font-display text-lg text-white">{b.name}</b></div>
          {b.slogan && <p className="mt-3 text-sm">{b.slogan}</p>}
        </div>
        <div className="text-sm">
          <b className="block text-white">Nous trouver</b>
          <p className="mt-2">📍 {[store?.city, ...b.cities].filter(Boolean)[0] ?? b.country_label}</p>
          {phone && <a href={`tel:${phone}`} className="mt-1 block hover:text-white">☎ {phone}</a>}
          {b.website && <a href={b.website} target="_blank" rel="noreferrer" className="mt-1 block hover:text-white">{b.website.replace(/^https?:\/\//, '')}</a>}
        </div>
        <div className="text-sm">
          <b className="block text-white">Le site</b>
          {MINI_PAGES.map(([k, label]) => <Link key={k} href={miniUrl(b.slug, k)} className="mt-1 block hover:text-white">{label}</Link>)}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} {b.name}
        {b.mini_branding !== false && <> · Propulsé par <Link href="/" onClick={clearMini} className="font-semibold text-white hover:underline">Belyah</Link></>}
      </div>
    </footer>
  );
}
