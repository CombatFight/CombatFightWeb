import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento, PeleaCompleta } from "@/lib/tipos";
import { SELECT_PELEA } from "@/lib/consultas";
import { fechaLarga, hora } from "@/lib/utils";
import TituloSeccion from "@/components/TituloSeccion";
import FotoPeleador from "@/components/FotoPeleador";
import Vacio from "@/components/Vacio";

export const metadata = { title: "Eventos" };

type Params = Promise<{ ver?: string }>;

export default async function Eventos({ searchParams }: { searchParams: Params }) {
  const { ver = "proximos" } = await searchParams;
  const pasados = ver === "pasados";
  const supabase = await createClient();
  const limite = new Date(Date.now() - 6 * 3600 * 1000).toISOString();

  let q = supabase.from("eventos").select("*");
  q = pasados
    ? q.or(`estado.eq.finalizado,fecha.lt.${limite}`).order("fecha", { ascending: false })
    : q.neq("estado", "finalizado").gte("fecha", limite).order("fecha");
  const { data } = await q;
  const eventos = (data ?? []) as Evento[];

  // Pelea principal de cada evento
  const principales = new Map<string, PeleaCompleta>();
  if (eventos.length) {
    const { data: pd } = await supabase.from("peleas").select(SELECT_PELEA).in("evento_id", eventos.map((e) => e.id)).order("orden");
    for (const p of (pd ?? []) as PeleaCompleta[]) if (!principales.has(p.evento_id)) principales.set(p.evento_id, p);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <TituloSeccion antetitulo="Calendario" titulo="Eventos" />
      <div className="mb-8 flex gap-2">
        {[{ id: "proximos", t: "Próximos" }, { id: "pasados", t: "Pasados" }].map((t) => (
          <Link key={t.id} href={`/eventos?ver=${t.id}`} className={`btn ${ver === t.id || (!pasados && t.id === "proximos") ? "btn-fuego" : "btn-oscuro"}`}>{t.t}</Link>
        ))}
      </div>

      {eventos.length ? (
        <div className="space-y-5">
          {eventos.map((e) => {
            const p = principales.get(e.id);
            return (
              <Link key={e.id} href={`/eventos/${e.id}`} className="tarjeta corte group grid overflow-hidden transition hover:border-fuego-600 md:grid-cols-[1fr_340px]">
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {e.estado === "cancelado" && <span className="chip bg-red-800 text-white">Cancelado</span>}
                    {e.estado === "finalizado" && <span className="chip bg-carbon-700 text-neutral-300">Finalizado</span>}
                    {e.estado === "programado" && <span className="chip bg-fuego-600 text-white">Programado</span>}
                  </div>
                  <h3 className="titulo mt-3 text-4xl group-hover:text-fuego-400 md:text-5xl">{e.nombre}</h3>
                  {p && <p className="titulo mt-2 text-2xl text-neutral-300">{p.rojo.nombre} <span className="texto-fuego">vs</span> {p.azul.nombre}</p>}
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-400">
                    <span className="flex items-center gap-2"><CalendarDays size={16} className="text-fuego-400" /> {fechaLarga(e.fecha)} · {hora(e.fecha)}</span>
                    {(e.lugar || e.ciudad) && <span className="flex items-center gap-2"><MapPin size={16} className="text-fuego-400" /> {[e.lugar, e.ciudad].filter(Boolean).join(", ")}</span>}
                  </div>
                  <span className="mt-5 inline-block font-display text-lg uppercase tracking-wider text-fuego-400">Ver cartelera →</span>
                </div>
                <div className="relative hidden h-full min-h-[200px] bg-carbon-850 md:block">
                  {e.poster_url ? (
                    <img src={e.poster_url} alt={e.nombre} className="absolute inset-0 h-full w-full object-cover" />
                  ) : p ? (
                    <div className="absolute inset-0 grid grid-cols-2">
                      <FotoPeleador url={p.rojo.foto_url} nombre={p.rojo.nombre} className="h-full w-full" />
                      <FotoPeleador url={p.azul.foto_url} nombre={p.azul.nombre} className="h-full w-full" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center"><img src="/logo.png" alt="" className="h-32 w-32 opacity-80" /></div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Vacio titulo={pasados ? "Aún no hay eventos pasados" : "No hay eventos programados"} texto={pasados ? undefined : "Pronto se anunciará la próxima cartelera."} />
      )}
    </div>
  );
}
