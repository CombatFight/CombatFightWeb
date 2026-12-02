import Link from "next/link";
import { Crown } from "lucide-react";
import FotoPeleador from "./FotoPeleador";
import Redes from "./Redes";
import BotonSeguir from "./BotonSeguir";
import type { Peleador, PeleaCompleta } from "@/lib/tipos";
import { divisionPorId } from "@/lib/divisiones";
import { record } from "@/lib/utils";
import { textoUltimaPelea } from "@/lib/consultas";

export default function TarjetaCampeon({ p, ultima, siguiendo = null }: { p: Peleador; ultima?: PeleaCompleta; siguiendo?: boolean | null }) {
  const div = divisionPorId(p.division);
  const u = textoUltimaPelea(ultima, p.id);
  return (
    <article className="tarjeta corte group relative flex flex-col overflow-hidden">
      <div className="barra-fuego px-4 py-2">
        <p className="font-display text-xl uppercase tracking-wider text-white">{div?.nombre ?? p.division}</p>
      </div>
      <Link href={`/peleadores/${p.id}`} className="relative block aspect-[4/5] overflow-hidden bg-carbon-850">
        <FotoPeleador url={p.foto_url} nombre={p.nombre} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-carbon-900 to-transparent" />
        <span className="chip absolute left-3 top-3 bg-amber-400 text-carbon-950"><Crown size={14} /> Campeón</span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 pt-0">
        <div className="-mt-6 relative">
          <Link href={`/peleadores/${p.id}`} className="titulo text-3xl hover:text-fuego-400">{p.nombre}</Link>
          {p.apodo && <p className="font-semibold text-fuego-400">&ldquo;{p.apodo}&rdquo;</p>}
        </div>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <div><dt className="etiqueta">Récord</dt><dd className="font-display text-2xl text-white">{record(p)}</dd></div>
          <div><dt className="etiqueta">Peso</dt><dd className="font-display text-2xl text-white">{div ? `${div.lb} lb` : "—"}</dd><dd className="text-xs text-neutral-500">{div ? `${div.kg} kg` : ""}</dd></div>
        </dl>
        <div className="text-sm">
          <p className="etiqueta">Última pelea</p>
          {u ? (
            <p className="text-neutral-300"><span className={u.res === "Victoria" ? "text-green-400" : u.res === "Derrota" ? "text-red-400" : "text-neutral-300"}>{u.res}</span> vs {u.rival}{u.metodo ? ` · ${u.metodo}` : ""}</p>
          ) : <p className="text-neutral-500">Sin registro</p>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-carbon-700/70 pt-3">
          <BotonSeguir peleadorId={p.id} siguiendo={siguiendo} />
          <Redes instagram={p.instagram} twitter={p.twitter} facebook={p.facebook} />
        </div>
        <Link href={`/peleadores/${p.id}`} className="-mt-1 font-display text-lg uppercase tracking-wider text-fuego-400 hover:text-fuego-300">Ver perfil →</Link>
      </div>
    </article>
  );
}
