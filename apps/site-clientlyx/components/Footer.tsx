'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { content, href, langOf, tr, withBase } from '@/lib/i18n';
import { MARKETPLACE_URL, WHATSAPP_DISPLAY } from '@/lib/site';
import { Container, Logo } from './ui';

export function Footer() {
  const lang = langOf(usePathname());
  const { brand, families, links, pillarPages } = content(lang);
  const h = (p: string) => href(lang, p);

  // Langue du document (lecteurs d’écran, traduction du navigateur).
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <footer className="bg-navy-deep text-[#D3C7DF]">
      <Container className="grid gap-10 py-16 md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="flex max-w-xs flex-col gap-4">
          <Logo light id="lg-footer" />
          <p className="text-[15px] leading-relaxed">{brand.description}</p>
          <p className="text-sm font-semibold tracking-wide text-green">{brand.signature}</p>
        </div>
        <FooterCol title={tr(lang, 'Activités', 'Industries')} items={families.map((f) => ({ label: f.name, href: h(`/activites/${f.slug}`) }))} />
        <FooterCol title={tr(lang, 'Les 4 piliers', 'The 4 pillars')} items={pillarPages.map((p) => ({ label: `${p.tag} · ${p.title}`, href: h(`/piliers/${p.slug}`) }))} />
        <FooterCol
          title={tr(lang, 'Produit', 'Product')}
          items={[
            { label: tr(lang, 'Assistant IA', 'AI assistant'), href: h('/assistant-ia') },
            { label: tr(lang, 'Fonctionnalités', 'Features'), href: h('/fonctionnalites') },
            { label: tr(lang, 'Carte digitale', 'Digital card'), href: h('/carte-digitale') },
            { label: tr(lang, 'Centre d’aide', 'Help centre'), href: h('/aide') },
            { label: tr(lang, 'Guide WhatsApp', 'WhatsApp guide'), href: h('/whatsapp') },
            ...(lang === 'fr' ? [{ label: 'Blog', href: '/blog' }] : []),
            { label: tr(lang, 'Tarifs', 'Pricing'), href: h('/tarifs') },
            { label: 'Marketplace', href: h(MARKETPLACE_URL) },
            { label: tr(lang, 'Se connecter', 'Log in'), href: links.login },
            { label: tr(lang, 'Essai gratuit', 'Free trial'), href: links.signup },
          ]}
        />
        <div className="flex flex-col gap-3">
          <p className="font-display text-[15px] font-bold text-white">Contact</p>
          <a href={h('/demo')} className="text-[15px] hover:text-white">{tr(lang, 'Démo', 'Demo')}</a>
          <a href={h('/contact')} className="text-[15px] hover:text-white">{tr(lang, 'Nous écrire', 'Write to us')}</a>
          <a href={h('/a-propos')} className="text-[15px] hover:text-white">{tr(lang, 'À propos', 'About')}</a>
          <p className="text-[15px]">WhatsApp : <span className="select-all text-white">{WHATSAPP_DISPLAY}</span></p>
          <p className="text-[15px]">Libreville, Gabon</p>
        </div>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-white/10 py-6 text-[13px] sm:flex-row sm:justify-between">
        <p>© 2026 ClientlyX. {tr(lang, 'Tous droits réservés.', 'All rights reserved.')}</p>
        <p>{tr(lang, 'Paiement par Mobile Money · Support en français sur WhatsApp', 'Mobile Money payment · Support in French and English on WhatsApp')}</p>
      </Container>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-[15px] font-bold text-white">{title}</p>
      {items.map((i) => (
        <a key={i.href} href={withBase(i.href)} className="text-[15px] hover:text-white">
          {i.label}
        </a>
      ))}
    </div>
  );
}
