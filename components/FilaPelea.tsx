import Link from "next/link";
import { Crown } from "lucide-react";
import FotoPeleador from "./FotoPeleador";
import type { PeleaCompleta, Peleador } from "@/lib/tipos";
import { nombreDivision } from "@/lib/divisiones";
import { record } from "@/lib/utils";

function Lado({ p, pelea, alinear }: { p: Peleador; pelea: PeleaCompleta; alinear: "izq" | "der" }) {
  const gano = pelea.resultado === "victoria" && pelea.ganador_id === p.id;
  const perdio = pelea.resultado === "victoria" && pelea.ganador_id !== p.id;
  return (
    <Link href={`/peleadores/${p.id}`} className={`group flex flex-1 items-center gap-3 ${alinear === "der" ? "flex-row-reverse text-right" : ""} ${perdio ? "opacity-55" : ""}`}>
      <div className={`relative h-20 w-20 shrink-0 overflow-hidden border-2 md:h-24 md:w-24 ${alinear === "izq" ? "border-red-600" : "border-blue-600"}`}>
        <FotoPeleador url={p.foto_url} nombre={p.nombre} className="h-full w-full" />
      </div>
      <div className="min-w-0">
        {gano && <span className="chip mb-1 bg-green-600 text-white">Ganador</span>}
        <p className="titulo truncate text-2xl group-hover:text-fuego-400 md:text-3xl">{p.nombre}</p>
        <p className="text-sm text-neutral-400">{record(p)}{p.es_campeon ? " · Campeón" : p.ranking ? ` · #${p.ranking}` : ""}</p>
      </div>
    </Link>
  );
}

export default function FilaPelea({ pelea, destacada = false, children }: { pelea: PeleaCompleta; destacada?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`tarjeta p-4 md:p-5 ${destacada ? "border-fuego-600/70" : ""}`}>
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-center">
        {pelea.es_titular && <span className="chip bg-amber-400 text-carbon-950"><Crown size={13} /> Pelea por el título</span>}
        <span className="etiqueta">{nombreDivision(pelea.division)} · {pelea.rounds} rounds</span>
      </div>
      <div className="flex items-center gap-3 md:gap-6">
        <Lado p={pelea.rojo} pelea={pelea} alinear="izq" />
        <span className="titulo texto-fuego shrink-0 text-3xl md:text-4xl">VS</span>
        <Lado p={pelea.azul} pelea={pelea} alinear="der" />
      </div>
      {pelea.resultado && (
        <p className="mt-4 border-t border-carbon-700/70 pt-3 text-center text-sm text-neutral-300">
          {pelea.resultado === "empate" && "Empate"}
          {pelea.resultado === "sin_resultado" && "Sin resultado"}
          {pelea.resultado === "victoria" && "Resultado"}
          {pelea.metodo && <> · <span className="text-white">{pelea.metodo}</span></>}
          {pelea.round_final && <> · Round {pelea.round_final}</>}
          {pelea.tiempo_final && <> · {pelea.tiempo_final}</>}
        </p>
      )}
      {children}
    </div>
  );
}
