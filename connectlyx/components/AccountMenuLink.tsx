'use client';

import Link from 'next/link';
import { logout, useAccount } from '@/lib/auth';

/** Bas du menu : « Se connecter », ou le nom du compte et « Se déconnecter ». */
export function AccountMenuLink() {
  const [account, refresh] = useAccount();
  const cls = 'mt-2 block w-full rounded-xl border-t border-line px-3 pb-2 pt-3 text-left text-[15px] font-semibold text-ink hover:bg-soft';
  if (!account) return <Link href="/profil/" className={cls}>Se connecter</Link>;
  return (
    <button type="button" className={cls} onClick={async () => { await logout(); refresh(); }}>
      Se déconnecter <span className="block text-xs font-normal text-muted">{account.name}</span>
    </button>
  );
}
