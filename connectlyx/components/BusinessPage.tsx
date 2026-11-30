'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { ShareShowcase } from '@/components/ShareShowcase';
import { PlansSection } from '@/components/Plans';
import { sectorCopy, sectorTheme } from '@/lib/sectors';
import { DealsRow } from '@/components/Deals';
import { EventsRow } from '@/components/Events';
import { rememberChat } from '@/lib/local';
import { encodeQr, qrPath } from '@/lib/qrcode';
import { type BusinessDetail, type Deal, type GroupClass, type Item, formatPrice, getBusiness, isMock, sectorCover, sendContact, setFahberAssistant, track, waLink } from '@/lib/api';

/*
 * Fiche entreprise = landing page de site pro : en-tête (slogan), problème
 * résolu, présentation, prestations et produits en photos, adresses,
 * réservation et contact.
 */

export function BusinessPage() {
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

  useEffect(() => {
    if (b) track('view', b.slug);
  }, [b?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (b) document.title = `${b.name}${b.slogan ? ` · ${b.slogan}` : ''} · ConnectlyX`;
  }, [b]);

  if (error) return <Notice text="La fiche est momentanément indisponible. Réessayez dans un instant." />;
  if (b === undefined) return <div className="h-[460px] animate-pulse bg-soft" />;
  if (b === null) return <Notice text="Cette entreprise n’est pas (ou plus) sur ConnectlyX." />;

  // Assistant IA ConnectlyX s'il est en place, sinon le WhatsApp de l'entreprise.
  setFahberAssistant(b.assistant_number, b.slug);
  const whatsapp = b.assistant_number ?? b.stores.find((s) => s.whatsapp)?.whatsapp ?? null;
  const wa = waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX.`);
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
  const copy = sectorCopy(b.univers ?? b.sector);
  // Catalogue mis en avant : la flotte d'abord pour un loueur, sinon les prestations (puis les produits).
  const featured = b.services.length ? b.services : fleet.length ? [] : b.products;
  const details = (item: Item) => setGallery(Math.max(0, catalog.findIndex((x) => x.id === item.id)));
  const phone = whatsapp ? `+${whatsapp}` : null;
  // Réservation dans ConnectlyX (créneaux réels du SaaS), sans quitter le site.
  const cta = b.booking ? { href: reserveUrl(b), label: 'Prendre rendez-vous' } : { href: '#contact', label: 'Demander un devis' };

  // Couleur de l'univers (Éclat rose, Énergie vert, Vitalité bleu, Image orange) : en-tête et bandeaux.
  const theme = b.color || sectorTheme(b.univers ?? b.sector);
  const shade = { backgroundImage: `linear-gradient(90deg, ${theme} 0%, ${theme}E6 40%, ${theme}66 75%, ${theme}26 100%)` };

  return (
    <div style={{ ['--cx-theme' as string]: theme }}>
      {/* En-tête */}
      <section className="relative isolate overflow-hidden text-white" style={{ backgroundColor: theme }}>
        <img src={sectorCover(b.univers ?? b.sector)} alt="" className="absolute inset-0 -z-10 h-full w-full -scale-x-100 object-cover opacity-70" style={{ objectPosition: "30% 25%" }} />
        <div className="absolute inset-0 -z-10" style={shade} />
        <div className="mx-auto max-w-page px-4 pb-16 pt-8 sm:pb-24">
          <Link href="/explorer/" className="text-sm text-white/70 hover:text-sun">
            ← Toutes les entreprises
          </Link>
          <div className="mt-8 max-w-3xl">
            <div className="flex items-center gap-3">
              <Avatar name={b.name} url={b.logo_url} size="h-12 w-12 text-lg" />
              <p className="font-display text-lg font-bold">{b.name}</p>
            </div>
            <p className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-sun sm:mt-6 sm:tracking-[0.2em]">
              <span className="h-px w-8 bg-sun" />
              {[b.cities[0], b.sector_label, b.profile === 'independant' ? 'Indépendant' : null].filter(Boolean).join(' · ')}
            </p>
            <Headline text={b.slogan || b.sector_label} />
            <RotatingFor phrases={copy.for} />
            {b.description && <p className="mt-4 line-clamp-2 max-w-2xl text-white/85 sm:line-clamp-3">{b.description}</p>}
            <div className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
              {/* Maquette : réserver dans l'app, discuter avec l'assistant de l'entreprise, puis WhatsApp. */}
              {b.booking || !wa ? (
                <a href={cta.href} className="cx-btn rounded-full px-6 py-3">
                  {cta.label}
                </a>
              ) : (
                <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white shadow-card hover:brightness-95">
                  Réserver sur WhatsApp
                </a>
              )}
              <a href={chatUrl(b)} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-ink hover:bg-sun">
                💬 Discuter
              </a>
              {phone && (
                <a href={`tel:${phone}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-semibold hover:border-sun hover:text-sun">
                  ☎ <span className="sm:hidden">Appeler</span>
                  <span className="hidden sm:inline">{phone}</span>
                </a>
              )}
              {catalog.length > 0 && (
                <button type="button" onClick={() => setGallery(null)} className="inline-flex items-center rounded-full bg-white px-6 py-3 font-semibold text-ink hover:bg-sun">
                  Voir le catalogue
                </button>
              )}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
              {copy.why.slice(0, 3).map(([t]) => (
                <li key={t}>✓ {t}</li>
              ))}
              {b.website && (
                <li>
                  <a href={b.website} target="_blank" rel="noreferrer" className="underline hover:text-sun">
                    Site web ↗
                  </a>
                </li>
              )}
            </ul>
            <div className="hidden md:block">
              <QrCard b={b} whatsapp={whatsapp} compact />
            </div>
            <div className="mt-4 max-w-xl"><ShareShowcase slug={b.slug} name={b.name} dark /></div>
          </div>
        </div>
      </section>

      {/* Réservation express, champs selon le domaine */}
      {whatsapp && (
        <section className="relative z-10 mx-auto -mt-12 max-w-page px-4">
          <ExpressRequest b={b} whatsapp={whatsapp} />
        </section>
      )}

      {/* Mission : le problème résolu, juste sous l'en-tête */}
      {b.problem && (
        <section className={`relative z-10 mx-auto max-w-page px-4 ${whatsapp ? 'mt-8' : '-mt-10'}`}>
          <div className="grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-float sm:gap-4 sm:rounded-3xl sm:p-8 md:grid-cols-[1fr_2fr] md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-green-text">Notre mission</p>
              <h2 className="mt-1 font-display text-lg font-bold sm:text-2xl">Ce que nous changeons pour vous</h2>
            </div>
            <p className="whitespace-pre-line border-l-4 border-sun pl-4 text-sm leading-relaxed sm:pl-5 sm:text-lg text-ink/85">{b.problem}</p>
          </div>
        </section>
      )}

      {isMock && <p className="mx-auto mt-6 max-w-page px-4 text-sm text-muted">Fiche d’exemple : la réservation et l’envoi sont simulés.</p>}

      {/* Bons plans du jour de l'entreprise */}
      {(b.deals?.length ?? 0) > 0 && (
        <div id="bons-plans" className="mt-6 bg-green-soft/40 sm:mt-10">
          <DealsRow deals={b.deals!} title="Bons plans du moment" sub="Offres limitées : touchez une offre pour la voir et réserver." onSelect={setDeal} />
        </div>
      )}

      {(b.events?.length ?? 0) > 0 && <EventsRow events={b.events!} title={`Événements de ${b.name}`} />}

      {/* Catalogue en évidence */}
      {featured.length > 0 && (
        <section id="catalogue" className="mx-auto max-w-page px-4 py-8 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <SectionTitle kicker={fleet.length ? 'Nos services' : copy.catalogKicker} title={fleet.length ? 'Un service pour chaque occasion' : copy.catalogTitle} />
              <p className="-mt-2 mb-4 text-sm text-muted sm:-mt-3 sm:mb-6 sm:text-base">{fleet.length ? 'Vous choisissez le moment, nous nous occupons du reste.' : copy.catalogText}</p>
            </div>
            <button type="button" onClick={() => setGallery(null)} className="mb-4 text-sm font-semibold text-green-text hover:underline sm:mb-6 sm:text-base">
              Voir tout le catalogue ({catalog.length}) →
            </button>
          </div>
          <ItemGrid items={featured.slice(0, 5)} sector={b.sector} b={b} whatsapp={whatsapp} onDetails={details} extra={<NeedCard name={b.name} />} />
        </section>
      )}

      {/* Formules : séance, pack, mois, année (abonnements ClientlyX) */}
      <PlansSection slug={b.slug} name={b.name} plans={b.plans ?? []} sessionFrom={b.price_from} />

      {/* Flotte : bannière puis cartes compactes */}
      {fleet.length > 0 && (
        <section id="vehicules" className="bg-soft">
          <div className="mx-auto max-w-page px-4 py-8 sm:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <SectionTitle kicker={copy.catalogKicker} title={copy.catalogTitle} />
                <p className="-mt-2 mb-4 text-sm text-muted sm:-mt-3 sm:mb-6 sm:text-base">{copy.catalogText}</p>
              </div>
              <button type="button" onClick={() => setGallery(null)} className="mb-4 text-sm font-semibold text-green-text hover:underline sm:mb-6 sm:text-base">
                Voir tous les véhicules disponibles →
              </button>
            </div>
            <div className="relative isolate overflow-hidden rounded-2xl p-5 text-white shadow-float sm:rounded-3xl sm:p-12" style={{ backgroundColor: theme }}>
              <img src={fleet.find((v) => v.image_url)?.image_url ?? sectorCover(b.univers ?? b.sector)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50" />
              <div className="absolute inset-0 -z-10" style={shade} />
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-sun">
                <span className="h-px w-8 bg-sun" />
                {fleet.length} véhicule{fleet.length > 1 ? 's' : ''}
              </p>
              <h3 className="mt-2 max-w-md font-display text-xl font-bold sm:mt-3 sm:text-3xl">{[...new Set((b.vehicles ?? []).map((v) => v.category).filter(Boolean))].slice(0, 4).join(', ') || 'Notre flotte'}</h3>
              <p className="mt-2 line-clamp-2 max-w-md text-sm text-white/85 sm:line-clamp-none sm:text-base">{b.description || copy.catalogText}</p>
              <button type="button" onClick={() => setGallery(null)} className="mt-4 rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-navy hover:brightness-95 sm:mt-6 sm:px-6 sm:py-3 sm:text-base">
                Choisir mon véhicule →
              </button>
            </div>
            <ul className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {fleet.slice(0, 9).map((v) => (
                <li key={v.id} className="flex overflow-hidden rounded-2xl border border-line bg-white">
                  <button type="button" onClick={() => details(v)} className="w-24 shrink-0 bg-navy sm:w-32" aria-label={`Voir ${v.name}`}>
                    <Picture item={v} sector={b.sector} plain />
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col p-3">
                    <b className="line-clamp-2 font-display text-sm sm:text-base">{v.name}</b>
                    <span className="text-xs text-muted">{v.category}</span>
                    <span className="mt-1 text-sm font-semibold">
                      {formatPrice(v.price) ?? 'Sur devis'} {formatPrice(v.price) && <span className="font-normal text-muted">{v.unit}</span>}
                    </span>
                    <ReserveButton item={v} b={b} whatsapp={whatsapp} className="mt-auto self-start" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Séances : cours collectifs de la semaine */}
      {(b.classes?.length ?? 0) > 0 && (
        <section id="seances" className="bg-soft">
          <div className="mx-auto max-w-page px-4 py-8 sm:py-12">
            <SectionTitle kicker="Nos séances" title="Le planning de la semaine" />
            <Schedule classes={b.classes!} />
          </div>
        </section>
      )}

      {/* Produits */}
      {b.products.length > 0 && featured !== b.products && (
        <section className="mx-auto max-w-page px-4 py-8 sm:py-12">
          <SectionTitle kicker="Nos produits" title="À découvrir sur place" />
          <ItemGrid items={b.products} sector={b.sector} b={b} whatsapp={whatsapp} onDetails={details} />
        </section>
      )}

      {/* À propos + adresses */}
      {(b.description || b.stores.length > 0) && (
        <section className="mx-auto grid max-w-page gap-8 px-4 py-8 sm:py-12 md:grid-cols-2">
          {b.description && (
            <div>
              <SectionTitle kicker="À propos" title={`Qui est ${b.name} ?`} />
              <p className="whitespace-pre-line text-ink/80">{b.description}</p>
            </div>
          )}
          {b.stores.length > 0 && (
            <div>
              <SectionTitle kicker={b.stores.length > 1 ? 'Nos adresses' : 'Notre adresse'} title="Où nous trouver" />
              {b.website && (
                <a href={b.website} target="_blank" rel="noreferrer" className="mb-3 inline-block font-semibold text-green-text hover:underline">
                  {b.website.replace(/^https?:\/\//, '')} ↗
                </a>
              )}
              <ul className="grid gap-3">
                {b.stores.map((s) => (
                  <li key={s.id} className="rounded-2xl border border-line p-4">
                    <div className="flex items-center justify-between gap-3">
                    <span>
                      <b>{s.name}</b>
                      {s.city && <span className="block text-sm text-muted">{s.city}</span>}
                    </span>
                    {s.whatsapp && (
                      <a href={waLink(s.whatsapp, `Bonjour ${s.name}, je vous ai trouvé sur ConnectlyX.`)!} target="_blank" rel="noreferrer" className="text-sm font-semibold text-green-text hover:underline">
                        WhatsApp
                      </a>
                    )}
                    </div>
                    {s.hours && <Hours hours={s.hours} pause={s.break ?? null} />}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="mx-auto grid max-w-page gap-10 px-4 py-10 sm:py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionTitle kicker={`Pourquoi ${b.name}`} title="Ce qui fait la différence" />
          <p className="-mt-2 text-sm text-muted sm:-mt-3 sm:text-base">{b.problem || copy.catalogText}</p>
          <img src={catalog.find((i) => i.image_url)?.image_url ?? sectorCover(b.univers ?? b.sector)} alt="" className="mt-4 aspect-[16/9] w-full rounded-2xl object-cover shadow-float sm:mt-6 sm:aspect-[4/3] sm:rounded-3xl" />
        </div>
        <ol className="grid grid-cols-2 gap-3 sm:gap-4">
          {copy.why.map(([title, text], i) => (
            <li key={title} className="rounded-xl border border-line bg-white p-3 shadow-card sm:rounded-2xl sm:p-5">
              <span className="text-xs font-bold text-green-text sm:text-sm">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-1 font-display text-sm font-bold leading-snug sm:mt-2 sm:text-lg">{title}</h3>
              <p className="mt-1 text-xs text-muted sm:text-sm">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cx-network text-white">
        <div className="mx-auto max-w-page px-4 py-10 sm:py-16 text-center">
          <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-sun">
            <span className="h-px w-8 bg-sun" /> Comment réserver
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Trois étapes, un seul message</h2>
          <ol className="mt-6 grid gap-3 text-left sm:mt-10 sm:gap-4 md:grid-cols-3">
            {[
              ['Écrivez-nous', b.booking ? 'Choisissez votre prestation et un créneau libre, ou envoyez votre demande express.' : 'Indiquez ce que vous souhaitez avec la demande express ou le formulaire.'],
              ['Recevez la confirmation', `${b.name} vous confirme la disponibilité et le tarif sur WhatsApp.`],
              ['Profitez', 'Tout est prêt à l’heure dite. Un rappel vous est envoyé la veille.'],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 md:block md:p-6">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun font-display font-bold text-navy">{i + 1}</span>
                <div>
                  <h3 className="font-display text-base font-bold md:mt-4 md:text-lg">{title}</h3>
                  <p className="mt-1 text-sm text-white/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-3xl px-4 pb-14">
        <SectionTitle kicker="Questions fréquentes" title="Avant de réserver" />
        <div className="divide-y divide-line rounded-2xl border border-line">
          {copy.faq.map(([q, a]) => (
            <details key={q} className="group p-4 text-sm sm:p-5 sm:text-base">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {q}
                <span aria-hidden className="text-xl text-green transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Réservation + contact */}
      <section id="contact" className="cx-network scroll-mt-16 text-white">
        <div className="mx-auto grid max-w-page gap-10 px-4 py-10 sm:py-16 md:grid-cols-2 md:items-start">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{b.booking ? 'Réservez votre créneau' : 'Parlons de votre besoin'}</h2>
            <p className="mt-3 text-white/80">
              {b.booking?.welcome || (b.booking ? 'Choisissez votre prestation et un créneau libre : la confirmation arrive sur WhatsApp.' : `Écrivez à ${b.name} : la réponse arrive sur WhatsApp.`)}
            </p>
            {b.booking && (
              <a href={reserveUrl(b)} className="cx-btn mt-6 px-6 py-3 text-base">
                Voir les créneaux libres
              </a>
            )}
            <QrCard b={b} whatsapp={whatsapp} />
          </div>
          <ContactForm b={b} />
        </div>
      </section>

      {deal && <DealModal d={deal} b={b} whatsapp={whatsapp} onClose={() => setDeal(null)} />}
      {gallery !== false && <Gallery b={b} items={catalog} start={gallery} onClose={() => setGallery(false)} />}

      {wa && (
        <a href={wa} target="_blank" rel="noreferrer" aria-label="Écrire sur WhatsApp" className="fixed bottom-6 right-6 z-30 hidden h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-float transition hover:scale-105 sm:grid">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.6 11.6 0 0 1-4.5-4c-.3-.5-1-1.5-1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2Z" />
          </svg>
        </a>
      )}

      {/* Barre d'action sur téléphone */}
      <div className="sticky bottom-14 z-20 flex gap-2 border-t border-line bg-white p-3 sm:hidden">
        <a href={cta.href} className="cx-btn flex-1">
          {cta.label}
        </a>
        <a href={chatUrl(b)} className="cx-btn-ghost">
          💬 Discuter
        </a>
      </div>
    </div>
  );
}

/* Fenêtre d'un bon plan : détails, puis réserver (page de réservation ou WhatsApp avec la demande prête). */
function DealModal({ d, b, whatsapp, onClose }: { d: Deal; b: BusinessDetail; whatsapp: string | null; onClose: () => void }) {
  const item = [...b.services, ...b.products].find((i) => i.name === d.item);
  const text = `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX. Je souhaite profiter du bon plan « ${d.title} »${d.price !== null ? ` à ${formatPrice(d.price)}` : ''}.`;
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

function ExpressRequest({ b, whatsapp }: { b: BusinessDetail; whatsapp: string }) {
  const config = EXPRESS[b.sector] ?? EXPRESS.pro;
  const [f, setF] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const options = [...b.services, ...(b.vehicles ?? []), ...(b.classes ?? []), ...b.products].map((i) => i.name);
  const uniq = [...new Set(options)];
  const value = (field: ExpressField) => {
    const v = f[field.key];
    if (!v) return null;
    if (field.type === 'date') return new Date(v).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    if (field.type === 'time') return v.replace(':', 'h');
    return v;
  };
  const text = [
    `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX.`,
    `${config.title} :`,
    ...config.fields.map((field) => (value(field) ? `• ${field.label} : ${value(field)}` : null)),
  ].filter(Boolean).join('\n');
  const cols = config.fields.length >= 5 ? 'lg:grid-cols-[1.3fr_1fr_0.8fr_1.1fr_1.1fr_auto]' : config.fields.length === 4 ? 'lg:grid-cols-[1.3fr_1fr_1fr_1.2fr_auto]' : 'lg:grid-cols-[1.4fr_1fr_1.4fr_auto]';

  return (
    <form
      className="rounded-2xl bg-white p-4 text-ink shadow-float sm:rounded-3xl sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        window.open(waLink(whatsapp, text)!, '_blank', 'noopener');
      }}
    >
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-lg font-bold text-navy sm:text-xl">{config.title}</span>
        <span className="hidden text-sm text-muted sm:inline">Remplissez, WhatsApp s’ouvre avec votre demande prête.</span>
      </p>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-white sm:hidden">
          Faire ma demande en 1 minute
        </button>
      )}
      <div className={`mt-4 gap-3 sm:grid sm:grid-cols-2 lg:items-end ${cols} ${open ? 'grid' : 'hidden'}`}>
        {config.fields.map((field) => (
          <label key={field.key} className="block text-sm">
            <span className="mb-1 block font-medium text-muted">
              {field.icon && <span aria-hidden className="mr-1">{field.icon}</span>}
              {field.label}
            </span>
            {field.type === 'choice' ? (
              <select className="cx-input" value={f.choice ?? ''} onChange={(e) => setF({ ...f, choice: e.target.value })}>
                <option value="">Choisir…</option>
                {uniq.map((o) => (
                  <option key={o}>{o}</option>
                ))}
                <option>Autre demande</option>
              </select>
            ) : (
              <input
                type={field.type}
                className="cx-input"
                placeholder={field.placeholder}
                value={f[field.key] ?? ''}
                onChange={(e) => setF({ ...f, [field.key]: e.target.value })}
              />
            )}
          </label>
        ))}
        <button type="submit" className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white shadow-card hover:brightness-95 sm:col-span-2 lg:col-span-1">
          Envoyer sur WhatsApp
        </button>
      </div>
    </form>
  );
}

/* « Pour vos arrivées à l'aéroport » : la fin de phrase change toutes les 2,5 s. */
function RotatingFor({ phrases }: { phrases: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % phrases.length), 2500);
    return () => clearInterval(t);
  }, [phrases.length]);
  return (
    <>
      <p className="mt-3 text-xl text-white/85 md:hidden">
        Pour{' '}
        <span key={i} className="inline-block animate-[cxfade_.5s_ease] border-b-2 border-sun font-semibold text-sun">
          {phrases[i]}
        </span>
      </p>
      {/* Ordinateur : tout est lisible d'un coup, sans texte qui défile. */}
      <p className="mt-3 hidden text-lg text-white/85 md:block">
        Pour <span className="font-semibold text-sun">{phrases.slice(0, 3).join(', ')}</span>
      </p>
    </>
  );
}

/* QR code de la fiche : ouvre WhatsApp avec l'entreprise (ou la fiche si pas de WhatsApp). */
function QrCard({ b, whatsapp, compact = false }: { b: BusinessDetail; whatsapp: string | null; compact?: boolean }) {
  const target = waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX.`) ?? (typeof window !== 'undefined' ? window.location.href : '');
  if (!target) return null;
  const qr = encodeQr(target, 'M');
  const box = qr.size + 8;
  return (
    <div className={`mt-6 flex items-center gap-4 rounded-2xl bg-white p-4 text-ink ${compact ? 'w-fit' : ''}`}>
      <svg viewBox={`0 0 ${box} ${box}`} className={compact ? 'h-24 w-24' : 'h-28 w-28 sm:h-32 sm:w-32'} shapeRendering="crispEdges" role="img" aria-label="QR code">
        <rect width={box} height={box} fill="#fff" />
        <path d={qrPath(qr)} fill="#2B1A3D" />
      </svg>
      <div className="text-sm">
        <b className="block font-display text-base">Scannez pour {whatsapp ? 'écrire sur WhatsApp' : 'ouvrir cette page'}</b>
        <span className="text-muted">Avec l’appareil photo de votre téléphone, {b.name} vous répond directement.</span>
      </div>
    </div>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-4 sm:mb-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-green-text sm:text-sm">{kicker}</p>
      <h2 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
    </div>
  );
}

/* Réserver : la page de réservation si la prestation y est, sinon WhatsApp avec la demande prête. */
function ReserveButton({ item, b, whatsapp, className = '' }: { item: Item; b: BusinessDetail; whatsapp: string | null; className?: string }) {
  const href = b.booking && item.bookable ? reserveUrl(b, item.id) : waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX. Je souhaite réserver : ${item.name}.`) ?? '#contact';
  return (
    <a href={href} target={href.startsWith('https://wa.me') ? '_blank' : undefined} rel="noreferrer" className={`inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold sm:px-4 sm:text-sm text-white shadow-card hover:brightness-95 ${className}`}>
      Réserver
    </a>
  );
}

function NeedCard({ name }: { name: string }) {
  return (
    <li className="relative col-span-2 flex flex-col justify-center overflow-hidden rounded-xl bg-navy p-5 text-white sm:col-span-1 sm:rounded-2xl sm:p-6">
      <span aria-hidden className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full border border-sun/30" />
      <h3 className="font-display text-lg font-bold sm:text-xl">Un besoin particulier ?</h3>
      <p className="mt-2 text-sm text-white/80">Décrivez votre demande, {name} vous propose la solution adaptée.</p>
      <a href="#contact" className="mt-5 self-start rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-navy hover:brightness-95">
        Préparer ma demande →
      </a>
    </li>
  );
}

function ItemGrid({ items, sector, b, whatsapp, onDetails, extra }: { items: Item[]; sector: string; b: BusinessDetail; whatsapp: string | null; onDetails: (i: Item) => void; extra?: React.ReactNode }) {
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
              <ReserveButton item={i} b={b} whatsapp={whatsapp} className="w-full justify-center sm:w-auto" />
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

/* Titre : la partie après la première virgule passe en couleur (« Location de voiture, avec chauffeur »). */
function Headline({ text }: { text: string }) {
  const at = text.indexOf(',');
  return (
    <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-6xl">
      {at > 0 ? (
        <>
          {text.slice(0, at)}
          <span className="block text-sun">{text.slice(at + 1).trim()}</span>
        </>
      ) : (
        text
      )}
    </h1>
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
    <div className="mx-auto max-w-page px-4 py-20 text-center">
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

/** Page de réservation de ConnectlyX pour cette entreprise (et la prestation choisie). */
function reserveUrl(b: BusinessDetail, item?: number): string {
  return `/reserver/?s=${encodeURIComponent(b.slug)}${item ? `&item=${item}` : ''}`;
}

/** Discussion dans l'app avec l'entreprise et son assistant IA. */
function chatUrl(b: BusinessDetail): string {
  return `/discussion/?s=${encodeURIComponent(b.slug)}`;
}
