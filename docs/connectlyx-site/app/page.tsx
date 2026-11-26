import { Suspense } from 'react';
import { Directory } from '@/components/Directory';
import { PRO_URL } from '@/lib/api';

const STEPS = [
  { title: 'Cherchez', text: 'Une prestation, une activité ou une ville : l’annuaire filtre en direct.' },
  { title: 'Comparez', text: 'Prestations, prix, adresses : tout est sur la fiche de l’entreprise.' },
  { title: 'Réservez ou écrivez', text: 'Choisissez votre créneau en ligne ou envoyez votre question.' },
  { title: 'Recevez la réponse', text: 'L’entreprise vous répond sur WhatsApp, rappel du rendez-vous compris.' },
];

const PERKS = [
  { title: 'Des entreprises actives', text: 'Chaque fiche est publiée par l’entreprise elle-même, depuis l’outil qu’elle utilise tous les jours.' },
  { title: 'Des prix affichés', text: 'Prestations et tarifs viennent directement de leur catalogue, sans surprise.' },
  { title: 'Votre demande arrive au bon endroit', text: 'Pas de formulaire perdu : votre message devient une tâche suivie par l’équipe.' },
];

const FAQ = [
  { q: 'ConnectlyX est-il gratuit ?', a: 'Oui, pour vous comme client. Vous cherchez, vous écrivez et vous réservez sans créer de compte.' },
  { q: 'Comment l’entreprise me répond-elle ?', a: 'Sur WhatsApp, au numéro que vous indiquez. Après une réservation, vous recevez aussi un lien pour annuler si besoin.' },
  { q: 'Que deviennent mes coordonnées ?', a: 'Elles sont transmises uniquement à l’entreprise que vous contactez, pour vous répondre. Elles ne sont ni revendues ni partagées.' },
  { q: 'Mon entreprise peut-elle apparaître ici ?', a: 'Oui : toute entreprise qui utilise ClientlyX publie sa vitrine en quelques minutes, depuis ses paramètres.' },
];

export default function Home() {
  return (
    <>
      <Suspense fallback={<div className="cx-network h-[420px]" />}>
        <Directory />
      </Suspense>

      <section className="bg-soft">
        <div className="mx-auto max-w-page px-4 py-16">
          <h2 className="font-display text-3xl font-bold">Comment ça marche</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-line bg-white p-5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-navy font-display font-bold text-sun">{i + 1}</span>
                <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-16">
        <h2 className="font-display text-3xl font-bold">Pourquoi passer par ConnectlyX</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PERKS.map((p) => (
            <div key={p.title} className="rounded-2xl border-l-4 border-green bg-white p-5 shadow-card">
              <h3 className="font-display text-lg font-bold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16">
        <h2 className="font-display text-3xl font-bold">Questions fréquentes</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl border border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span aria-hidden className="text-xl text-green transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-green p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Vous êtes un professionnel ?</h2>
            <p className="mt-2 max-w-xl text-white/90">Gérez vos clients, vos rendez-vous et WhatsApp avec ClientlyX, et apparaissez sur ConnectlyX.</p>
          </div>
          <a href={`${PRO_URL}/?utm_source=connectlyx`} className="rounded-xl bg-white px-5 py-3 font-semibold text-green-text hover:bg-sun hover:text-navy">
            Découvrir ClientlyX
          </a>
        </div>
      </section>
    </>
  );
}
