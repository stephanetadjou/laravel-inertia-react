import { Link, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Belyah Pro : bouton chat flottant (bas à droite) avec le nombre de discussions à traiter,
 * et un panneau de réponse rapide sans quitter l'écran en cours. L'écran Discussions
 * complet reste dans le groupe « Clientes » du menu.
 */
interface Conv {
    id: number;
    name: string;
    needs_attention: boolean;
    last: string | null;
    last_at: string | null;
}
interface Msg {
    id: string;
    direction: 'in' | 'out';
    body: string | null;
    at: string;
}
interface Thread {
    id: number;
    name: string;
    phone: string;
    messages: Msg[];
    window_open: boolean;
}

const time = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

async function getJson<T>(url: string): Promise<T> {
    const r = await fetch(url, { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin' });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
}

export default function ChatFab() {
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const [todo, setTodo] = useState(0);
    const [list, setList] = useState<Conv[]>([]);
    const [thread, setThread] = useState<Thread | null>(null);
    const [body, setBody] = useState('');
    const [q, setQ] = useState('');
    const [sending, setSending] = useState(false);
    const end = useRef<HTMLDivElement>(null);

    const loadList = useCallback(() => {
        getJson<{ todo: number; conversations: Conv[] }>(`/discussions-quick${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
            .then((d) => {
                setTodo(d.todo);
                window.dispatchEvent(new CustomEvent('bx-chat-todo', { detail: d.todo }));
                setList(d.conversations);
            })
            .catch(() => undefined);
    }, [q]);
    const loadThread = useCallback((id: number) => {
        getJson<Thread>(`/discussions-quick/${id}`)
            .then(setThread)
            .catch(() => undefined);
    }, []);

    useEffect(() => {
        loadList();
        const t = window.setInterval(loadList, 60000);
        return () => window.clearInterval(t);
    }, [loadList]);
    useEffect(() => {
        if (!open) return;
        const t = window.setTimeout(loadList, 250);
        return () => window.clearTimeout(t);
    }, [open, loadList]);
    useEffect(() => {
        end.current?.scrollIntoView({ block: 'end' });
    }, [thread]);

    if (url.startsWith('/discussions')) return null;

    const send = () => {
        if (!thread || !body.trim()) return;
        setSending(true);
        router.post(
            `/discussions/${thread.id}/reply`,
            { body: body.trim() },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setBody(''),
                onFinish: () => {
                    setSending(false);
                    loadThread(thread.id);
                    loadList();
                },
            },
        );
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="fixed right-5 bottom-44 z-[99998] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/20 transition hover:scale-105 md:bottom-6"
                aria-label={open ? 'Fermer les discussions' : `Discussions WhatsApp${todo ? ` : ${todo} à traiter` : ''}`}
                aria-expanded={open}
            >
                <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true">
                    <path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4.1 1.3 1.3-4-.3-.4a10.5 10.5 0 1 1 9 4.9zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.2-.6-.4z" />
                </svg>
                {todo > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[12px] font-bold ring-2 ring-white">
                        {todo > 99 ? '99+' : todo}
                    </span>
                )}
            </button>

            {open && (
                <section
                    className="fixed right-5 bottom-60 z-[99998] flex h-[min(560px,70vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 md:bottom-24 dark:bg-gray-900"
                    aria-label="Réponse rapide WhatsApp"
                >
                    <header className="flex items-center gap-2 bg-[var(--color-ink-strong)] px-4 py-3 text-white">
                        {thread && (
                            <button type="button" onClick={() => setThread(null)} className="-ml-1 rounded p-1 hover:bg-white/10" aria-label="Retour à la liste">
                                ←
                            </button>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-bold">{thread ? thread.name : 'Discussions'}</p>
                            <p className="truncate text-[12px] text-white/70">{thread ? thread.phone : todo ? `${todo} à traiter` : 'Tout est à jour'}</p>
                        </div>
                        <Link href={thread ? `/discussions/${thread.id}` : '/discussions'} className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold hover:bg-white/25">
                            Tout voir
                        </Link>
                    </header>

                    {!thread && (
                        <div className="border-b border-gray-100 p-2 dark:border-gray-800">
                            <input
                                type="search"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Rechercher un client (nom ou numéro)"
                                aria-label="Rechercher un client"
                                autoFocus
                                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-[14px] focus:border-[var(--color-brand)] focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                            />
                        </div>
                    )}
                    {!thread ? (
                        <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto dark:divide-gray-800">
                            {list.length === 0 && <li className="p-6 text-center text-sm text-gray-500">{q.trim() ? 'Aucun client trouvé.' : 'Aucune discussion pour le moment.'}</li>}
                            {list.map((c) => (
                                <li key={c.id}>
                                    <button type="button" onClick={() => loadThread(c.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[13px] font-bold text-[var(--color-brand-text)]">
                                            {c.name.slice(0, 1).toUpperCase()}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-2">
                                                <b className="truncate text-[14px] text-gray-900 dark:text-white">{c.name}</b>
                                                {c.needs_attention && <span className="h-2 w-2 shrink-0 rounded-full bg-rose-600" aria-label="À traiter" />}
                                                <span className="ml-auto shrink-0 text-[11px] text-gray-400">{time(c.last_at)}</span>
                                            </span>
                                            <span className="block truncate text-[13px] text-gray-500">{c.last}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <>
                            <div className="flex-1 space-y-2 overflow-y-auto bg-[#F2F7F5] p-3 dark:bg-gray-950">
                                {thread.messages.map((m) => (
                                    <div key={m.id} className={`flex ${m.direction === 'out' ? 'justify-end' : 'justify-start'}`}>
                                        <p
                                            className={`max-w-[80%] rounded-2xl px-3 py-2 text-[13.5px] whitespace-pre-wrap shadow-sm ${m.direction === 'out' ? 'rounded-br-sm bg-[#DCF8C6] text-gray-900' : 'rounded-bl-sm bg-white text-gray-900'}`}
                                        >
                                            {m.body}
                                            <span className="mt-0.5 block text-right text-[10.5px] text-gray-400">{time(m.at)}</span>
                                        </p>
                                    </div>
                                ))}
                                <div ref={end} />
                            </div>
                            {thread.window_open ? (
                                <form
                                    className="flex items-end gap-2 border-t border-gray-100 p-2 dark:border-gray-800"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        send();
                                    }}
                                >
                                    <textarea
                                        value={body}
                                        onChange={(e) => setBody(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                send();
                                            }
                                        }}
                                        rows={1}
                                        placeholder="Votre réponse…"
                                        className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2 text-[14px] dark:border-gray-700 dark:bg-gray-800"
                                        aria-label="Votre réponse"
                                    />
                                    <button type="submit" disabled={sending || !body.trim()} className="h-10 rounded-xl bg-[var(--color-brand)] px-4 text-[14px] font-semibold text-white disabled:opacity-50">
                                        Envoyer
                                    </button>
                                </form>
                            ) : (
                                <p className="border-t border-gray-100 p-3 text-[12.5px] text-gray-500 dark:border-gray-800">
                                    Le client n’a pas écrit depuis plus de 24 h : répondez avec un modèle depuis{' '}
                                    <Link href={`/discussions/${thread.id}`} className="font-semibold text-[var(--color-brand-text)] underline">
                                        l’écran Discussions
                                    </Link>
                                    .
                                </p>
                            )}
                        </>
                    )}
                </section>
            )}
        </>
    );
}
