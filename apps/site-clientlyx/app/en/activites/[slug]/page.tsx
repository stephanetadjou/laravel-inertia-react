import type { Metadata } from 'next';
import { SectorPage } from '@/components/pages/SectorPage';
import { content } from '@/lib/i18n';

export function generateStaticParams() {
  return content('en').families.map((f) => ({ slug: f.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const f = content('en').families.find((x) => x.slug === slug);
  if (!f) return {};
  return {
    title: f.name,
    description: `${f.problem.headline} ${f.message}`,
    alternates: { canonical: `/pro/en/activites/${f.slug}`, languages: { fr: `/pro/activites/${f.slug}`, en: `/pro/en/activites/${f.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <SectorPage slug={slug} lang="en" />;
}
