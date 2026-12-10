import type { Metadata } from 'next';
import ContactForm from '@/components/pro/ContactForm';
import { demoUrl } from '@/components/pro/ProChrome';
import LineIcon, { type IconName } from '@/components/pro/LineIcon';
import { WHATSAPP_DISPLAY } from '@/lib/pro';

export const metadata: Metadata = {
  title: 'Contact · Belyah pour les pros',
  description: 'Une question, une démo ? L’équipe Belyah vous répond sur WhatsApp, à Libreville et partout au Gabon.',
};

const INFOS: [IconName, string, React.ReactNode][] = [
  ['whatsapp', 'WhatsApp', <a key="w" href={demoUrl} target="_blank" rel="noreferrer" className="font-semibold text-green-text hover:underline">{WHATSAPP_DISPLAY}</a>],
  ['pin', 'Où nous trouver', 'Libreville, Gabon · accompagnement à distance partout en Afrique francophone'],
  ['clock', 'Horaires', 'Du lundi au samedi, de 8 h à 19 h'],
  ['bolt', 'Délai de réponse', 'En général dans la journée'],
];

export default function Page() {
  return (
    <section className="bg-soft">
      <div className="mx-auto grid max-w-wide gap-10 px-4 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold text-green-text">Contact</p>
          <h1 className="mt-1 font-display text-4xl font-bold leading-tight text-navy md:text-5xl">Parlons de votre salon.</h1>
          <p className="mt-4 max-w-md text-lg text-muted">Une question, une démo, de l’aide pour démarrer ? Écrivez-nous : une vraie personne vous répond.</p>
          <ul className="mt-8 space-y-5">
            {INFOS.map(([icon, title, text]) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#E8F4F2] text-green-text"><LineIcon name={icon} /></span>
                <span><b className="block text-navy">{title}</b><span className="text-muted">{text}</span></span>
              </li>
            ))}
          </ul>
          <a href={demoUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-green px-7 font-semibold text-white hover:brightness-95"><LineIcon name="whatsapp" /> Écrire sur WhatsApp</a>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
