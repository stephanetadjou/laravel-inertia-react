import { ProFooter, ProHeader } from '@/components/pro/ProChrome';

/* Site pro de Belyah : son propre en-tête (fonctionnalités, carte digitale, connexion). */
export default function ProLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProHeader />
      {children}
      <ProFooter />
    </>
  );
}
