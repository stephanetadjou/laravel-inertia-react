'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

/*
 * Carte des résultats (maquette « Voir tout ») : un repère par résultat,
 * couleur du type et prix. Leaflet est chargé seulement sur cette page.
 * Fond de carte : NEXT_PUBLIC_MAP_TILES (OpenStreetMap par défaut, à
 * remplacer par un fournisseur avec clé pour un fort trafic).
 */

/** label : ligne du haut (service ou entreprise) ; sub : ligne du bas (prix), facultative. */
export type Pin = { id: string; lat: number; lng: number; label: string; sub?: string | null; color: string; href: string; title: string };

const TILES = process.env.NEXT_PUBLIC_MAP_TILES ?? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const LIBREVILLE: [number, number] = [0.3925, 9.456];

export function ResultsMap({ pins, className = '' }: { pins: Pin[]; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<import('leaflet').Map | null>(null);
  const layer = useRef<import('leaflet').LayerGroup | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  // Toujours la liste à jour : le redimensionnement redessine sans repartir d'une liste périmée.
  const current = useRef<Pin[]>(pins);
  current.current = pins;

  useEffect(() => {
    let cancelled = false;
    import('leaflet').then((L) => {
      if (cancelled || !box.current || map.current) return;
      map.current = L.map(box.current, { zoomControl: true, attributionControl: true }).setView(LIBREVILLE, 13);
      L.tileLayer(TILES, { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      draw(L);
      // Carte affichée après coup (bouton « Voir sur la carte » du téléphone) : recalcul de la taille.
      const ro = new ResizeObserver(() => {
        if (!map.current || !box.current?.offsetWidth) return;
        map.current.invalidateSize();
        draw(L);
      });
      ro.observe(box.current);
      observer.current = ro;
    });
    return () => {
      cancelled = true;
      observer.current?.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    import('leaflet').then((L) => draw(L));
  }, [pins]);

  function draw(L: typeof import('leaflet')) {
    if (!map.current || !layer.current) return;
    layer.current.clearLayers();
    const pts: [number, number][] = [];
    for (const p of current.current) {
      const icon = L.divIcon({
        className: '',
        html: `<span style="display:inline-block;transform:translate(-50%,-100%);white-space:nowrap;background:${p.color};color:#fff;font:600 11px/1.15 var(--font-body),sans-serif;padding:${p.sub ? '5px 10px' : '5px 8px'};border-radius:${p.sub ? '10px' : '999px'};text-align:center;box-shadow:0 3px 8px rgba(0,0,0,.25)">${escapeHtml(p.label)}${p.sub ? `<br><b style="font-size:12px">${escapeHtml(p.sub)}</b>` : ''}</span>`,
      });
      L.marker([p.lat, p.lng], { icon, title: p.title }).addTo(layer.current).on('click', () => {
        window.location.href = p.href;
      });
      pts.push([p.lat, p.lng]);
    }
    if (pts.length) map.current.fitBounds(pts, { padding: [40, 40], maxZoom: 15 });
  }

  return <div ref={box} className={`z-0 overflow-hidden rounded-2xl border border-line bg-soft ${className}`} role="region" aria-label="Carte des résultats" />;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}
