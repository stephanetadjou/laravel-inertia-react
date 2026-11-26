'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

// Menu déroulant de l'en-tête : il s'ouvre et se ferme au clic sur le bouton,
// et se ferme au clic à l'extérieur, sur Échap ou en suivant un lien.
export function NavDropdown({ label, children, active = false }: { label: string; children: React.ReactNode; active?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[14px] font-medium hover:text-navy ${open || active ? 'bg-soft text-navy' : 'text-navy/75'}`}
      >
        {label} <Icon name="chevron" className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {/* Panneau toujours dans le HTML (référencement, aperçu statique), masqué tant qu'il est fermé. */}
      <div hidden={!open} className="absolute inset-x-0 top-full" onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <div className="rounded-b-2xl border border-t-0 border-line bg-white p-6 shadow-float">{children}</div>
        </div>
      </div>
    </div>
  );
}
