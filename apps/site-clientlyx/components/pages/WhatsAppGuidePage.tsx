import { Icon } from '@/components/Icon';
import { ChatbotMock, RelancesMock, WhatsAppMock, WithPhone } from '@/components/mockups';
import { CtaBand } from '@/components/sections';
import { Button, Container, SectionTitle, StatusBadge } from '@/components/ui';
import { href, linksFor, tr, type Lang } from '@/lib/i18n';
import * as fr from '@/lib/whatsapp';
import * as en from '@/lib/en/whatsapp';

export function WhatsAppGuidePage({ lang }: { lang: Lang }) {
  const links = linksFor(lang);
  const t = (a: string, b: string) => tr(lang, a, b);
  const { columns, connectPrereqs, connectSteps, faq, clientlyxPoints, questions, rules, rows } = lang === 'en' ? en : fr;
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-[#FAFAF9]">
        <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div className="flex min-w-0 flex-col gap-6">
            <p className="text-[13px] font-bold uppercase tracking-[0.16em] text-green-text">{t('WhatsApp pour les PME', 'WhatsApp for small businesses')}</p>
            <h1 className="text-balance font-display text-[2.4rem] font-bold leading-[1.05] tracking-[-0.025em] text-navy sm:text-[3.1rem]">{t('WhatsApp Business pour les PME\u00a0: le guide 2026', 'WhatsApp Business for small businesses: the 2026 guide')}</h1>
            <p className="max-w-xl text-[1.08rem] leading-relaxed text-muted">{t('Vos clients ont WhatsApp dans la poche. Ils vous écrivent le soir, le dimanche, pendant que vous êtes avec quelqu’un. Voici ce qui est permis, ce que ça coûte, et comment répondre et relancer sans y passer vos journées.', 'Your customers have WhatsApp in their pocket. They write to you in the evening, on Sunday, while you are with someone. Here is what is allowed, what it costs, and how to answer and follow up without spending your days on it.')}</p>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-blue-text">{t('Réponse directe', 'Short answer')}</p>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink">{t('Il y a deux façons d’utiliser WhatsApp avec vos clients : l’application WhatsApp Business, gratuite, où quelqu’un écrit à la main ; ou l’API officielle de Meta, branchée sur un logiciel, qui envoie rappels et campagnes en nombre. ClientlyX fonctionne avec les deux : sans l’API, il prépare chaque message et vous l’envoyez en un clic ; avec votre compte API, il envoie et suit les campagnes pour vous.', 'There are two ways to use WhatsApp with your customers: the free WhatsApp Business app, where someone types by hand; or Meta’s official API, connected to software, which sends reminders and campaigns in bulk. ClientlyX works with both: without the API, it prepares each message and you send it in one click; with your API account, it sends and tracks campaigns for you.')}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href={links.demo} variant="dark" size="lg">{t('Voir une démonstration', 'See a demo')}</Button>
              <a href={links.signup} className="inline-flex items-center gap-1.5 whitespace-nowrap px-2 font-semibold text-blue-text">{t('ou commencer l’essai gratuit', 'or start the free trial')} <Icon name="arrow" className="h-4 w-4" /></a>
            </div>
          </div>
          <div className="min-w-0"><WithPhone main={<RelancesMock />} phone={<WhatsAppMock />} /></div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={t('Ce que vos clients vous écrivent', 'What your customers write to you')} title={t('Les mêmes questions, tous les jours.', 'The same questions, every day.')} lead={t('Dans une PME de proximité, les messages se ressemblent d’un client à l’autre. C’est ce qui rend WhatsApp si utile, et si prenant quand on répond à la main.', 'In a local business, messages look alike from one customer to the next. That is what makes WhatsApp so useful, and so time-consuming when you answer by hand.')} />
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {questions.map((q) => (
              <li key={q.q} className="flex flex-col gap-2 bg-white p-6">
                <p className="font-display text-[18px] font-bold leading-snug text-navy">{q.q}</p>
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-green-text">{q.who}</p>
                <p className="text-[14.5px] leading-relaxed text-muted">{q.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-y border-line bg-soft py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle eyebrow={t('Comparer', 'Compare')} title={t('L’application ou ClientlyX\u00a0: la vraie différence.', 'The app or ClientlyX: the real difference.')} />
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-5" />
                  {columns.map((c, i) => (
                    <th key={c} scope="col" className={`p-5 font-display text-[15px] font-bold ${i === 2 ? 'text-blue-text' : 'text-navy'}`}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b border-line last:border-b-0">
                    <th scope="row" className="p-5 font-semibold text-navy">{r.label}</th>
                    {r.cells.map((c, i) => (
                      <td key={i} className={`p-5 ${i === 0 ? 'text-muted' : 'text-ink'}`}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <SectionTitle eyebrow={t('Les règles à connaître', 'The rules to know')} title={t('Ce que WhatsApp permet, et ce qu’il interdit.', 'What WhatsApp allows, and what it forbids.')} lead={t('Ces règles viennent de Meta et des lois sur les données personnelles. ClientlyX les applique pour vous.', 'These rules come from Meta and from personal data laws. ClientlyX applies them for you.')} />
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {rules.map((r, i) => (
              <li key={r.t} className="flex flex-col gap-2 bg-white p-6">
                <span className="text-[12px] font-bold tabular-nums tracking-[0.14em] text-muted">{String(i + 1).padStart(2, '0')}</span>
                <p className="font-display text-[17px] font-bold text-navy">{r.t}</p>
                <p className="text-[14.5px] leading-relaxed text-muted">{r.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="connexion" className="scroll-mt-24 border-y border-line bg-soft py-20">
        <Container className="flex flex-col gap-12">
          <SectionTitle eyebrow={t('Connecter l’API WhatsApp', 'Connect the WhatsApp API')} title={t('Votre compte API branché sur ClientlyX en 7 étapes.', 'Your API account connected to ClientlyX in 7 steps.')} lead={t('Chaque entreprise connecte son propre compte WhatsApp Business. Comptez une demi-heure, puis le temps que Meta valide vos modèles de message. Les messages envoyés par l’API sont facturés par Meta, directement sur votre compte.', 'Each business connects its own WhatsApp Business account. Allow half an hour, then the time Meta takes to approve your message templates. Messages sent through the API are billed by Meta, directly to your account.')} />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.55fr]">
            <div className="flex min-w-0 flex-col gap-6">
              <div className="rounded-2xl border border-line bg-white p-6">
                <p className="font-display text-[17px] font-bold text-navy">{t('Avant de commencer', 'Before you start')}</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {connectPrereqs.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-green-soft text-green-text"><Icon name="check" className="h-3 w-3" strokeWidth={3} /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <WhatsAppSettingsMock lang={lang} />
              <div className="rounded-2xl border border-line bg-white p-6">
                <p className="font-display text-[17px] font-bold text-navy">{t('Vous le faites seul, en quelques minutes', 'You do it yourself, in a few minutes')}</p>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{t('ClientlyX vous guide étape par étape et envoie un message de test pour vérifier que tout marche. Bloqué\u00a0? Notre support répond sur WhatsApp.', 'ClientlyX guides you step by step and sends a test message to check everything works. Stuck? Our support answers on WhatsApp.')}</p>
                <a href={href(lang, '/contact')} className="mt-4 inline-flex items-center gap-1.5 font-semibold text-blue-text">{t('Contacter le support', 'Contact support')} <Icon name="arrow" className="h-4 w-4" /></a>
              </div>
            </div>
            <ol className="flex flex-col gap-3">
              {connectSteps.map((s, i) => (
                <li key={s.t} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[15px] font-bold text-white ${s.where === 'ClientlyX' ? 'bg-green' : 'bg-navy'}`}>{i + 1}</span>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-[16.5px] font-bold text-navy">{s.t}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${s.where === 'ClientlyX' ? 'bg-green-soft text-green-text' : 'bg-blue-soft text-blue-text'}`}>{s.where === 'ClientlyX' ? t('Dans ClientlyX', 'In ClientlyX') : t('Chez Meta', 'At Meta')}</span>
                    </div>
                    <p className="text-[14.5px] leading-relaxed text-muted">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="bg-navy py-20 text-white">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-8">
            <SectionTitle light eyebrow={t('Ce que fait ClientlyX', 'What ClientlyX does')} title={t('Répondre, rappeler, relancer, au nom de votre établissement.', 'Answer, remind, follow up, in your business’s name.')} />
            <ul className="grid gap-4 sm:grid-cols-2">
              {clientlyxPoints.map((m) => (
                <li key={m.title} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display text-[16.5px] font-bold">{m.title}</p>
                    <StatusBadge status={m.status} lang={lang} />
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#C9D6E3]">{m.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center"><ChatbotMock /></div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionTitle center eyebrow={t('Questions fréquentes', 'FAQ')} title={t('WhatsApp et ClientlyX, en clair.', 'WhatsApp and ClientlyX, made clear.')} />
          <div className="mx-auto flex w-full max-w-3xl flex-col divide-y divide-line rounded-2xl border border-line bg-white">
            {faq.map((o) => (
              <details key={o.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[17px] font-bold text-navy [&::-webkit-details-marker]:hidden">
                  {o.q}
                  <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="pt-3 text-[15.5px] leading-relaxed text-muted">{o.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

// Aperçu de Paramètres › WhatsApp dans l'application (valeurs fictives).
function WhatsAppSettingsMock({ lang }: { lang: Lang }) {
  const t = (a: string, b: string) => tr(lang, a, b);
  const fields = [
    [t('Identifiant du numéro', 'Phone number ID'), '10234••••••5678'],
    [t('Identifiant du compte WhatsApp', 'WhatsApp account ID'), '20456••••••3412'],
    [t('Jeton d’accès permanent', 'Permanent access token'), 'EAAG••••••••••••••••'],
    [t('Clé secrète de l’application', 'App secret'), '••••••••••••••••'],
  ];
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-float">
      <div className="flex items-center justify-between border-b border-line bg-[#FAFAF9] px-5 py-3">
        <p className="text-[13px] font-semibold text-navy">{t('Paramètres › WhatsApp', 'Settings › WhatsApp')}</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-green-soft px-2.5 py-0.5 text-[11.5px] font-semibold text-green-text"><Icon name="check" className="h-3 w-3" strokeWidth={3} /> {t('Connecté', 'Connected')}</span>
      </div>
      <div className="flex flex-col gap-3 p-5">
        {fields.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <p className="text-[12px] font-semibold text-muted">{label}</p>
            <p className="rounded-lg border border-line bg-soft px-3 py-2 font-mono text-[12.5px] text-ink">{value}</p>
          </div>
        ))}
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-semibold text-muted">{t('Adresse du webhook, à copier chez Meta', 'Webhook address, to copy at Meta')}</p>
          <p className="truncate rounded-lg border border-dashed border-blue/50 bg-blue-soft/50 px-3 py-2 font-mono text-[12px] text-blue-text">https://app.clientlyx.com/webhooks/whatsapp/k7Qp…</p>
        </div>
        <div className="mt-1 flex gap-2">
          <span className="inline-flex h-9 items-center rounded-lg bg-navy px-4 text-[13px] font-semibold text-white">{t('Tester', 'Test')}</span>
          <span className="inline-flex h-9 items-center rounded-lg border border-line px-4 text-[13px] font-semibold text-navy">{t('Envoyer un message de test', 'Send a test message')}</span>
        </div>
      </div>
    </div>
  );
}
