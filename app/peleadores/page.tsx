import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Peleador } from "@/lib/tipos";
import { DIVISIONES } from "@/lib/divisiones";
import TituloSeccion from "@/components/TituloSeccion";
import TarjetaPeleador from "@/components/TarjetaPeleador";
import Vacio from "@/components/Vacio";

export const metadata = { title: "Peleadores" };

type Params = Promise<{ q?: string; division?: string; filtro?: string }>;

export default async function Peleadores({ searchParams }: { searchParams: Params }) {
  const { q = "", division = "", filtro = "" } = await searchParams;
  const supabase = await createClient();

  let consulta = supabase.from("peleadores").select("*");
  if (q.trim()) {
    const t = q.trim().replace(/[%,()]/g, "");
    consulta = consulta.or(`nombre.ilike.%${t}%,apodo.ilike.%${t}%`);
  }
  if (division) consulta = consulta.eq("division", division);
  if (filtro === "campeones") consulta = consulta.eq("es_campeon", true);
  if (filtro === "activos") consulta = consulta.eq("estado", "activo");
  if (filtro === "rankeados") consulta = consulta.not("ranking", "is", null);

  const { data } = await consulta.order("es_campeon", { ascending: false }).order("ranking", { ascending: true, nullsFirst: false }).order("nombre");
  const peleadores = (data ?? []) as Peleador[];

  const filtros = [
    { id: "", texto: "Todos" },
    { id: "campeones", texto: "Campeones" },
    { id: "rankeados", texto: "Rankeados" },
    { id: "activos", texto: "Activos" },
  ];

  const url = (cambios: Record<string, string>) => {
    const p = new URLSearchParams({ q, division, filtro, ...cambios });
    [...p.keys()].forEach((k) => { if (!p.get(k)) p.delete(k); });
    const s = p.toString();
    return `/peleadores${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <TituloSeccion antetitulo="Conoce a la plantilla" titulo="Peleadores" />

      <form className="tarjeta mb-6 grid gap-3 p-4 md:grid-cols-[1fr_260px_auto]">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input name="q" defaultValue={q} placeholder="Buscar por nombre o apodo..." className="campo pl-10" />
        </div>
        <select name="division" defaultValue={division} className="campo">
          <option value="">Todas las divisiones</option>
          {DIVISIONES.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
        </select>
        {filtro && <input type="hidden" name="filtro" value={filtro} />}
        <button className="btn-fuego">Buscar</button>
      </form>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        {filtros.map((f) => (
          <Link key={f.id} href={url({ filtro: f.id })}
            className={`chip border px-4 py-2 text-sm ${filtro === f.id ? "border-fuego-500 bg-fuego-600 text-white" : "border-carbon-600 text-neutral-300 hover:border-fuego-500"}`}>
            {f.texto}
          </Link>
        ))}
        <span className="ml-auto text-sm text-neutral-500">{peleadores.length} peleador{peleadores.length === 1 ? "" : "es"}</span>
      </div>

      {peleadores.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {peleadores.map((p) => <TarjetaPeleador key={p.id} p={p} />)}
        </div>
      ) : (
        <Vacio titulo="No se encontraron peleadores" texto="Prueba con otro nombre o quita los filtros." />
      )}
    </div>
  );
}
