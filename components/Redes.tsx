function enlace(valor: string, base: string) {
  if (valor.startsWith("http")) return valor;
  return base + valor.replace(/^@/, "");
}

const Icono = {
  x: (t: number) => (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" /></svg>
  ),
  instagram: (t: number) => (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
  ),
  facebook: (t: number) => (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.5V2H14c-3.3 0-4 2.4-4 4v2.5H7.5V12H10v10h4V12h3l.5-3.5H14Z" /></svg>
  ),
};

export default function Redes({
  instagram, twitter, facebook, tam = 18,
}: { instagram: string | null; twitter: string | null; facebook: string | null; tam?: number }) {
  if (!instagram && !twitter && !facebook) return null;
  const clase = "text-neutral-400 transition hover:text-fuego-400";
  return (
    <div className="flex items-center gap-3">
      {twitter && <a href={enlace(twitter, "https://x.com/")} target="_blank" rel="noreferrer" className={clase} aria-label="X / Twitter">{Icono.x(tam)}</a>}
      {instagram && <a href={enlace(instagram, "https://instagram.com/")} target="_blank" rel="noreferrer" className={clase} aria-label="Instagram">{Icono.instagram(tam)}</a>}
      {facebook && <a href={enlace(facebook, "https://facebook.com/")} target="_blank" rel="noreferrer" className={clase} aria-label="Facebook">{Icono.facebook(tam)}</a>}
    </div>
  );
}
