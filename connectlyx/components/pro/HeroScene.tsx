/*
 * Haut du site pro, à droite du titre : l'ordinateur (Dashboard réel du salon de démo) incliné en 3D,
 * le téléphone devant avec la prise de RDV par l'Assistant IA, et trois notifications.
 */
const NOTES = [
  { icon: '✅', title: 'Rappels envoyés', text: '9 clientes prévenues pour demain', pos: 'hidden sm:flex left-[30%] top-[-4%]', delay: '0.5s' },
  { icon: '📅', title: 'Nouveau RDV', text: 'Awa · Tresses · samedi 10 h', pos: 'flex left-0 bottom-[2%] sm:left-[-4%] sm:bottom-[8%]', delay: '1.4s' },
  { icon: '💰', title: '+15 000 F encaissés', text: 'Airtel Money · Tresses', pos: 'hidden sm:flex left-[30%] bottom-[-4%]', delay: '2.3s' },
];

const CHAT: [string, string, string[]?][] = [
  ['out', 'Bonsoir 😊 je voudrais un rendez-vous samedi'],
  ['in', 'Bonsoir Awa ! Quelle prestation ?', ['Tresses', 'Soin visage', 'Ongles']],
  ['out', 'Tresses'],
  ['in', 'Tresses · 3 h · 15 000 F. Quelle heure ?', ['9 h', '10 h', '14 h 30']],
  ['out', '10 h'],
  ['in', 'Avec Mireille ou Grâce ?'],
  ['out', 'Mireille 🙏'],
];

export default function HeroScene() {
  return (
    <div className="bx-scene relative mx-auto w-full max-w-[900px] pb-12 pt-10 sm:pb-14" aria-label="Aperçu du logiciel Belyah Pro">
      <style>{`
        .bx-scene { perspective: 1800px; }
        .bx-scene .bx-3d { transform: rotateY(-14deg) rotateX(6deg) rotateZ(1deg); transform-style: preserve-3d; transition: transform .8s cubic-bezier(.2,.8,.2,1); }
        .bx-scene:hover .bx-3d { transform: rotateY(-6deg) rotateX(3deg); }
        .bx-scene .bx-pop { opacity: 0; transform: translateY(12px) scale(.96); animation: bxPop .6s cubic-bezier(.2,.8,.2,1) forwards; }
        @keyframes bxPop { to { opacity: 1; transform: none; } }
        .bx-scene .bx-float { animation: bxFloat 6s ease-in-out infinite; }
        @keyframes bxFloat { 50% { transform: translateY(-10px); } }
        @media (prefers-reduced-motion: reduce) { .bx-scene .bx-pop, .bx-scene .bx-float { animation: none; opacity: 1; transform: none; } .bx-scene .bx-3d { transition: none; } }
      `}</style>

      <div className="pointer-events-none absolute inset-[4%] -z-0 rounded-[40%] bg-gradient-to-br from-[#16807A]/30 via-[#E8C07D]/25 to-transparent blur-3xl" aria-hidden />

      {/* Ordinateur incliné */}
      <div className="bx-3d relative z-10 mr-[14%] hidden sm:block">
        <div className="rounded-t-[16px] bg-[#0F3D3E] p-[1.6%] shadow-[30px_50px_90px_-30px_rgba(15,61,62,.6)] ring-1 ring-black/20">
          <div className="aspect-[16/10] overflow-hidden rounded-[6px] bg-white">
            <img src="/images/pro/dashboard.jpg" alt="Dashboard Belyah Pro : chiffres du jour, top des prestations, paiements et clientes à relancer" className="h-full w-full object-cover object-top" />
          </div>
        </div>
        <div className="mx-auto h-3 w-[110%] -translate-x-[4.5%] rounded-b-2xl bg-gradient-to-b from-[#e3ebe9] to-[#a9bab6] shadow-[0_20px_30px_-10px_rgba(0,0,0,.35)]" aria-hidden />
      </div>

      {/* Téléphone devant : prise de RDV par l'Assistant IA */}
      <div className="bx-float relative z-20 mx-auto w-[260px] sm:absolute sm:right-0 sm:top-[0%] sm:w-[33%] sm:min-w-[240px]">
        <div className="rounded-[36px] bg-[#0b1b1c] p-[7px] shadow-[0_40px_70px_-20px_rgba(0,0,0,.6)] ring-1 ring-black/40">
          <div className="overflow-hidden rounded-[30px] bg-[#ECE5DD] text-left">
            <div className="flex items-center gap-2 bg-[#075E54] px-3 pb-2 pt-5 text-white">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#E8C07D] text-[10px] font-bold text-[#0F3D3E]">KB</span>
              <span className="min-w-0 leading-tight">
                <b className="block truncate text-[12px]">Salon Kalia Beauté</b>
                <small className="block truncate text-[9.5px] text-white/80">✨ Assistant IA · répond 24 h/24</small>
              </span>
            </div>
            <div className="space-y-1.5 px-2 py-2.5 text-[11.5px] leading-snug">
              {CHAT.map(([who, text, btns], i) =>
                who === 'out' ? (
                  <p key={i} className="ml-auto w-fit max-w-[82%] rounded-lg rounded-tr-none bg-[#DCF8C6] px-2 py-1 text-gray-800 shadow-sm">{text}</p>
                ) : (
                  <div key={i} className="max-w-[92%]">
                    <p className="w-fit rounded-lg rounded-tl-none bg-white px-2 py-1 text-gray-800 shadow-sm">
                      <span className="block text-[8.5px] font-bold text-[#16807A]">✨ Assistant IA</span>
                      {text}
                    </p>
                    {btns && (
                      <span className="mt-1 grid grid-cols-3 gap-1">
                        {btns.map((b) => <span key={b} className="truncate rounded-md bg-white py-1 text-center text-[9.5px] font-semibold text-[#00A5F4] shadow-sm">{b}</span>)}
                      </span>
                    )}
                  </div>
                ),
              )}
              <p className="w-fit max-w-[92%] rounded-lg rounded-tl-none bg-white px-2 py-1 text-gray-800 shadow-sm">
                <b className="block text-[#0F3D3E]">✅ C’est réservé !</b>
                Samedi 12 déc. · 10 h · Tresses avec Mireille
              </p>
            </div>
          </div>
        </div>
      </div>

      {NOTES.map((n) => (
        <div
          key={n.title}
          className={`bx-pop absolute z-30 ${n.pos} items-center gap-2.5 rounded-2xl bg-white/95 px-3 py-2 text-left shadow-[0_18px_40px_-16px_rgba(15,61,62,.5)] ring-1 ring-[#0F3D3E]/10 backdrop-blur`}
          style={{ animationDelay: n.delay }}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#E8F4F2] text-base" aria-hidden>{n.icon}</span>
          <span className="leading-tight">
            <b className="block text-[12.5px] text-[#0F3D3E]">{n.title}</b>
            <small className="text-[11px] text-gray-500">{n.text}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
