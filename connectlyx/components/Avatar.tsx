/* Logo de l'entreprise, ou ses initiales sur fond prune. */
export function Avatar({ name, url, size = 'h-12 w-12 text-lg' }: { name: string; url?: string | null; size?: string }) {
  if (url) return <img src={url} alt="" className={`${size} shrink-0 rounded-xl bg-white object-cover ring-2 ring-white`} />;
  const letters = name.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-xl bg-navy font-display font-bold text-sun ring-2 ring-white`}>
      {letters}
    </span>
  );
}
