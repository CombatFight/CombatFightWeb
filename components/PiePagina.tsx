import Link from "next/link";

export default function PiePagina() {
  return (
    <footer className="mt-20 border-t border-carbon-700/60 bg-carbon-950">
      <div className="barra-fuego h-0.5 w-full opacity-70" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div className="flex items-center gap-4">
          <img src="/logo.png" alt="Combat Fight" className="h-20 w-20" />
          <div>
            <p className="titulo text-3xl">Combat <span className="texto-fuego">Fight</span></p>
            <p className="text-sm text-neutral-500">Donde nacen los campeones.</p>
          </div>
        </div>
        <div>
          <p className="etiqueta mb-3">Explora</p>
          <ul className="space-y-1.5 text-neutral-300">
            <li><Link href="/peleadores" className="hover:text-fuego-400">Peleadores</Link></li>
            <li><Link href="/eventos" className="hover:text-fuego-400">Eventos y cartelera</Link></li>
            <li><Link href="/rankings" className="hover:text-fuego-400">Rankings</Link></li>
            <li><Link href="/pronosticos" className="hover:text-fuego-400">Pronósticos</Link></li>
          </ul>
        </div>
        <div>
          <p className="etiqueta mb-3">Con el apoyo de</p>
          <p className="font-display text-2xl tracking-wider text-white">Energy M <span className="text-neutral-600">|</span> <span className="text-amber-400">Línea Store</span></p>
        </div>
      </div>
      <p className="border-t border-carbon-800 py-4 text-center text-xs text-neutral-600">
        © {new Date().getFullYear()} Combat Fight. Todos los derechos reservados.
      </p>
    </footer>
  );
}
