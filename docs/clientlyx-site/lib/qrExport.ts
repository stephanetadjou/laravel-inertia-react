/*
 * Export des supports du QR code : chaque format est dessiné en SVG à sa taille
 * réelle (mm), converti en PNG 300 dpi, puis mis dans un PDF d'une page à la même
 * taille. Le tout part dans un ZIP. Tout se passe dans le navigateur : rien n'est envoyé.
 */
import JSZip from 'jszip';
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
};

type Format = { file: string; w: number; h: number; svg: string };

const FONT = "Arial, Helvetica, sans-serif";
const INK = '#2B1A3D';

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
    // Carte de visite, une face : infos à gauche, QR à droite.
    { file: 'carte-visite-1-face', w: 85, h: 55, svg: svg(85, 55, `
      <rect width="85" height="55" fill="#fff"/><rect width="3" height="55" fill="${c}"/>
      <g>${avatar({ ...d, photo: d.photo }, 12, 11, 4.5, 'a1').replace(/fill="#fff" fill-opacity="0.25"/, `fill="${c}"`)}</g>
      <text x="19" y="12.5" font-family="${FONT}" font-weight="700" font-size="4.2" fill="${INK}">${name}</text>
      <text x="7" y="27" font-family="${FONT}" font-weight="700" font-size="4.6" fill="${INK}">${person}</text>
      <text x="7" y="32" font-family="${FONT}" font-size="3" fill="#6B5E7A">${job}</text>
      <text x="7" y="42" font-family="${FONT}" font-size="2.6" fill="${INK}">${esc(cut(d.phone, 26))}</text>
      <text x="7" y="46.5" font-family="${FONT}" font-size="2.6" fill="${INK}">${esc(cut(d.email, 30))}</text>
      ${qr(d.link, 55, 12, 25)}
      <text x="67.5" y="41" text-anchor="middle" font-family="${FONT}" font-size="2.4" fill="#6B5E7A">${t('Scannez-moi', 'Scan me')}</text>`) },
    // Carte de visite, recto.
    { file: 'carte-visite-recto', w: 85, h: 55, svg: svg(85, 55, `
      <rect width="85" height="55" fill="${c}"/><circle cx="80" cy="-6" r="24" fill="#000" fill-opacity="0.15"/>
      ${avatar(d, 11, 11, 5, 'a2')}
      <text x="19" y="12.6" font-family="${FONT}" font-weight="700" font-size="4.4" fill="#fff">${name}</text>
      <text x="6" y="30" font-family="${FONT}" font-weight="700" font-size="5" fill="#fff">${person}</text>
      <text x="6" y="35" font-family="${FONT}" font-size="3.1" fill="#fff" fill-opacity="0.85">${job}</text>
      <text x="6" y="49" font-family="${FONT}" font-weight="700" font-size="2.7" fill="#fff">${contact}</text>`) },
    // Carte de visite, verso.
    { file: 'carte-visite-verso', w: 85, h: 55, svg: svg(85, 55, `
      <rect width="85" height="55" fill="#fff"/><rect width="85" height="2.2" fill="${c}"/>
      <text x="6" y="18" font-family="${FONT}" font-weight="700" font-size="2.6" fill="${c}" letter-spacing="0.4">${t('MA CARTE DIGITALE', 'MY DIGITAL CARD')}</text>
      <text x="6" y="25" font-family="${FONT}" font-weight="700" font-size="3.8" fill="${INK}">${t('Scannez pour m’écrire,', 'Scan to message,')}</text>
      <text x="6" y="30" font-family="${FONT}" font-weight="700" font-size="3.8" fill="${INK}">${t('m’appeler ou prendre RDV', 'call me or book')}</text>
      ${qr(d.link, 55, 13, 25)}`) },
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
      <text x="74" y="180" text-anchor="middle" font-family="${FONT}" font-size="5" fill="#6B5E7A">${contact}</text>`) },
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
