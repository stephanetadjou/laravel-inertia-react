import { Head, usePage } from '@inertiajs/react';

import { encodeQr, qrPath } from '../../components/common/qrcode';

/* Affiche A4 imprimable « Retrouvez-nous sur ConnectlyX » avec le QR de la vitrine. */

interface Props {
    name: string;
    slogan: string | null;
    url: string;
    logo_url: string | null;
    [key: string]: unknown;
}

export default function MarketplacePoster() {
    const { name, slogan, url, logo_url } = usePage<Props>().props;
    const qr = encodeQr(url, 'M');
    const box = qr.size + 8;

    return (
        <div className="min-h-screen bg-gray-100 py-6 print:bg-white print:py-0">
            <Head title="Affiche ConnectlyX" />
            <style>{'@page { size: A4; margin: 0 } @media print { .no-print { display: none } }'}</style>
            <div className="no-print mx-auto mb-4 flex max-w-[210mm] justify-between px-4 text-sm">
                <a href="/settings/online-page#vitrine" className="underline">
                    ← Retour à Ma vitrine
                </a>
                <button type="button" onClick={() => window.print()} className="mdash-btn brand">
                    Imprimer l’affiche
                </button>
            </div>
            <div className="mx-auto flex h-[297mm] w-[210mm] flex-col items-center justify-between bg-white p-[18mm] text-center shadow print:shadow-none" style={{ color: '#2B1A3D' }}>
                <div>
                    <p className="text-lg font-bold tracking-widest" style={{ color: '#E8590C' }}>
                        RETROUVEZ-NOUS SUR CONNECTLYX
                    </p>
                    {logo_url && <img src={logo_url} alt="" className="mx-auto mt-8 h-28 w-28 rounded-3xl object-cover" />}
                    <h1 className="mt-6 text-5xl font-extrabold">{name}</h1>
                    {slogan && <p className="mt-3 text-2xl">{slogan}</p>}
                </div>
                <div>
                    <svg viewBox={`0 0 ${box} ${box}`} className="mx-auto h-[95mm] w-[95mm]" shapeRendering="crispEdges">
                        <rect width={box} height={box} fill="#fff" />
                        <path d={qrPath(qr)} fill="#2B1A3D" />
                    </svg>
                    <p className="mt-4 text-2xl font-bold">Scannez pour voir nos prestations,</p>
                    <p className="text-2xl font-bold">nos bons plans et réserver en ligne</p>
                </div>
                <div className="w-full rounded-2xl py-5 text-white" style={{ background: '#2B1A3D' }}>
                    <p className="text-xl font-bold">
                        Réponse rapide sur <span style={{ color: '#25D366' }}>WhatsApp</span>
                    </p>
                    <p className="mt-1 text-sm opacity-80">{url.replace(/^https?:\/\//, '')}</p>
                    <p className="mt-2 text-xs opacity-60">
                        Connectly<span style={{ color: '#E8590C' }}>X</span> · l’annuaire des entreprises ClientlyX
                    </p>
                </div>
            </div>
        </div>
    );
}
