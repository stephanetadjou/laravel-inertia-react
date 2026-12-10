'use client';

import { sectorTheme } from '@/lib/sectors';

/** Couleurs proposées pour la vitrine : foncées, pour que le texte blanc reste lisible. */
export const VITRINE_COLORS: [string, string][] = [
  ['#6B1446', 'Rose'], ['#0F4D2A', 'Vert'], ['#0B3D78', 'Bleu'], ['#7A3A06', 'Orange'],
  ['#2B1A3D', 'Prune'], ['#7A1020', 'Bordeaux'], ['#0E5560', 'Turquoise'], ['#1F2937', 'Anthracite'],
];

/**
 * Choix de la couleur de vitrine. `value` vide = couleur de l'univers.
 * `name` en option : un champ caché pour les formulaires envoyés tels quels.
 */
export function ColorPicker({ value, onChange, universe, name }: { value: string; onChange: (c: string) => void; universe: string; name?: string }) {
  const auto = sectorTheme(universe);
  const shown = value || auto;
  return (
    <div>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onChange('')} aria-pressed={!value} title="Couleur de mon univers"
          className={`flex h-10 items-center gap-2 rounded-full px-3 text-sm ring-2 ${!value ? 'ring-ink' : 'ring-line'}`}>
          <span className="h-6 w-6 rounded-full" style={{ backgroundColor: auto }} /> Auto
        </button>
        {VITRINE_COLORS.map(([c, label]) => (
          <button key={c} type="button" onClick={() => onChange(c)} aria-pressed={value === c} aria-label={label} title={label}
            className={`h-10 w-10 rounded-full ring-2 ring-offset-2 ${value === c ? 'ring-ink' : 'ring-transparent'}`} style={{ backgroundColor: c }} />
        ))}
        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-sm ring-2 ring-line" title="Autre couleur">
          <input type="color" value={shown} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0" />
          Autre
        </label>
      </div>
      {/* Aperçu : le bandeau de la vitrine avec le texte blanc. */}
      <div className="mt-2 rounded-xl px-4 py-3 text-sm font-semibold text-white" style={{ backgroundColor: shown }}>
        Aperçu de votre vitrine <span className="text-sun">· Prendre rendez-vous</span>
      </div>
    </div>
  );
}
