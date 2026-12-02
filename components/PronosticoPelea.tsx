"use client";
import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { Check, Lock, X } from "lucide-react";
import { guardarPronostico } from "@/lib/acciones-fan";

type Lado = { id: string; nombre: string };

export default function PronosticoPelea({
  peleaId, eventoId, rojo, azul, miPick, votosRojo, votosAzul, abierto, conSesion, ganadorId, resultado,
}: {
  peleaId: string; eventoId: string; rojo: Lado; azul: Lado; miPick: string | null;
  votosRojo: number; votosAzul: number; abierto: boolean; conSesion: boolean;
  ganadorId: string | null; resultado: string | null;
}) {
  const [pendiente, iniciar] = useTransition();
  const [pick, setPick] = useOptimistic(miPick);
  const [error, setError] = useState<string | null>(null);

  // Ajusta los conteos con el voto optimista
  let r = votosRojo, a = votosAzul;
  if (miPick === rojo.id) r--; if (miPick === azul.id) a--;
  if (pick === rojo.id) r++; if (pick === azul.id) a++;
  const total = r + a;
  const pr = total ? Math.round((r / total) * 100) : 50;

  const elegir = (id: string) => {
    if (!abierto || !conSesion) return;
    const nuevo = pick === id ? null : id;
    iniciar(async () => {
      setError(null);
      setPick(nuevo);
      const res = await guardarPronostico(peleaId, nuevo);
      if (res?.error) setError(res.error);
    });
  };

  const acerto = resultado === "victoria" && pick ? pick === ganadorId : null;

  const Boton = ({ lado, color }: { lado: Lado; color: "rojo" | "azul" }) => {
    const activo = pick === lado.id;
    const clases = color === "rojo"
      ? (activo ? "bg-red-600 border-red-600 text-white" : "border-red-600/50 text-neutral-200 enabled:hover:bg-red-600/20")
      : (activo ? "bg-blue-600 border-blue-600 text-white" : "border-blue-600/50 text-neutral-200 enabled:hover:bg-blue-600/20");
    return (
      <button
        type="button"
        disabled={!abierto || !conSesion || pendiente}
        onClick={() => elegir(lado.id)}
        className={`flex-1 border px-3 py-2 text-left text-sm font-semibold transition disabled:cursor-default ${clases}`}
      >
        <span className="flex items-center gap-1.5">{activo && <Check size={15} />} Gana {lado.nombre.split(" ").slice(-1)}</span>
      </button>
    );
  };

  return (
    <div className="mt-4 border-t border-carbon-700/70 pt-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="etiqueta !text-fuego-400">Pronóstico</p>
        {!abierto && <span className="flex items-center gap-1 text-xs text-neutral-500"><Lock size={12} /> Cerrado</span>}
        {acerto === true && <span className="chip bg-green-600 text-white"><Check size={13} /> Acertaste</span>}
        {acerto === false && <span className="chip bg-red-800 text-white"><X size={13} /> Fallaste</span>}
      </div>

      {abierto && conSesion && (
        <div className="mb-3 flex gap-2">
          <Boton lado={rojo} color="rojo" />
          <Boton lado={azul} color="azul" />
        </div>
      )}
      {abierto && !conSesion && (
        <p className="mb-3 text-sm text-neutral-400">
          <Link href={`/login?next=/eventos/${eventoId}`} className="font-semibold text-fuego-400 hover:underline">Ingresa</Link> para hacer tu pronóstico.
        </p>
      )}
      {!abierto && pick && (
        <p className="mb-3 text-sm text-neutral-400">Tu pronóstico: <span className="text-white">{pick === rojo.id ? rojo.nombre : azul.nombre}</span></p>
      )}

      <div className="flex h-2.5 overflow-hidden bg-carbon-800">
        <div className="bg-red-600 transition-all" style={{ width: `${total ? pr : 50}%`, opacity: total ? 1 : 0.25 }} />
        <div className="flex-1 bg-blue-600" style={{ opacity: total ? 1 : 0.25 }} />
      </div>
      <div className="mt-1 flex justify-between text-xs text-neutral-400">
        <span>{total ? `${pr}%` : "—"} {rojo.nombre.split(" ").slice(-1)}</span>
        <span>{total} pronóstico{total === 1 ? "" : "s"}</span>
        <span>{azul.nombre.split(" ").slice(-1)} {total ? `${100 - pr}%` : "—"}</span>
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
