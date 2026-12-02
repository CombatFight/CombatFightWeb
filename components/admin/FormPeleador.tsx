"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { guardarPeleador } from "@/app/admin/acciones";
import type { Peleador } from "@/lib/tipos";
import { DIVISIONES, POSTURAS } from "@/lib/divisiones";
import BotonEnviar from "@/components/BotonEnviar";
import FotoPeleador from "@/components/FotoPeleador";

function Campo({ label, name, def, type = "text", ph, step, min, max }: {
  label: string; name: string; def?: string | number | null; type?: string; ph?: string; step?: string; min?: number; max?: number;
}) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} defaultValue={def ?? ""} placeholder={ph} step={step} min={min} max={max} className="campo" />
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset className="tarjeta p-5">
      <legend className="titulo bg-carbon-950 px-2 text-2xl text-fuego-400">{titulo}</legend>
      {children}
    </fieldset>
  );
}

export default function FormPeleador({ p }: { p?: Peleador }) {
  const [estado, accion] = useActionState(guardarPeleador, undefined);
  const [vista, setVista] = useState<string | null>(p?.foto_url ?? null);
  const [campeon, setCampeon] = useState(p?.es_campeon ?? false);

  return (
    <form action={accion} className="space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}

      <Bloque titulo="Datos principales">
        <div className="grid gap-5 md:grid-cols-[200px_1fr]">
          <div>
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-carbon-600 bg-carbon-850">
              {vista ? <img src={vista} alt="" className="h-full w-full object-cover object-top" /> : <FotoPeleador url={null} nombre="" className="h-full w-full" />}
            </div>
            <label className="btn-oscuro mt-2 w-full cursor-pointer !text-base">
              <Camera size={16} /> {vista ? "Cambiar foto" : "Subir foto"}
              <input type="file" name="foto" accept="image/*" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) setVista(URL.createObjectURL(f)); }} />
            </label>
            {p?.foto_url && (
              <label className="mt-2 flex items-center gap-2 text-xs text-neutral-400"><input type="checkbox" name="quitar_foto" /> Quitar foto actual</label>
            )}
            <p className="mt-1 text-xs text-neutral-500">JPG o PNG, máx. 5 MB. Mejor con fondo limpio.</p>
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <Campo label="Nombre completo *" name="nombre" def={p?.nombre} ph="Ej. Juan Pérez" />
            <Campo label="Apodo" name="apodo" def={p?.apodo} ph="Ej. El Rayo" />
            <div>
              <label className="label" htmlFor="division">División *</label>
              <select id="division" name="division" defaultValue={p?.division ?? ""} required className="campo">
                <option value="" disabled>Elige una división</option>
                {DIVISIONES.map((d) => <option key={d.id} value={d.id}>{d.nombre} ({d.lb} lb)</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="estado">Estado</label>
              <select id="estado" name="estado" defaultValue={p?.estado ?? "activo"} className="campo">
                <option value="activo">Activo</option><option value="inactivo">Inactivo</option><option value="retirado">Retirado</option>
              </select>
            </div>
            <label className="flex items-center gap-3 border border-carbon-600 bg-carbon-850 px-3 py-2.5 sm:col-span-1">
              <input type="checkbox" name="es_campeon" checked={campeon} onChange={(e) => setCampeon(e.target.checked)} className="h-5 w-5 accent-amber-400" />
              <span className="font-semibold text-white">Es el campeón de su división</span>
            </label>
            <div>
              <label className="label" htmlFor="ranking">Ranking (1 a 15)</label>
              <input id="ranking" name="ranking" type="number" min={1} max={15} defaultValue={p?.ranking ?? ""} disabled={campeon} placeholder={campeon ? "El campeón no lleva número" : "Sin ranking"} className="campo disabled:opacity-50" />
            </div>
          </div>
        </div>
      </Bloque>

      <Bloque titulo="Récord">
        <div className="grid grid-cols-3 gap-4">
          <Campo label="Victorias" name="victorias" type="number" min={0} def={p?.victorias ?? 0} />
          <Campo label="Derrotas" name="derrotas" type="number" min={0} def={p?.derrotas ?? 0} />
          <Campo label="Empates" name="empates" type="number" min={0} def={p?.empates ?? 0} />
        </div>
        <p className="etiqueta mb-3 mt-5">¿Cómo ganó? (suma de victorias)</p>
        <div className="grid grid-cols-3 gap-4">
          <Campo label="Por KO/TKO" name="victorias_ko" type="number" min={0} def={p?.victorias_ko ?? 0} />
          <Campo label="Por sumisión" name="victorias_sumision" type="number" min={0} def={p?.victorias_sumision ?? 0} />
          <Campo label="Por decisión" name="victorias_decision" type="number" min={0} def={p?.victorias_decision ?? 0} />
        </div>
      </Bloque>

      <Bloque titulo="Físico y origen">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Campo label="Fecha de nacimiento" name="fecha_nacimiento" type="date" def={p?.fecha_nacimiento} />
          <Campo label="Altura (cm)" name="altura_cm" type="number" step="0.1" def={p?.altura_cm} ph="175" />
          <Campo label="Peso (kg)" name="peso_kg" type="number" step="0.1" def={p?.peso_kg} ph="70.3" />
          <Campo label="Alcance (cm)" name="alcance_cm" type="number" step="0.1" def={p?.alcance_cm} ph="180" />
          <div>
            <label className="label" htmlFor="postura">Postura</label>
            <select id="postura" name="postura" defaultValue={p?.postura ?? ""} className="campo">
              <option value="">—</option>{POSTURAS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <Campo label="Gimnasio / equipo" name="gimnasio" def={p?.gimnasio} ph="Energym" />
          <Campo label="País" name="pais" def={p?.pais} ph="Colombia" />
          <Campo label="Ciudad" name="ciudad" def={p?.ciudad} ph="Montería" />
        </div>
      </Bloque>

      <Bloque titulo="Redes y biografía">
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo label="Instagram" name="instagram" def={p?.instagram} ph="@usuario" />
          <Campo label="X / Twitter" name="twitter" def={p?.twitter} ph="@usuario" />
          <Campo label="Facebook" name="facebook" def={p?.facebook} ph="usuario o enlace" />
        </div>
        <div className="mt-4">
          <label className="label" htmlFor="biografia">Biografía</label>
          <textarea id="biografia" name="biografia" rows={5} defaultValue={p?.biografia ?? ""} className="campo" placeholder="Historia del peleador, logros, estilo..." />
        </div>
      </Bloque>

      {estado?.error && <p className="border border-red-800 bg-red-950/50 px-4 py-3 text-red-300">{estado.error}</p>}
      <div className="flex gap-3">
        <BotonEnviar>{p ? "Guardar cambios" : "Subir peleador"}</BotonEnviar>
        <Link href="/admin/peleadores" className="btn-oscuro">Cancelar</Link>
      </div>
    </form>
  );
}
