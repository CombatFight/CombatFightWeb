"use client";
import { useActionState, useState } from "react";
import { Crown } from "lucide-react";
import { registrarResultado, eliminarPelea } from "@/app/admin/acciones";
import type { PeleaCompleta } from "@/lib/tipos";
import { METODOS, nombreDivision } from "@/lib/divisiones";
import BotonEnviar from "@/components/BotonEnviar";
import BotonEliminar from "@/components/BotonEliminar";

export default function EditarPelea({ pelea }: { pelea: PeleaCompleta }) {
  const [estado, accion] = useActionState(registrarResultado, undefined);
  const [resultado, setResultado] = useState(pelea.resultado ?? "");
  const [abierto, setAbierto] = useState(false);

  const etiquetaResultado = !pelea.resultado ? "Pendiente"
    : pelea.resultado === "victoria" ? `Ganó ${pelea.ganador_id === pelea.rojo.id ? pelea.rojo.nombre : pelea.azul.nombre}`
    : pelea.resultado === "empate" ? "Empate" : "Sin resultado";

  return (
    <div className="tarjeta">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <span className="flex h-9 w-9 items-center justify-center bg-carbon-700 font-display text-xl text-white">{pelea.orden}</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">
            <span className="text-red-400">{pelea.rojo.nombre}</span> <span className="text-neutral-500">vs</span> <span className="text-blue-400">{pelea.azul.nombre}</span>
            {pelea.es_titular && <Crown size={15} className="ml-2 inline text-amber-400" />}
          </p>
          <p className="text-xs text-neutral-500">{nombreDivision(pelea.division)} · {pelea.rounds} rounds · {pelea.cartelera}</p>
        </div>
        <span className={`chip ${pelea.resultado ? "bg-green-800 text-white" : "bg-carbon-700 text-neutral-300"}`}>{etiquetaResultado}</span>
        <button type="button" onClick={() => setAbierto(!abierto)} className="btn-oscuro !px-4 !py-1 !text-base">{abierto ? "Cerrar" : "Editar / resultado"}</button>
        <BotonEliminar compacto accion={eliminarPelea.bind(null, pelea.id)} mensaje="¿Eliminar esta pelea de la cartelera?" />
      </div>

      {abierto && (
        <form action={accion} className="grid gap-4 border-t border-carbon-700 p-4 md:grid-cols-4">
          <input type="hidden" name="id" value={pelea.id} />
          <div>
            <label className="label">Cartelera</label>
            <select name="cartelera" defaultValue={pelea.cartelera} className="campo"><option value="estelar">Estelar</option><option value="preliminar">Preliminar</option></select>
          </div>
          <div>
            <label className="label">Rounds</label>
            <select name="rounds" defaultValue={String(pelea.rounds)} className="campo"><option value="3">3</option><option value="5">5</option></select>
          </div>
          <div>
            <label className="label">Orden</label>
            <input name="orden" type="number" min={1} defaultValue={pelea.orden} className="campo" />
          </div>
          <label className="flex items-center gap-2 self-end pb-3 text-white"><input type="checkbox" name="es_titular" defaultChecked={pelea.es_titular} className="h-5 w-5 accent-amber-400" /> Por el título</label>

          <div className="md:col-span-4"><p className="etiqueta !text-fuego-400">Resultado (llénalo cuando termine la pelea)</p></div>
          <div>
            <label className="label">Resultado</label>
            <select name="resultado" value={resultado} onChange={(e) => setResultado(e.target.value as typeof resultado)} className="campo">
              <option value="">Pendiente</option><option value="victoria">Victoria</option><option value="empate">Empate</option><option value="sin_resultado">Sin resultado</option>
            </select>
          </div>
          {resultado === "victoria" && (
            <div>
              <label className="label">Ganador</label>
              <select name="ganador_id" defaultValue={pelea.ganador_id ?? ""} className="campo">
                <option value="" disabled>Elige</option>
                <option value={pelea.rojo.id}>{pelea.rojo.nombre}</option>
                <option value={pelea.azul.id}>{pelea.azul.nombre}</option>
              </select>
            </div>
          )}
          {resultado && (
            <>
              <div>
                <label className="label">Método</label>
                <select name="metodo" defaultValue={pelea.metodo ?? ""} className="campo"><option value="">—</option>{METODOS.map((m) => <option key={m}>{m}</option>)}</select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="label">Round</label><input name="round_final" type="number" min={1} max={5} defaultValue={pelea.round_final ?? ""} className="campo" /></div>
                <div><label className="label">Tiempo</label><input name="tiempo_final" placeholder="4:32" defaultValue={pelea.tiempo_final ?? ""} className="campo" /></div>
              </div>
            </>
          )}
          <div className="flex flex-wrap items-center gap-3 md:col-span-4">
            <BotonEnviar>Guardar</BotonEnviar>
            {estado?.error && <span className="text-sm text-red-400">{estado.error}</span>}
            {estado?.ok && <span className="text-sm text-green-400">{estado.ok}</span>}
            {resultado && <span className="text-xs text-neutral-500">Recuerda actualizar el récord de los peleadores en su ficha.</span>}
          </div>
        </form>
      )}
    </div>
  );
}
