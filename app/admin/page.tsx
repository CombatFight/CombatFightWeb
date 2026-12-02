import Link from "next/link";
import { CalendarPlus, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento } from "@/lib/tipos";
import { fechaLarga } from "@/lib/utils";

export default async function ResumenAdmin() {
  const supabase = await createClient();
  const ahora = new Date().toISOString();
  const [pel, camp, evs, pelProg, prox] = await Promise.all([
    supabase.from("peleadores").select("id", { count: "exact", head: true }),
    supabase.from("peleadores").select("id", { count: "exact", head: true }).eq("es_campeon", true),
    supabase.from("eventos").select("id", { count: "exact", head: true }).eq("estado", "programado").gte("fecha", ahora),
    supabase.from("peleas").select("id", { count: "exact", head: true }).is("resultado", null),
    supabase.from("eventos").select("*").eq("estado", "programado").gte("fecha", ahora).order("fecha").limit(5),
  ]);
  const tarjetas = [
    { t: "Peleadores", v: pel.count ?? 0 },
    { t: "Campeones", v: camp.count ?? 0 },
    { t: "Eventos próximos", v: evs.count ?? 0 },
    { t: "Peleas sin resultado", v: pelProg.count ?? 0 },
  ];
  const eventos = (prox.data ?? []) as Evento[];

  return (
    <div>
      <h1 className="titulo text-5xl">Resumen</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {tarjetas.map((c) => (
          <div key={c.t} className="tarjeta corte p-5">
            <p className="etiqueta">{c.t}</p>
            <p className="mt-2 font-display text-5xl text-white">{c.v}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/peleadores/nuevo" className="btn-fuego"><UserPlus size={18} /> Subir peleador</Link>
        <Link href="/admin/eventos/nuevo" className="btn-oscuro"><CalendarPlus size={18} /> Programar evento</Link>
      </div>
      <h2 className="titulo mb-4 mt-10 text-3xl">Próximos eventos</h2>
      {eventos.length ? (
        <div className="tarjeta divide-y divide-carbon-700/70">
          {eventos.map((e) => (
            <Link key={e.id} href={`/admin/eventos/${e.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-carbon-850">
              <span className="font-semibold text-white">{e.nombre}</span>
              <span className="text-sm text-neutral-400">{fechaLarga(e.fecha)}</span>
            </Link>
          ))}
        </div>
      ) : <p className="tarjeta p-5 text-neutral-500">No hay eventos programados.</p>}
    </div>
  );
}
