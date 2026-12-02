import Link from "next/link";
import { Crown, Pencil, Search, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Peleador } from "@/lib/tipos";
import { DIVISIONES, nombreDivision } from "@/lib/divisiones";
import { record } from "@/lib/utils";
import FotoPeleador from "@/components/FotoPeleador";
import BotonEliminar from "@/components/BotonEliminar";
import { eliminarPeleador } from "../acciones";

type Params = Promise<{ q?: string; division?: string; ok?: string }>;

export default async function AdminPeleadores({ searchParams }: { searchParams: Params }) {
  const { q = "", division = "", ok } = await searchParams;
  const supabase = await createClient();
  let consulta = supabase.from("peleadores").select("*");
  if (q.trim()) {
    const t = q.trim().replace(/[%,()]/g, "");
    consulta = consulta.or(`nombre.ilike.%${t}%,apodo.ilike.%${t}%`);
  }
  if (division) consulta = consulta.eq("division", division);
  const { data } = await consulta.order("nombre");
  const peleadores = (data ?? []) as Peleador[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="titulo text-5xl">Peleadores</h1>
        <Link href="/admin/peleadores/nuevo" className="btn-fuego"><UserPlus size={18} /> Subir peleador</Link>
      </div>
      {ok && <p className="mt-4 border border-green-800 bg-green-950/40 px-4 py-2 text-green-300">Peleador guardado correctamente.</p>}

      <form className="mt-6 grid gap-3 md:grid-cols-[1fr_240px_auto]">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input name="q" defaultValue={q} placeholder="Buscar..." className="campo pl-10" />
        </div>
        <select name="division" defaultValue={division} className="campo">
          <option value="">Todas las divisiones</option>
          {DIVISIONES.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
        </select>
        <button className="btn-oscuro">Filtrar</button>
      </form>

      <div className="tarjeta mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-carbon-700 text-xs uppercase tracking-wider text-neutral-400">
            <tr><th className="p-3">Peleador</th><th className="p-3">División</th><th className="p-3">Récord</th><th className="p-3">Estado</th><th className="p-3 text-right">Acciones</th></tr>
          </thead>
          <tbody className="divide-y divide-carbon-800">
            {peleadores.map((p) => (
              <tr key={p.id} className="hover:bg-carbon-850">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden"><FotoPeleador url={p.foto_url} nombre={p.nombre} className="h-full w-full" /></div>
                    <div>
                      <p className="flex items-center gap-1.5 font-semibold text-white">{p.nombre} {p.es_campeon && <Crown size={14} className="text-amber-400" />}</p>
                      {p.apodo && <p className="text-xs text-neutral-500">&ldquo;{p.apodo}&rdquo;</p>}
                    </div>
                  </div>
                </td>
                <td className="p-3 text-neutral-300">{nombreDivision(p.division)}{p.ranking ? <span className="ml-1 text-fuego-400">#{p.ranking}</span> : ""}</td>
                <td className="p-3 font-display text-lg text-white">{record(p)}</td>
                <td className="p-3 text-neutral-400">{p.estado}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/peleadores/${p.id}`} className="p-2 text-neutral-400 hover:text-fuego-400" title="Editar" aria-label="Editar"><Pencil size={18} /></Link>
                    <BotonEliminar compacto accion={eliminarPeleador.bind(null, p.id)} mensaje={`¿Eliminar a ${p.nombre}? También se borrarán sus peleas.`} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!peleadores.length && <p className="p-6 text-center text-neutral-500">No hay peleadores todavía. Sube el primero.</p>}
      </div>
    </div>
  );
}
