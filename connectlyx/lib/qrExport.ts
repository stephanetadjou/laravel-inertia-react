/*
 * Export des supports du QR code : chaque format est dessiné en SVG à sa taille
 * réelle (mm), converti en PNG 300 dpi, puis mis dans un PDF d'une page à la même
 * taille. Le tout part dans un ZIP. Tout se passe dans le navigateur : rien n'est envoyé.
 */
import { encodeQr, qrPath } from './qrcode';

export type ExportData = {
  name: string; // entreprise
  person: string; // nom et prénom
  job: string;
  phone: string;
  email: string;
  color: string;
  link: string; // ce qu'ouvre le QR code
  photo: string | null; // data: URL
  lang: 'fr' | 'en';
  template?: CardTemplate;
  /** Carte de visite sur une seule face (infos + QR), ou recto verso. */
  faces?: 'one' | 'two';
};

type Format = { file: string; w: number; h: number; svg: string };

const FONT = "Arial, Helvetica, sans-serif";
const INK = '#0D2B4E';

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function cut(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

/** QR code (fond blanc, marge) placé en (x, y), côté s, en mm. */
function qr(link: string, x: number, y: number, s: number, fill = '#111111'): string {
  const m = encodeQr(link, 'M');
  const box = m.size + 8;
  return `<g transform="translate(${x},${y}) scale(${s / box})"><rect width="${box}" height="${box}" fill="#fff" rx="2"/><path d="${qrPath(m)}" fill="${fill}"/></g>`;
}

function avatar(d: ExportData, cx: number, cy: number, r: number, id: string): string {
  const initials = d.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'C';
  if (d.photo) {
    return `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><image href="${d.photo}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity="0.25"/><text x="${cx}" y="${cy + r * 0.35}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${r}" fill="#fff">${esc(initials)}</text>`;
}

function svg(w: number, h: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

export function formats(d: ExportData): Format[] {
  const fr = d.lang === 'fr';
  const t = (a: string, b: string) => (fr ? a : b);
  const name = esc(cut(d.name, 28));
  const person = esc(cut(d.person, 30));
  const job = esc(cut(d.job, 34));
  const contact = esc(cut([d.phone, d.email].filter(Boolean).join('  ·  '), 52));
  const c = d.color;

  return [
    // Carte de visite : recto et verso selon le modèle choisi.
    ...cardFaces(d).map((f) => ({ ...f, w: 85, h: 55 })),
    // Chevalet de comptoir A6.
    { file: 'chevalet-comptoir-A6', w: 105, h: 148, svg: svg(105, 148, `
      <rect width="105" height="148" fill="${c}"/>
      <text x="52.5" y="22" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="7" fill="#fff">${t('Prenez rendez-vous', 'Book an appointment')}</text>
      <text x="52.5" y="31" text-anchor="middle" font-family="${FONT}" font-size="4.2" fill="#fff" fill-opacity="0.85">${t('Scannez avec votre téléphone', 'Scan with your phone')}</text>
      <rect x="20" y="40" width="65" height="65" rx="5" fill="#fff"/>${qr(d.link, 23, 43, 59)}
      <text x="52.5" y="122" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="6" fill="#fff">${name}</text>
      <text x="52.5" y="131" text-anchor="middle" font-family="${FONT}" font-size="3.6" fill="#fff" fill-opacity="0.85">${esc(cut(d.phone, 30))}</text>`) },
    // Autocollant vitrine rond Ø 10 cm.
    { file: 'autocollant-vitrine-10cm', w: 100, h: 100, svg: svg(100, 100, `
      <circle cx="50" cy="50" r="50" fill="${c}"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="1.2"/>
      <text x="50" y="22" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="6" fill="#fff">${t('SCANNEZ-MOI', 'SCAN ME')}</text>
      ${qr(d.link, 28, 28, 44)}
      <text x="50" y="84" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="4.6" fill="#fff">${esc(cut(d.name, 24))}</text>`) },
    // Autocollant voiture 30 × 10 cm.
    { file: 'autocollant-voiture-30x10cm', w: 300, h: 100, svg: svg(300, 100, `
      <rect width="300" height="100" rx="8" fill="${INK}"/><rect x="0" y="0" width="10" height="100" fill="${c}"/>
      <text x="26" y="44" font-family="${FONT}" font-weight="700" font-size="17" fill="#fff">${esc(cut(d.name, 22))}</text>
      <text x="26" y="64" font-family="${FONT}" font-size="9" fill="#fff" fill-opacity="0.8">${t('Réservez en un scan', 'Book in one scan')}</text>
      <text x="26" y="82" font-family="${FONT}" font-weight="700" font-size="9" fill="#fff">${esc(cut(d.phone, 24))}</text>
      <rect x="208" y="10" width="80" height="80" rx="4" fill="#fff"/>${qr(d.link, 211, 13, 74)}`) },
    // Étiquette sac / badge 5 × 5 cm.
    { file: 'etiquette-sac-badge-5x5cm', w: 50, h: 50, svg: svg(50, 50, `
      <rect width="50" height="50" rx="6" fill="${c}"/>${qr(d.link, 8, 5, 34)}
      <text x="25" y="45.5" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="3.4" fill="#fff">${esc(cut(d.name, 20))}</text>`) },
    // Affiche A5.
    { file: 'affiche-A5', w: 148, h: 210, svg: svg(148, 210, `
      <rect width="148" height="210" fill="#fff"/><rect width="148" height="10" fill="${c}"/>
      <text x="74" y="38" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="11" fill="${INK}">${t('Votre prochain RDV', 'Your next booking')}</text>
      <text x="74" y="52" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="11" fill="${c}">${t('en 1 scan', 'in 1 scan')}</text>
      ${qr(d.link, 34, 64, 80)}
      <text x="74" y="168" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="8" fill="${INK}">${name}</text>
      <text x="74" y="180" text-anchor="middle" font-family="${FONT}" font-size="5" fill="#4A6078">${contact}</text>`) },
  ];
}

/** SVG → PNG (JPEG pour le PDF) à 300 dpi, plafonné pour rester léger. */
async function raster(f: Format): Promise<{ png: Blob; jpeg: Uint8Array; px: [number, number] }> {
  const scale = Math.min(300 / 25.4, 4000 / Math.max(f.w, f.h));
  const px: [number, number] = [Math.round(f.w * scale), Math.round(f.h * scale)];
  const url = URL.createObjectURL(new Blob([f.svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = px;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, px[0], px[1]);
    ctx.drawImage(img, 0, 0, px[0], px[1]);
    const png = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), 'image/png'));
    const jpegBlob = await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), 'image/jpeg', 0.95));
    return { png, jpeg: new Uint8Array(await jpegBlob.arrayBuffer()), px };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** PDF d'une page à la taille réelle (mm), qui contient l'image JPEG pleine page. */
function pdf(jpeg: Uint8Array, px: [number, number], wmm: number, hmm: number): Blob {
  const pt = (mm: number) => (mm * 72) / 25.4;
  const [W, H] = [pt(wmm).toFixed(2), pt(hmm).toFixed(2)];
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (b: Uint8Array | string) => {
    const u = typeof b === 'string' ? enc.encode(b) : b;
    parts.push(u);
    size += u.length;
  };
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  push('%PDF-1.4\n');
  const obj = (n: number, body: () => void) => { offsets[n] = size; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${px[0]} /Height ${px[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`); push(jpeg); push('\nendstream'); });
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const xref = size;
  push(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => `${String(offsets[n]).padStart(10, '0')} 00000 n \n`).join('')}`);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

async function toDataUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const blob = await fetch(url).then((r) => r.blob());
    return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(blob); });
  } catch {
    return null; // logo d'un autre domaine illisible : formats exportés avec les initiales
  }
}

/** Construit le ZIP (pdf/ et images/) et le propose au téléchargement. */
export async function exportZip(d: ExportData): Promise<void> {
  const data = { ...d, photo: await toDataUrl(d.photo) };
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  for (const f of formats(data)) {
    const { png, jpeg, px } = await raster(f);
    zip.file(`images/${f.file}.png`, png);
    zip.file(`pdf/${f.file}.pdf`, pdf(jpeg, px, f.w, f.h));
  }
  zip.file('LISEZMOI.txt', `${d.name} : supports du QR code\n\nLe QR code ouvre : ${d.link}\n\npdf/    : à envoyer à l'imprimeur (taille réelle)\nimages/ : PNG 300 dpi pour WhatsApp, Facebook ou un aperçu\n`);
  const blob = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `qr-${(d.name || 'carte').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}


/* ---------- Modèles de carte de visite (85 × 55 mm) ---------- */

export type CardTemplate = 'classique' | 'chevrons' | 'diagonales' | 'arc' | 'vagues';
export const CARD_TEMPLATES: { key: CardTemplate; fr: string; en: string }[] = [
  { key: 'classique', fr: 'Classique', en: 'Classic' },
  { key: 'chevrons', fr: 'Chevrons', en: 'Chevrons' },
  { key: 'diagonales', fr: 'Diagonales', en: 'Diagonals' },
  { key: 'arc', fr: 'Arc', en: 'Arc' },
  { key: 'vagues', fr: 'Vagues', en: 'Waves' },
];

const DARK = '#22232B';

/** Logo : photo ronde, sinon initiales sur un rond de couleur (fond clair) ou translucide (fond foncé). */
function logo(d: ExportData, cx: number, cy: number, r: number, id: string, onLight: boolean): string {
  const a = avatar(d, cx, cy, r, id);
  return onLight ? a.replace(/fill="#fff" fill-opacity="0.25"/, `fill="${d.color}"`) : a;
}

/** Recto et verso de la carte de visite pour le modèle choisi (SVG en mm). */
export function cardFaces(d: ExportData): { file: string; svg: string }[] {
  const t = (a: string, b: string) => (d.lang === 'fr' ? a : b);
  const c = d.color;
  const name = esc(cut(d.name, 24));
  const person = esc(cut(d.person, 26));
  const job = esc(cut(d.job, 30));
  const contact = [d.phone, d.email].filter(Boolean).map((x) => esc(cut(x, 30)));
  const T = (x: number, y: number, size: number, fill: string, txt: string, extra = '') => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}" ${extra}>${txt}</text>`;
  const B = (x: number, y: number, size: number, fill: string, txt: string, extra = '') => T(x, y, size, fill, txt, `font-weight="700" ${extra}`);
  const list = (x: number, y: number, fill: string, anchor = 'start') => contact.map((l, i) => T(x, y + i * 4, 2.6, fill, l, `text-anchor="${anchor}"`)).join('');
  const site = esc(cut(d.link.replace(/^https?:\/\//, ''), 34));
  let recto = '';
  let verso = '';
  const oneClassic = `
      <rect width="85" height="55" fill="#fff"/><rect width="3" height="55" fill="${c}"/>
      <g>${avatar({ ...d, photo: d.photo }, 12, 11, 4.5, 'a1').replace(/fill="#fff" fill-opacity="0.25"/, `fill="${c}"`)}</g>
      <text x="19" y="12.5" font-family="${FONT}" font-weight="700" font-size="4.2" fill="${INK}">${name}</text>
      <text x="7" y="27" font-family="${FONT}" font-weight="700" font-size="4.6" fill="${INK}">${person}</text>
      <text x="7" y="32" font-family="${FONT}" font-size="3" fill="#4A6078">${job}</text>
      <text x="7" y="42" font-family="${FONT}" font-size="2.6" fill="${INK}">${esc(cut(d.phone, 26))}</text>
      <text x="7" y="46.5" font-family="${FONT}" font-size="2.6" fill="${INK}">${esc(cut(d.email, 30))}</text>
      ${qr(d.link, 55, 12, 25)}
      <text x="67.5" y="41" text-anchor="middle" font-family="${FONT}" font-size="2.4" fill="#4A6078">${t('Scannez-moi', 'Scan me')}</text>`;

  switch (d.template ?? 'classique') {
    case 'chevrons':
      recto = `<rect width="85" height="55" fill="#fff"/>
        <polygon points="50,0 60,0 72,27.5 60,55 50,55 62,27.5" fill="${c}"/><polygon points="62,0 66,0 78,27.5 66,55 62,55 74,27.5" fill="${c}" fill-opacity="0.55"/>
        <polygon points="0,42 38,42 44,55 0,55" fill="${c}"/><polygon points="40,40 43,40 50,55 47,55" fill="${DARK}"/>
        ${logo(d, 10, 22, 4.5, 'r', true)}${B(17, 21.5, 4.2, DARK, name)}${T(17, 25.5, 2.1, c, t('CARTE DIGITALE · RDV EN LIGNE', 'DIGITAL CARD · ONLINE BOOKING'), 'letter-spacing="0.3"')}
        ${B(4, 50, 2.6, '#fff', site)}
        ${qr(d.link, 72, 20, 12)}`;
      verso = `<rect width="85" height="55" fill="#fff"/>
        <polygon points="0,30 52,30 60,42.5 52,55 0,55" fill="${DARK}"/><polygon points="52,30 56,30 64,42.5 56,55 52,55 60,42.5" fill="${c}"/>
        <polygon points="58,0 63,0 51,22 46,22" fill="${c}"/><polygon points="64,0 67,0 55,22 52,22" fill="${DARK}"/>
        ${B(6, 13, 5, DARK, person)}${B(6, 18.5, 3, c, job)}
        ${list(48, 39, '#fff', 'end')}
        ${logo(d, 74, 30, 5, 'v', true)}${B(74, 41, 3, DARK, name, 'text-anchor="middle"')}`;
      break;
    case 'diagonales':
      recto = `<rect width="85" height="55" fill="#fff"/>
        <polygon points="40,0 58,0 49,24" fill="${c}"/><polygon points="58,0 85,0 85,55 38,55" fill="${DARK}"/>
        ${B(5, 10, 4.2, DARK, person)}${T(5, 14.2, 2.6, '#555', job)}<rect x="5" y="17" width="20" height="0.6" fill="${c}"/>
        ${list(5, 24, DARK)}${qr(d.link, 5, 33, 17)}
        ${logo(d, 67, 20, 5.5, 'r', true)}${B(67, 33, 4.2, '#fff', name, 'text-anchor="middle"')}${T(67, 38, 2.4, '#fff', t('Réservez en ligne', 'Book online'), 'text-anchor="middle" fill-opacity="0.8"')}`;
      verso = `<rect width="85" height="55" fill="#fff"/>
        <polygon points="0,0 22,0 0,34" fill="${DARK}"/><polygon points="0,34 26,22 18,55 0,55" fill="${c}"/>
        ${logo(d, 52, 19, 6, 'v', true)}${B(52, 34, 5, DARK, name, 'text-anchor="middle"')}${T(52, 39.5, 2.6, '#555', t('Scannez le QR au dos', 'Scan the QR on the back'), 'text-anchor="middle"')}`;
      break;
    case 'arc':
      recto = `<rect width="85" height="55" fill="#fff"/>
        <path d="M0 0 H50 Q34 30 56 55 H0 Z" fill="${DARK}"/><path d="M50 0 H54 Q38 30 60 55 H56 Q34 30 50 0 Z" fill="${c}"/><path d="M55 0 H57 Q41 30 63 55 H61 Q39 30 55 0 Z" fill="${c}" fill-opacity="0.5"/>
        ${logo(d, 20, 21, 6, 'r', false)}${B(20, 35, 4, '#fff', name, 'text-anchor="middle"')}${T(20, 39.5, 2.2, c, t('CARTE DIGITALE', 'DIGITAL CARD'), 'text-anchor="middle" letter-spacing="0.4"')}
        ${qr(d.link, 64, 9, 16)}${T(72, 29, 2.2, '#555', t('Scannez-moi', 'Scan me'), 'text-anchor="middle"')}
        <rect x="58" y="42" width="27" height="5" rx="2.5" fill="${c}"/>${B(71.5, 45.6, 2.2, '#fff', t('RDV en 1 scan', 'Book in 1 scan'), 'text-anchor="middle"')}`;
      verso = `<rect width="85" height="55" fill="${DARK}"/>
        <path d="M0 0 H34 Q50 26 30 55 H0 Z" fill="#fff"/><path d="M34 0 H37 Q53 26 33 55 H30 Q50 26 34 0 Z" fill="${c}"/>
        ${logo(d, 14, 22, 5, 'v', true)}${B(14, 34, 3.2, DARK, name, 'text-anchor="middle"')}
        <rect x="44" y="10" width="38" height="7" rx="3.5" fill="${c}"/>${B(63, 15, 3.6, '#fff', person, 'text-anchor="middle"')}
        ${T(63, 22, 2.6, '#fff', job, 'text-anchor="middle"')}${list(80, 36, '#fff', 'end')}`;
      break;
    case 'vagues':
      recto = `<rect width="85" height="55" rx="3" fill="#F4F8FC"/>
        <path d="M58 0 Q48 18 60 28 T56 55 H85 V0 Z" fill="${c}" fill-opacity="0.35"/><path d="M64 0 Q54 20 66 30 T62 55 H85 V0 Z" fill="${c}" fill-opacity="0.6"/><path d="M71 0 Q63 22 73 32 T70 55 H85 V0 Z" fill="${c}"/>
        <rect x="5" y="7" width="40" height="8" rx="4" fill="none" stroke="${c}" stroke-width="0.6"/>${B(25, 12.6, 3.6, DARK, person, 'text-anchor="middle"')}
        <rect x="5" y="16.5" width="30" height="5" rx="2.5" fill="${c}"/>${T(20, 19.9, 2.4, '#fff', job, 'text-anchor="middle"')}
        ${list(6, 31, DARK)}${B(6, 43, 2.6, DARK, name)}
        <rect x="47" y="17" width="20" height="20" rx="3" fill="#fff" stroke="${c}" stroke-width="0.6"/>${qr(d.link, 49, 19, 16)}`;
      verso = `<rect width="85" height="55" rx="3" fill="#F4F8FC"/>
        <path d="M27 0 Q37 18 25 28 T29 55 H0 V0 Z" fill="${c}" fill-opacity="0.35"/><path d="M21 0 Q31 20 19 30 T23 55 H0 V0 Z" fill="${c}" fill-opacity="0.6"/><path d="M14 0 Q22 22 12 32 T15 55 H0 V0 Z" fill="${c}"/>
        <rect x="35" y="22" width="44" height="11" rx="5.5" fill="none" stroke="${DARK}" stroke-width="0.6"/>${logo(d, 41, 27.5, 3.6, 'v', true)}${B(46.5, 29, 3.6, DARK, name)}`;
      break;
    default:
      recto = `<rect width="85" height="55" fill="${c}"/><circle cx="80" cy="-6" r="24" fill="#000" fill-opacity="0.15"/>
        ${avatar(d, 11, 11, 5, 'r')}${B(19, 12.6, 4.4, '#fff', name)}
        ${B(6, 30, 5, '#fff', person)}${T(6, 35, 3.1, '#fff', job, 'fill-opacity="0.85"')}
        ${B(6, 49, 2.7, '#fff', esc(cut([d.phone, d.email].filter(Boolean).join('  ·  '), 52)))}`;
      verso = `<rect width="85" height="55" fill="#fff"/><rect width="85" height="2.2" fill="${c}"/>
        ${B(6, 18, 2.6, c, t('MA CARTE DIGITALE', 'MY DIGITAL CARD'), 'letter-spacing="0.4"')}
        ${B(6, 25, 3.8, INK, t('Scannez pour m’écrire,', 'Scan to message,'))}${B(6, 30, 3.8, INK, t('m’appeler ou prendre RDV', 'call me or book'))}
        ${qr(d.link, 55, 13, 25)}`;
  }
  // Une face : la classique a sa mise en page dédiée ; les autres modèles ont déjà le QR au recto.
  if (d.faces === 'one') return [{ file: 'carte-visite', svg: svg(85, 55, (d.template ?? 'classique') === 'classique' ? oneClassic : recto) }];
  return [
    { file: 'carte-visite-recto', svg: svg(85, 55, recto) },
    { file: 'carte-visite-verso', svg: svg(85, 55, verso) },
  ];
}
