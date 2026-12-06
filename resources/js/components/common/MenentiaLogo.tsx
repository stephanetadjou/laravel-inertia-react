/**
 * Logo ClientlyX « Piste B » (15/11/2026, même charte que le site clientlyx.com) :
 * hexagone prune #2B1A3D, « C » orange #E8590C et flèche jaune #FFD43B
 * (sur fond sombre : hexagone #3D2757 cerné d'orange) ; nom
 * « Cliently » en prune #2B1A3D (blanc sur fond sombre) avec le X orange.
 * Les noms d'export ClientlyX* sont gardés pour ne pas toucher aux écrans.
 * Marque « belyah » (entreprises venues de Belyah, ou adresse pro.belyah.com) :
 * B émeraude à deux feuilles sable sur bleu-vert nuit, nom « Belyah Pro ».
 */

import { usePage } from '@inertiajs/react';

function useBrand(): 'belyah' | 'clientlyx' {
    const props = usePage().props as { app_brand?: string };
    return props.app_brand === 'belyah' ? 'belyah' : 'clientlyx';
}

/** Nom de la marque courante : « Belyah Pro » ou « ClientlyX ». */
export function useBrandName(): string {
    return useBrand() === 'belyah' ? 'Belyah Pro' : 'ClientlyX';
}

function BelyahSymbol({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 80 80" className={`shrink-0 ${className}`} aria-hidden="true">
            <rect width="80" height="80" rx="18" fill="#0F3D3E" />
            <path fillRule="evenodd" fill="#16807A" transform="translate(10 6)" d="M12 14h27a13 13 0 0 1 9 22.4A14.5 14.5 0 0 1 41 64H12v-5h5V19h-5zM26 19v15h12a7.5 7.5 0 0 0 0-15zM26 39v20h14a10 10 0 0 0 0-20z" />
            <path transform="translate(1 5)" d="M23 23c-5-8-2-16 5-19 1 8-1 14-5 19z" fill="#E8C07D" />
            <path transform="translate(1 5)" d="M23 23c-8-3-14 0-16 6 7 2 12 0 16-6z" fill="#E8C07D" fillOpacity="0.75" />
        </svg>
    );
}

export function MenentiaSymbol({ className = 'h-9 w-9', onDark: dark = false }: { className?: string; onDark?: boolean }) {
    if (useBrand() === 'belyah') return <BelyahSymbol className={className} />;
    return (
        <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
              <polygon points="50,4 89.8,27 89.8,73 50,96 10.2,73 10.2,27" fill={dark ? '#3D2757' : '#2B1A3D'} stroke={dark ? '#E8590C' : 'none'} strokeWidth={dark ? 4 : 0} strokeLinejoin="round" />
              <path d="M63 35 A20 20 0 1 0 63 65" fill="none" stroke="#E8590C" strokeWidth="10" strokeLinecap="round" />
              <path d="M62 27 L74 27 L74 39" fill="none" stroke="#FFD43B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M60 41 L73 28" stroke="#FFD43B" strokeWidth="5" strokeLinecap="round" />
        </svg>
    );
}

/** Nom ClientlyX : « Cliently » + X orange. */
export function MenentiaWordmark({ onDark = false, className = 'text-xl' }: { onDark?: boolean; className?: string }) {
    if (useBrand() === 'belyah') {
        return (
            <span className={`inline-flex items-center font-extrabold leading-none tracking-[-0.02em] ${onDark ? 'text-white' : 'text-[#0F3D3E] dark:text-white'} ${className}`} aria-label="Belyah Pro">
                <span>Bel<span className="text-[#E8C07D]">y</span>ah</span>
                <span className="ml-1.5 rounded-full bg-[#E8C07D] px-1.5 py-0.5 text-[0.55em] font-bold text-[#0F3D3E]">Pro</span>
            </span>
        );
    }
    return (
        <span className={`inline-flex items-center font-extrabold leading-none tracking-[-0.02em] ${onDark ? 'text-white' : 'text-[#2B1A3D] dark:text-white'} ${className}`} aria-label="ClientlyX">
            Cliently<span className="text-[#E8590C]">X</span>
        </span>
    );
}

export default function MenentiaLogo({ onDark = false, symbolClassName, wordmarkClassName }: { onDark?: boolean; symbolClassName?: string; wordmarkClassName?: string }) {
    return (
        <span className="flex items-center gap-2.5">
            <MenentiaSymbol className={symbolClassName} onDark={onDark} />
            <MenentiaWordmark onDark={onDark} className={wordmarkClassName} />
        </span>
    );
}

/** Nom de la marque hors composant (chaînes, constantes) : lu sur <html data-brand>. */
export function brandLabel(): string {
    return typeof document !== 'undefined' && document.documentElement.dataset.brand === 'belyah' ? 'Belyah Pro' : 'ClientlyX';
}
