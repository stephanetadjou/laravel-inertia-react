/*
 * Haut du site pro : mise en scène du logiciel. Un ordinateur avec le Dashboard (capture réelle du
 * salon de démo), un téléphone avec le rappel WhatsApp reçu par la cliente, et trois notifications
 * qui apparaissent l'une après l'autre. Sur téléphone : le téléphone et une notification seulement.
 */
const NOTES = [
  { icon: '📅', title: 'Nouveau RDV', text: 'Awa · Tresses · demain 10 h', pos: 'right-1 top-[-3%] sm:right-auto sm:left-[-2%] sm:top-[18%] flex', delay: '0.6s' },
  { icon: '💰', title: '+15 000 F encaissés', text: 'Airtel Money · Soin visage', pos: 'hidden sm:flex left-[6%] bottom-[8%]', delay: '1.6s' },
  { icon: '✅', title: 'Rappels envoyés', text: '9 clientes prévenues pour demain', pos: 'hidden sm:flex right-[24%] top-[-4%]', delay: '2.6s' },
];

export default function HeroScene() {
  return (
    <div className="bx-scene relative mx-auto mt-4 w-full max-w-6xl px-2 pb-6 sm:px-6" aria-label="Aperçu du logiciel Belyah Pro">
      <style>{`
        .bx-scene .bx-pop { opacity: 0; transform: translateY(12px) scale(.96); animation: bxPop .6s cubic-bezier(.2,.8,.2,1) forwards; }
        @keyframes bxPop { to { opacity: 1; transform: none; } }
        .bx-scene .bx-float { animation: bxFloat 6s ease-in-out infinite; }
        @keyframes bxFloat { 50% { transform: translateY(-8px); } }
        .bx-scene .bx-laptop { transition: transform .6s ease; }
        .bx-scene:hover .bx-laptop { transform: perspective(1600px) rotateX(2deg) translateY(-4px); }
        @media (prefers-reduced-motion: reduce) { .bx-scene .bx-pop, .bx-scene .bx-float { animation: none; opacity: 1; transform: none; } }
      `}</style>

      {/* Halo émeraude et sable */}
      <div className="pointer-events-none absolute inset-x-[8%] top-[10%] bottom-0 -z-0 rounded-[40%] bg-gradient-to-br from-[#16807A]/25 via-[#E8C07D]/20 to-transparent blur-3xl" aria-hidden />

      {/* Ordinateur : Dashboard */}
      <div className="bx-laptop relative z-10 mx-auto hidden w-[88%] sm:block">
        <div className="rounded-t-[18px] border border-[#0F3D3E]/20 bg-[#0F3D3E] p-[1.4%] shadow-[0_40px_80px_-30px_rgba(15,61,62,.55)]">
          <div className="mb-[1%] flex gap-1.5 px-1" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>
          <div className="aspect-[16/9] overflow-hidden rounded-md bg-white">
            <img src="/images/pro/dashboard.jpg" alt="Dashboard Belyah Pro : chiffres du jour, top des prestations et moyens de paiement" className="h-full w-full object-cover object-[0_8%]" />
          </div>
        </div>
        <div className="mx-auto h-3 w-[108%] -translate-x-[3.7%] rounded-b-2xl bg-gradient-to-b from-[#d7e2df] to-[#b9c8c4] shadow-lg" aria-hidden />
      </div>

      {/* Téléphone : rappel WhatsApp reçu par la cliente */}
      <div className="bx-float relative z-20 mx-auto w-[250px] sm:absolute sm:right-[1%] sm:bottom-[-2%] sm:w-[23%] sm:min-w-[210px]">
        <div className="rounded-[34px] bg-[#0b1b1c] p-[7px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)] ring-1 ring-black/40">
          <div className="overflow-hidden rounded-[28px] bg-[#ECE5DD]">
            <div className="flex items-center gap-2 bg-[#075E54] px-3 pb-2.5 pt-5 text-white">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#E8C07D] text-[11px] font-bold text-[#0F3D3E]">KB</span>
              <span className="min-w-0 text-left leading-tight">
                <b className="block truncate text-[12.5px]">Salon Kalia Beauté</b>
                <small className="text-[10px] text-white/75">compte professionnel</small>
              </span>
            </div>
            <div className="space-y-2 px-2.5 py-3 text-left">
              <p className="mx-auto w-fit rounded-md bg-white/80 px-2 py-0.5 text-[9.5px] text-gray-500">AUJOURD’HUI</p>
              <div className="max-w-[92%] rounded-lg rounded-tl-none bg-white px-2.5 py-2 text-[11.5px] leading-snug text-gray-800 shadow-sm">
                Bonjour Awa 👋 Petit rappel : votre rendez-vous <b>Tresses</b> est <b>demain à 10 h</b> chez Salon Kalia Beauté.
                <span className="mt-1 block text-right text-[9px] text-gray-400">17:00</span>
              </div>
              <div className="grid max-w-[92%] gap-1">
                <span className="rounded-lg bg-white py-1.5 text-center text-[11.5px] font-semibold text-[#00A5F4] shadow-sm">✓ Je confirme</span>
                <span className="rounded-lg bg-white py-1.5 text-center text-[11.5px] font-semibold text-[#00A5F4] shadow-sm">↻ Déplacer</span>
              </div>
              <div className="ml-auto w-fit max-w-[80%] rounded-lg rounded-tr-none bg-[#DCF8C6] px-2.5 py-1.5 text-[11.5px] text-gray-800 shadow-sm">
                Je confirme 🙏
                <span className="mt-0.5 block text-right text-[9px] text-gray-500">17:02 ✓✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {NOTES.map((n) => (
        <div
          key={n.title}
          className={`bx-pop absolute z-30 ${n.pos} items-center gap-2.5 rounded-2xl bg-white/95 px-3.5 py-2.5 text-left shadow-[0_18px_40px_-16px_rgba(15,61,62,.45)] ring-1 ring-[#0F3D3E]/10 backdrop-blur`}
          style={{ animationDelay: n.delay }}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E8F4F2] text-lg" aria-hidden>{n.icon}</span>
          <span className="leading-tight">
            <b className="block text-[13px] text-[#0F3D3E]">{n.title}</b>
            <small className="text-[11.5px] text-gray-500">{n.text}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
