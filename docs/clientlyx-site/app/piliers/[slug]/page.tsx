import type { Metadata } from 'next';
import { PillarPage } from '@/components/pages/PillarPage';
import { content } from '@/lib/i18n';

export function generateStaticParams() {
  return content('fr').pillarPages.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = content('fr').pillarPages.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.tag} : ${p.title}`,
    description: p.hook,
    alternates: { canonical: `/piliers/${p.slug}`, languages: { fr: `/piliers/${p.slug}`, en: `/en/piliers/${p.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <PillarPage slug={slug} lang="fr" />;
}
