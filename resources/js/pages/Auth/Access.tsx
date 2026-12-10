import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

import Button from '../../components/ui/button/Button';
import MenentiaLogo from '../../components/common/MenentiaLogo';

/**
 * « Créer mon accès » : le pro arrivé de sa vitrine Belyah (connexion WhatsApp)
 * choisit son e-mail ou son numéro et un mot de passe pour ouvrir le logiciel.
 */
export default function Access({ name, business }: { name: string; business: string | null }) {
    const { data, setData, post, processing, errors } = useForm({ login: '', password: '', password_confirmation: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/acces');
    };
    const input = 'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-800 focus:border-brand-300 focus:outline-hidden';

    return (
        <>
            <Head title="Créer mon accès" />
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-theme-md">
                    <div className="mb-6 text-center">
                        <h1 className="flex justify-center">
                            <MenentiaLogo symbolClassName="h-10 w-10" wordmarkClassName="text-[28px]" />
                        </h1>
                        <p className="mt-3 text-sm text-gray-600">
                            Bonjour {name}, créez votre accès pour gérer {business ?? 'votre activité'} : agenda, caisse, IA WhatsApp.
                        </p>
                    </div>
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label htmlFor="login" className="mb-1.5 block text-sm font-medium text-gray-700">E-mail ou numéro</label>
                            <input id="login" value={data.login} onChange={(e) => setData('login', e.target.value)} className={input} placeholder="vous@exemple.com ou 077 12 34 56" autoComplete="username" autoFocus />
                            {errors.login && <p className="mt-1.5 text-sm text-error-500">{errors.login}</p>}
                        </div>
                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">Mot de passe</label>
                            <input id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className={input} autoComplete="new-password" />
                            {errors.password && <p className="mt-1.5 text-sm text-error-500">{errors.password}</p>}
                        </div>
                        <div>
                            <label htmlFor="password_confirmation" className="mb-1.5 block text-sm font-medium text-gray-700">Confirmez le mot de passe</label>
                            <input id="password_confirmation" type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} className={input} autoComplete="new-password" />
                        </div>
                        <Button className="w-full justify-center" disabled={processing}>
                            {processing ? 'Création…' : 'Créer mon accès'}
                        </Button>
                        <p className="text-center text-xs text-gray-500">Vous vous connecterez ensuite avec cet e-mail ou ce numéro.</p>
                    </form>
                </div>
            </div>
        </>
    );
}
