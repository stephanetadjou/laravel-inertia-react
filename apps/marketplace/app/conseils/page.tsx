import type { Metadata } from 'next';
import { TipsBlog } from '@/components/TipsBlog';
import { getTips } from '@/lib/tips';

export const metadata: Metadata = {
  title: 'Conseils beauté, forme et bien-être',
  description: 'Les conseils des pros de la beauté, du sport et du bien-être : cheveux, peau, forme, détente. Lisez, puis réservez le bon pro près de chez vous.',
  alternates: { canonical: '/conseils/' },
};

export default async function Page() {
  const data = await getTips();

  return <TipsBlog data={data} />;
}
