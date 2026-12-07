import type { Metadata } from 'next';
import Link from 'next/link';
import LineIcon, { type IconName } from '@/components/pro/LineIcon';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'À propos · Belyah pour les pros',
  description: 'Belyah est née à Libreville pour aider les salons, instituts, spas et coachs africains à remplir leur agenda et fidéliser leurs clientes.',
};

const VALUES: [IconName, string, string][] = [
  ['globe', 'Pensé pour l’Afrique', 'Airtel Money et Moov Money, WhatsApp au cœur de tout, des prix en FCFA adaptés aux petites structures.'],
  ['hands', 'Proche des pros', 'Un accompagnement humain sur WhatsApp, pour démarrer en quelques minutes, sans formation compliquée.'],
  ['sparkles', 'Simple et utile', 'Seulement ce qui fait gagner des clientes et du temps : réservation, rappels, fiches clientes, fidélité, caisse.'],
  ['lock', 'Vos données restent à vous', 'Vos clientes et vos chiffres vous appartiennent. Nous ne les vendons jamais.'],
];

export default function Page() {
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-24">
          <p className="text-sm font-semibold text-green-text">À propos</p>
          <h1 className="mt-2 text-balance font-display text-4xl font-bold leading-tight text-navy md:text-6xl">Faire grandir les pros du bien-être en Afrique.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
            Belyah est née à Libreville d’un constat simple : les salons, instituts, spas et coachs perdent des clientes faute de temps. Rendez-vous pris au téléphone, oublis, relances jamais faites… Nous avons construit l’outil qui s’en occupe pour eux.
          </p>
        </div>
        <div className="mx-auto grid max-w-wide grid-cols-2 gap-3 px-4 pb-14 sm:grid-cols-4">
          {[['/images/accueil/eclat.jpg', 'Beauté'], ['/images/accueil/energie.jpg', 'Sport'], ['/images/accueil/vitalite.jpg', 'Bien-être'], ['/images/accueil/image.jpg', 'Image']].map(([src, label]) => (
            <figure key={src} className="relative overflow-hidden rounded-2xl">
              <img src={src} alt={`Une professionnelle de l’univers ${label}`} className="aspect-[4/5] w-full object-cover object-[92%_center]" loading="lazy" />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-navy">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-wide gap-10 px-4 py-14 md:py-20 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-bold text-navy md:text-4xl">Notre mission</h2>
          <p className="mt-4 text-lg text-muted">Aider chaque professionnelle à mieux connaître ses clientes, mieux communiquer avec elles et remplir son agenda, depuis son téléphone.</p>
          <p className="mt-4 text-lg text-muted">
            Belyah réunit deux espaces : <b className="text-ink">belyah.com</b>, la vitrine où les clientes trouvent et réservent leurs pros, et <b className="text-ink">Belyah Pro</b>, le logiciel qui gère l’agenda, les rappels WhatsApp, l’assistant IA, les fiches clientes et la caisse.
          </p>
          <p className="mt-4 text-lg text-muted">Belyah est une solution de <b className="text-ink">Mercure Solutions</b>, éditeur du logiciel ClientlyX, basé à Libreville (Gabon).</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {VALUES.map(([icon, title, text]) => (
            <li key={title} className="rounded-2xl border border-line bg-white p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#E8F4F2] text-green-text"><LineIcon name={icon} className="h-6 w-6" /></span>
              <b className="mt-3 block font-display text-xl text-navy">{title}</b>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-wide flex-col items-center gap-5 px-4 py-14 text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">Envie de voir Belyah en action ?</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={demoUrl} target="_blank" rel="noreferrer" className="inline-flex h-[52px] items-center justify-center rounded-full bg-green px-7 font-semibold text-white hover:brightness-95">▶ Demander une démo</a>
            <Link href="/pro/contact/" className="inline-flex h-[52px] items-center justify-center rounded-full bg-white px-7 font-semibold text-navy hover:bg-sun">Nous contacter</Link>
          </div>
        </div>
      </section>
    </>
  );
}
