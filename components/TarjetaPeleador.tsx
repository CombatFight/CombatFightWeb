import Link from "next/link";
import { Crown } from "lucide-react";
import FotoPeleador from "./FotoPeleador";
import type { Peleador } from "@/lib/tipos";
import { nombreDivision } from "@/lib/divisiones";
import { record } from "@/lib/utils";

export default function TarjetaPeleador({ p }: { p: Peleador }) {
  return (
    <Link href={`/peleadores/${p.id}`} className="tarjeta corte group flex flex-col overflow-hidden transition hover:border-fuego-600">
      <div className="relative aspect-square overflow-hidden bg-carbon-850">
        <FotoPeleador url={p.foto_url} nombre={p.nombre} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-carbon-900 to-transparent" />
        {p.es_campeon && <span className="chip absolute left-2 top-2 bg-amber-400 text-carbon-950"><Crown size={13} /> Campeón</span>}
        {!p.es_campeon && p.ranking && <span className="chip absolute left-2 top-2 bg-carbon-950/80 text-white">#{p.ranking}</span>}
        {p.estado !== "activo" && <span className="chip absolute right-2 top-2 bg-carbon-700 text-neutral-300">{p.estado}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="etiqueta !text-fuego-400">{nombreDivision(p.division)}</p>
        <p className="titulo mt-1 text-2xl group-hover:text-fuego-400">{p.nombre}</p>
        {p.apodo && <p className="text-sm text-neutral-400">&ldquo;{p.apodo}&rdquo;</p>}
        <p className="mt-auto pt-3 font-display text-2xl text-white">{record(p)} <span className="text-sm font-body text-neutral-500">(G-P-E)</span></p>
      </div>
    </Link>
  );
}
