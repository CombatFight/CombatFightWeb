"use client";
import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { alternarSeguir } from "@/lib/acciones-fan";

/** siguiendo = null → no hay sesión */
export default function BotonSeguir({
  peleadorId, siguiendo, grande = false, seguidores,
}: { peleadorId: string; siguiendo: boolean | null; grande?: boolean; seguidores?: number }) {
  const [pendiente, iniciar] = useTransition();
  const [estado, setOptimista] = useOptimistic(siguiendo ?? false);
  const [error, setError] = useState<string | null>(null);
  const total = seguidores === undefined ? undefined : seguidores + (estado ? 1 : 0) - (siguiendo ? 1 : 0);

  const clase = grande ? "btn !px-6" : "btn !px-3 !py-1 !text-base";
  const contador = total !== undefined && (
    <span className="text-sm text-neutral-400">{total} seguidor{total === 1 ? "" : "es"}</span>
  );

  if (siguiendo === null) {
    return (
      <div className="flex items-center gap-3">
        <Link href={`/login?next=/peleadores/${peleadorId}`} className={`${clase} bg-carbon-700 text-white hover:bg-carbon-600`}>
          <Plus size={16} /> Seguir
        </Link>
        {contador}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        disabled={pendiente}
        onClick={() => iniciar(async () => {
          setError(null);
          setOptimista(!estado);
          const r = await alternarSeguir(peleadorId, !estado);
          if (r?.error) setError(r.error);
        })}
        className={`${clase} ${estado ? "bg-fuego-600/20 text-fuego-300 hover:bg-fuego-600/30" : "bg-carbon-700 text-white hover:bg-carbon-600"}`}
      >
        {estado ? <><Check size={16} /> Siguiendo</> : <><Plus size={16} /> Seguir</>}
      </button>
      {contador}
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}
