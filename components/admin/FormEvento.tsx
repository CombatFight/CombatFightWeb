"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { ImagePlus } from "lucide-react";
import { guardarEvento } from "@/app/admin/acciones";
import type { Evento } from "@/lib/tipos";
import { aInputFecha } from "@/lib/utils";
import BotonEnviar from "@/components/BotonEnviar";

export default function FormEvento({ e }: { e?: Evento }) {
  const [estado, accion] = useActionState(guardarEvento, undefined);
  const [vista, setVista] = useState<string | null>(e?.poster_url ?? null);

  return (
    <form action={accion} className="tarjeta space-y-5 p-5">
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label" htmlFor="nombre">Nombre del evento *</label>
          <input id="nombre" name="nombre" required defaultValue={e?.nombre} placeholder="Ej. Combat Fight 1: Montería en llamas" className="campo" />
        </div>
        <div>
          <label className="label" htmlFor="fecha">Fecha y hora (Colombia) *</label>
          <input id="fecha" name="fecha" type="datetime-local" required defaultValue={aInputFecha(e?.fecha)} className="campo" />
        </div>
        <div>
          <label className="label" htmlFor="estado">Estado</label>
          <select id="estado" name="estado" defaultValue={e?.estado ?? "programado"} className="campo">
            <option value="programado">Programado</option><option value="finalizado">Finalizado</option><option value="cancelado">Cancelado</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="lugar">Lugar / escenario</label>
          <input id="lugar" name="lugar" defaultValue={e?.lugar ?? ""} placeholder="Ej. Coliseo Miguel Happy Lora" className="campo" />
        </div>
        <div>
          <label className="label" htmlFor="ciudad">Ciudad</label>
          <input id="ciudad" name="ciudad" defaultValue={e?.ciudad ?? ""} placeholder="Ej. Montería" className="campo" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="descripcion">Descripción</label>
          <textarea id="descripcion" name="descripcion" rows={3} defaultValue={e?.descripcion ?? ""} className="campo" placeholder="Información del evento, boletería, transmisión..." />
        </div>
        <div className="md:col-span-2">
          <p className="label">Póster (opcional)</p>
          <div className="flex flex-wrap items-center gap-4">
            {vista && <img src={vista} alt="" className="h-28 w-48 border border-carbon-600 object-cover" />}
            <label className="btn-oscuro cursor-pointer !text-base">
              <ImagePlus size={16} /> {vista ? "Cambiar póster" : "Subir póster"}
              <input type="file" name="poster" accept="image/*" className="hidden" onChange={(ev) => { const f = ev.target.files?.[0]; if (f) setVista(URL.createObjectURL(f)); }} />
            </label>
            {e?.poster_url && <label className="flex items-center gap-2 text-xs text-neutral-400"><input type="checkbox" name="quitar_poster" /> Quitar póster</label>}
          </div>
        </div>
      </div>
      {estado?.error && <p className="border border-red-800 bg-red-950/50 px-4 py-3 text-red-300">{estado.error}</p>}
      {estado?.ok && <p className="border border-green-800 bg-green-950/40 px-4 py-3 text-green-300">{estado.ok}</p>}
      <div className="flex gap-3">
        <BotonEnviar>{e ? "Guardar evento" : "Crear evento"}</BotonEnviar>
        {!e && <Link href="/admin/eventos" className="btn-oscuro">Cancelar</Link>}
      </div>
    </form>
  );
}
