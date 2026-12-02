export default function FotoPeleador({
  url, nombre, className = "",
}: { url: string | null; nombre: string; className?: string }) {
  if (url) {
    return <img src={url} alt={nombre} className={`object-cover object-top ${className}`} />;
  }
  // Silueta por defecto cuando no hay foto
  return (
    <div className={`flex items-end justify-center overflow-hidden bg-gradient-to-b from-carbon-800 to-carbon-900 ${className}`}>
      <svg viewBox="0 0 100 100" className="h-[85%] w-[85%] text-carbon-600" fill="currentColor" aria-label={nombre}>
        <circle cx="50" cy="30" r="17" />
        <path d="M14 100c0-24 16-40 36-40s36 16 36 40z" />
      </svg>
    </div>
  );
}
