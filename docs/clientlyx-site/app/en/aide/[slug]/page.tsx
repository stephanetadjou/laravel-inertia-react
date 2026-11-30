import type { Metadata } from 'next';
import { HelpArticlePage } from '@/components/pages/HelpPages';
import { helpArticles } from '@/lib/help';

export function generateStaticParams() {
  return helpArticles.map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = helpArticles.find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: a.title.en,
    description: a.summary.en,
    alternates: { canonical: `/pro/en/aide/${a.slug}`, languages: { fr: `/pro/aide/${a.slug}`, en: `/pro/en/aide/${a.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <HelpArticlePage slug={slug} lang="en" />;
}
