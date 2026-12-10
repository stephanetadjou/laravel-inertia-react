import type { Metadata } from 'next';
import { PillarPage } from '@/components/pages/PillarPage';
import { content } from '@/lib/i18n';

export function generateStaticParams() {
  return content('en').pillarPages.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = content('en').pillarPages.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.tag} : ${p.title}`,
    description: p.hook,
    alternates: { canonical: `/pro/en/piliers/${p.slug}`, languages: { fr: `/pro/piliers/${p.slug}`, en: `/pro/en/piliers/${p.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <PillarPage slug={slug} lang="en" />;
}
