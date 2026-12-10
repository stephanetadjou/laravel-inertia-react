'use client';

import { useRef, useState } from 'react';
import { type Account, requestCode, verifyCode } from '@/lib/auth';

/* Connexion par code WhatsApp (maquette « Un code sur WhatsApp ») : nom + numéro, puis les 4 chiffres. */

export function OtpLogin({ onDone, title = 'Un code sur WhatsApp' }: { onDone?: (a: Account) => void; title?: string }) {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [known, setKnown] = useState(false);
  const [digits, setDigits] = useState(['', '', '', '']);
  const [hint, setHint] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const send = async () => {
    setBusy(true);
    setErrors({});
    const r = await requestCode(phone, name);
    setBusy(false);
    if (!r.ok) return setErrors(r.errors);
    // Code non exigé : compte ouvert tout de suite.
    if (r.account) return onDone?.(r.account);
    setPhone(r.phone);
    setKnown(r.known);
    setHint(r.debug_code ? `Mode test : code ${r.debug_code}` : null);
    setStep('code');
    setTimeout(() => boxes.current[0]?.focus(), 50);
  };

  const check = async (code: string) => {
    setBusy(true);
    setErrors({});
    const r = await verifyCode(phone, code, name);
    setBusy(false);
    if (!r.ok) {
      setErrors(r.errors);
      setDigits(['', '', '', '']);
      boxes.current[0]?.focus();
      return;
    }
    onDone?.(r.account);
  };

  const type = (i: number, v: string) => {
    const d = v.replace(/\D/g, '');
    if (d.length > 1) {
      // Code collé en entier.
      const all = d.slice(0, 4).split('');
      setDigits([...all, '', '', '', ''].slice(0, 4));
      if (all.length === 4) check(all.join(''));
      return;
    }
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 3) boxes.current[i + 1]?.focus();
    if (next.every(Boolean)) check(next.join(''));
  };

  return (
    <div className="mx-auto max-w-sm px-5 py-8">
      <div className="mx-auto grid h-[74px] w-[74px] place-items-center rounded-3xl bg-emerald-50 text-4xl">💬</div>
      <h1 className="mt-4 text-center font-display text-2xl font-bold">{title}</h1>
      <p className="text-center text-sm text-muted">Une seule fois par téléphone, sans mot de passe.</p>

      {step === 'phone' ? (
        <form
          className="mt-5 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label className="block text-sm font-semibold">
            Votre nom
            <input className="cx-input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Awa Ndong" />
          </label>
          <label className="block text-sm font-semibold">
            Numéro WhatsApp
            <input className="cx-input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+241 77 12 34 56" required />
          </label>
          {errors.name && <p className="text-sm text-warn">{errors.name}</p>}
          {errors.phone && <p className="text-sm text-warn">{errors.phone}</p>}
          {errors.form && <p className="text-sm text-warn">{errors.form}</p>}
          <button className="cx-btn w-full" disabled={busy}>{busy ? 'Un instant…' : 'Continuer'}</button>
        </form>
      ) : (
        <div className="mt-5">
          <p className="text-center text-sm">Code envoyé sur WhatsApp au <b>+{phone}</b></p>
          {hint && <p className="mt-1 text-center text-xs text-muted">{hint}</p>}
          <div className="mt-4 flex justify-center gap-3">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  boxes.current[i] = el;
                }}
                value={d}
                onChange={(e) => type(i, e.target.value)}
                onKeyDown={(e) => e.key === 'Backspace' && !d && i > 0 && boxes.current[i - 1]?.focus()}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Chiffre ${i + 1}`}
                className="h-14 w-14 rounded-xl border border-line text-center font-display text-2xl outline-none focus:border-green focus:ring-2 focus:ring-green/20"
              />
            ))}
          </div>
          {(errors.code || errors.name) && <p className="mt-2 text-center text-sm text-warn">{errors.code || errors.name}</p>}
          {busy && <p className="mt-2 text-center text-sm text-muted">Vérification…</p>}
          <p className="mt-4 text-center text-sm text-muted">
            Pas reçu ?{' '}
            <button type="button" className="font-semibold text-green-text" onClick={send} disabled={busy}>
              Renvoyer le code
            </button>{' '}
            ·{' '}
            <button type="button" className="font-semibold text-green-text" onClick={() => setStep('phone')}>
              Changer de numéro
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
