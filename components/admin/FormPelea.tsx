"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { guardarPelea } from "@/app/admin/acciones";
import type { Peleador } from "@/lib/tipos";
import { DIVISIONES, nombreDivision } from "@/lib/divisiones";
import { record } from "@/lib/utils";
import BotonEnviar from "@/components/BotonEnviar";

export default function FormPelea({ eventoId, peleadores, siguienteOrden }: { eventoId: string; peleadores: Peleador[]; siguienteOrden: number }) {
  const [estado, accion] = useActionState(guardarPelea, undefined);
  const [division, setDivision] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) { form.current?.reset(); setDivision(""); }
  }, [estado]);

  const lista = division ? peleadores.filter((p) => p.division === division) : peleadores;
  const opcion = (p: Peleador) => `${p.nombre} (${record(p)})${division ? "" : ` · ${nombreDivision(p.division)}`}`;

  return (
    <form ref={form} action={accion} className="tarjeta space-y-4 border-fuego-700/50 p-5">
      <h3 className="titulo text-3xl">Programar pelea</h3>
      <input type="hidden" name="evento_id" value={eventoId} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label" htmlFor="division-p">División *</label>
          <select id="division-p" name="division" required value={division} onChange={(e) => setDivision(e.target.value)} className="campo">
            <option value="">Elige la división (filtra a los peleadores)</option>
            {DIVISIONES.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-red-400" htmlFor="rojo">Esquina roja *</label>
          <select id="rojo" name="peleador_rojo_id" required defaultValue="" className="campo">
            <option value="" disabled>Elige peleador</option>
            {lista.map((p) => <option key={p.id} value={p.id}>{opcion(p)}</option>)}
          </select>
        </div>
        <div>
          <label className="label !text-blue-400" htmlFor="azul">Esquina azul *</label>
          <select id="azul" name="peleador_azul_id" required defaultValue="" className="campo">
            <option value="" disabled>Elige peleador</option>
            {lista.map((p) => <option key={p.id} value={p.id}>{opcion(p)}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-3 md:col-span-2">
          <div>
            <label className="label" htmlFor="cartelera">Cartelera</label>
            <select id="cartelera" name="cartelera" className="campo"><option value="estelar">Estelar</option><option value="preliminar">Preliminar</option></select>
          </div>
          <div>
            <label className="label" htmlFor="rounds">Rounds</label>
            <select id="rounds" name="rounds" className="campo"><option value="3">3</option><option value="5">5</option></select>
          </div>
          <div>
            <label className="label" htmlFor="orden">Orden</label>
            <input id="orden" name="orden" type="number" min={1} defaultValue={siguienteOrden} className="campo" />
          </div>
        </div>
        <label className="flex items-center gap-3 text-white"><input type="checkbox" name="es_titular" className="h-5 w-5 accent-amber-400" /> Pelea por el título</label>
        <p className="text-xs text-neutral-500 md:text-right">Orden 1 = pelea principal de la noche.</p>
      </div>
      {lista.length === 0 && division && <p className="text-sm text-amber-400">No hay peleadores en esta división todavía.</p>}
      {estado?.error && <p className="border border-red-800 bg-red-950/50 px-4 py-2 text-red-300">{estado.error}</p>}
      {estado?.ok && <p className="border border-green-800 bg-green-950/40 px-4 py-2 text-green-300">{estado.ok}</p>}
      <BotonEnviar pendiente="Programando...">Programar pelea</BotonEnviar>
    </form>
  );
}
