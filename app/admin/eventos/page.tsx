import Link from "next/link";
import { CalendarPlus, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento } from "@/lib/tipos";
import { fechaCorta, hora } from "@/lib/utils";

export default async function AdminEventos() {
  const supabase = await createClient();
  const { data } = await supabase.from("eventos").select("*, peleas(count)").order("fecha", { ascending: false });
  const eventos = (data ?? []) as (Evento & { peleas: { count: number }[] })[];
  const colores = { programado: "bg-fuego-600 text-white", finalizado: "bg-carbon-700 text-neutral-300", cancelado: "bg-red-800 text-white" };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="titulo text-5xl">Eventos y peleas</h1>
        <Link href="/admin/eventos/nuevo" className="btn-fuego"><CalendarPlus size={18} /> Programar evento</Link>
      </div>
      <p className="mt-2 text-neutral-400">Crea un evento y luego entra a él para programar sus peleas.</p>
      <div className="tarjeta mt-6 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-carbon-700 text-xs uppercase tracking-wider text-neutral-400">
            <tr><th className="p-3">Evento</th><th className="p-3">Fecha</th><th className="p-3">Peleas</th><th className="p-3">Estado</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-carbon-800">
            {eventos.map((e) => (
              <tr key={e.id} className="hover:bg-carbon-850">
                <td className="p-3"><Link href={`/admin/eventos/${e.id}`} className="font-semibold text-white hover:text-fuego-400">{e.nombre}</Link><p className="text-xs text-neutral-500">{[e.lugar, e.ciudad].filter(Boolean).join(", ")}</p></td>
                <td className="p-3 text-neutral-300">{fechaCorta(e.fecha)} · {hora(e.fecha)}</td>
                <td className="p-3 font-display text-lg text-white">{e.peleas?.[0]?.count ?? 0}</td>
                <td className="p-3"><span className={`chip ${colores[e.estado]}`}>{e.estado}</span></td>
                <td className="p-3 text-right"><Link href={`/admin/eventos/${e.id}`} className="inline-flex items-center gap-1 text-fuego-400 hover:text-fuego-300"><Pencil size={16} /> Gestionar</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!eventos.length && <p className="p-6 text-center text-neutral-500">Aún no hay eventos. Programa el primero.</p>}
      </div>
    </div>
  );
}
