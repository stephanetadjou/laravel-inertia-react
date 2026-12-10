import { ContactChannels } from '@/components/ContactChannels';
import { ContactWhatsApp } from '@/components/ContactWhatsApp';
import { Icon } from '@/components/Icon';
import { Container } from '@/components/ui';
import { href, linksFor, tr, type Lang, withBase } from '@/lib/i18n';
import { WHATSAPP_DISPLAY } from '@/lib/site';

// Page Contact (maquette de STEPH2 du 26/11/2026) : message composé sur la page
// et ouvert dans WhatsApp, canaux (WhatsApp, e-mail, heure de Libreville),
// étapes suivantes et liens rapides. Rien n'est envoyé sans le visiteur.

export function ContactPage({ lang }: { lang: Lang }) {
  const links = linksFor(lang);
  const t = (fr: string, en: string) => tr(lang, fr, en);

  const steps = [
    ['01', t('Vous écrivez', 'You write'), t('Votre message s’ouvre dans WhatsApp, prêt à partir. Rien n’est enregistré sans votre envoi.', 'Your message opens in WhatsApp, ready to go. Nothing is saved until you send it.')],
    ['02', t('Nous répondons', 'We answer'), t('Une personne de l’équipe vous répond directement sur WhatsApp, dans la journée.', 'Someone from the team answers you directly on WhatsApp, the same day.')],
    ['03', t('On avance ensemble', 'We move forward together'), t('Démo, mise en place, aide : la suite se fait à votre rythme, sur votre activité.', 'Demo, setup, help: the next steps go at your pace, on your business.')],
  ];
  const quick = [
    [t('Déjà client', 'Already a customer'), t('Accéder à mon espace', 'Go to my account'), links.login],
    [t('Envie de voir', 'Want to see it'), t('Voir la démo', 'See the demo'), href(lang, '/demo')],
    [t('Prix', 'Pricing'), t('Comparer les offres', 'Compare plans'), href(lang, '/tarifs')],
  ];

  return (
    <>
      <section className="border-b border-line">
        <Container>
          <ContactWhatsApp
            lang={lang}
            intro={
              <div className="flex flex-col gap-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-navy">
                Contact <span className="text-muted">/ {t('Réponse humaine sur WhatsApp', 'A human answer on WhatsApp')}</span>
              </p>
              <h1 className="font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.025em] text-navy sm:text-[3.4rem]">
                {t('Parlons de votre', 'Let’s talk about your')} <span className="text-green-text">{t('service client.', 'customer service.')}</span>
              </h1>
              <p className="max-w-lg text-[1.08rem] leading-relaxed text-muted">
                {t(
                  'Racontez-nous comment vous travaillez avec vos clients sur WhatsApp. Nous vous montrons ce que ClientlyX peut changer, sans engagement.',
                  'Tell us how you work with your customers on WhatsApp. We show you what ClientlyX can change, with no commitment.',
                )}
              </p>
              <div id="merci" className="hidden rounded-2xl bg-green-soft p-4 text-[15px] font-semibold text-green-text target:block">
                {t('Merci, votre demande est bien arrivée. Nous vous écrivons sur WhatsApp dans la journée.', 'Thank you, your request has arrived. We will write to you on WhatsApp today.')}
              </div>
            </div>
            }
          />
        </Container>
      </section>

      <section className="border-b border-line py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted">01 / {t('Canaux directs', 'Direct channels')}</p>
            <div className="flex flex-col gap-3">
              <h2 className="font-display text-[2rem] font-bold leading-tight tracking-[-0.02em] text-navy sm:text-[2.4rem]">
                {t('Ou choisissez', 'Or choose')} <span className="text-green-text">{t('votre canal.', 'your channel.')}</span>
              </h2>
              <p className="text-[15.5px] text-muted">{t('Les mêmes personnes vous répondent, quel que soit le canal.', 'The same people answer you, whatever the channel.')}</p>
            </div>
          </div>
          <ContactChannels lang={lang} whatsappUrl={links.whatsapp} whatsappDisplay={WHATSAPP_DISPLAY} />
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted">02 / {t('Après votre message', 'After your message')}</p>
            <h2 className="font-display text-[2rem] font-bold leading-tight tracking-[-0.02em] text-navy sm:text-[2.4rem]">
              {t('Et ensuite ?', 'What next?')} <span className="text-green-text">{t('Trois étapes.', 'Three steps.')}</span>
            </h2>
          </div>
          <div className="overflow-hidden rounded-3xl border border-line">
            <ol className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
              {steps.map(([n, title, text], i) => (
                <li key={n} className="flex flex-col gap-3 p-7">
                  <span className="flex items-center justify-between text-[12px] font-bold text-muted">
                    <span>{n}</span>
                    <Icon name={['message', 'users', 'arrow'][i]} className="h-4 w-4" />
                  </span>
                  <p className="font-display text-[18px] font-bold text-navy">{title}</p>
                  <p className="text-[14.5px] leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ol>
            <div className="grid divide-y divide-line border-t border-line md:grid-cols-3 md:divide-x md:divide-y-0">
              {quick.map(([eyebrow, label, to]) => (
                <a key={label} href={withBase(to)} className="group flex items-end justify-between gap-4 p-6 hover:bg-soft">
                  <span className="flex flex-col gap-1">
                    <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">{eyebrow}</span>
                    <span className="font-semibold text-navy">{label}</span>
                  </span>
                  <Icon name="arrow" className="h-4 w-4 -rotate-45 text-navy transition group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
