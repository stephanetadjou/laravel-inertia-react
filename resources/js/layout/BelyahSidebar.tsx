import { Link } from '@inertiajs/react';

import { MenentiaSymbol, MenentiaWordmark } from '../components/common/MenentiaLogo';
import { AppIcon } from './apps';
import type { NavSection } from './navigation';

/**
 * Menu latéral fixe des pros Belyah : toutes les applications utiles, avec leur nom,
 * toujours visibles (pas de rail réduit). Ordre : Ma journée, Accueil, À faire, puis
 * les modules actifs du secteur ; Paramètres en bas.
 */
export default function BelyahSidebar({ sections, current }: { sections: NavSection[]; current?: string }) {
    const settings = sections.find((s) => s.key === 'settings');
    const main = sections.filter((s) => s.key !== 'settings' && s.key !== 'platform');
    const item = (key: string, href: string, label: React.ReactNode, icon: React.ReactNode) => (
        <Link key={key} href={href} className="bx-item" aria-current={current === key ? 'page' : undefined}>
            {icon}
            <span className="truncate">{label}</span>
        </Link>
    );

    return (
        <aside className="bx-side fixed inset-y-0 left-0 z-99999 hidden w-[232px] flex-col px-3 py-4 md:flex">
            <Link href="/apps" className="mb-4 flex items-center gap-2.5 px-2" aria-label="Ma journée">
                <MenentiaSymbol className="h-9 w-9" onDark />
                <MenentiaWordmark onDark className="text-[22px]" />
            </Link>
            <nav className="no-scrollbar flex flex-1 flex-col gap-0.5 overflow-y-auto" aria-label="Menu principal">
                {item(
                    'day',
                    '/apps',
                    'Ma journée',
                    <span className="nx-hex flex h-8 w-7 items-center justify-center bg-gradient-to-br from-[#E8C07D] to-[#C9973F] text-[#0F3D3E] [&_svg]:size-4" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                    </svg></span>,
                )}
                {main.map((s) => item(s.key, s.path, s.name, <AppIcon section={s} size="sm" active={current === s.key} />))}
            </nav>
            {settings && <div className="mt-2 border-t border-white/10 pt-2">{item(settings.key, settings.path, settings.name, <AppIcon section={settings} size="sm" active={current === 'settings'} />)}</div>}
        </aside>
    );
}
