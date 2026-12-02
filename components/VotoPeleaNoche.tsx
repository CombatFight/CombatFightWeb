"use client";
import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { Flame, Check } from "lucide-react";
import { votarPeleaNoche } from "@/lib/acciones-fan";

type Opcion = { id: string; titulo: string; votos: number };

export default function VotoPeleaNoche({
  eventoId, opciones, miVoto, conSesion,
}: { eventoId: string; opciones: Opcion[]; miVoto: string | null; conSesion: boolean }) {
  const [pendiente, iniciar] = useTransition();
  const [voto, setVoto] = useOptimistic(miVoto);
  const [error, setError] = useState<string | null>(null);

  const ajustadas = opciones.map((o) => ({
    ...o,
    votos: o.votos - (miVoto === o.id ? 1 : 0) + (voto === o.id ? 1 : 0),
  }));
  const total = ajustadas.reduce((s, o) => s + o.votos, 0);
  const max = Math.max(0, ...ajustadas.map((o) => o.votos));

  return (
    <section className="tarjeta corte border-fuego-700/50 p-5">
      <h2 className="titulo flex items-center gap-2 text-4xl"><Flame className="text-fuego-500" /> Pelea de la <span className="texto-fuego">noche</span></h2>
      <p className="mt-1 text-sm text-neutral-400">
        {conSesion ? "Vota por la mejor pelea del evento. Puedes cambiar tu voto." : <><Link href={`/login?next=/eventos/${eventoId}`} className="font-semibold text-fuego-400 hover:underline">Ingresa</Link> para votar.</>}
        {" "}{total} voto{total === 1 ? "" : "s"} en total.
      </p>
      <div className="mt-4 space-y-2">
        {ajustadas.map((o) => {
          const pct = total ? Math.round((o.votos / total) * 100) : 0;
          const lider = total > 0 && o.votos === max;
          const mio = voto === o.id;
          return (
            <button
              key={o.id}
              type="button"
              disabled={!conSesion || pendiente}
              onClick={() => iniciar(async () => {
                setError(null);
                setVoto(o.id);
                const r = await votarPeleaNoche(eventoId, o.id);
                if (r?.error) setError(r.error);
              })}
              className={`relative block w-full overflow-hidden border px-4 py-3 text-left transition disabled:cursor-default ${mio ? "border-fuego-500" : "border-carbon-600 enabled:hover:border-fuego-600"}`}
            >
              <span className={`absolute inset-y-0 left-0 ${lider ? "barra-fuego opacity-40" : "bg-carbon-700"}`} style={{ width: `${pct}%` }} />
              <span className="relative flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-white">
                  {mio && <Check size={16} className="text-fuego-400" />}
                  {o.titulo}
                </span>
                <span className="font-display text-xl text-white">{pct}%</span>
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </section>
  );
}
