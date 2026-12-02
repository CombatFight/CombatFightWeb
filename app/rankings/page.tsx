import Link from "next/link";
import { Crown } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Peleador } from "@/lib/tipos";
import { DIVISIONES } from "@/lib/divisiones";
import { record } from "@/lib/utils";
import TituloSeccion from "@/components/TituloSeccion";
import FotoPeleador from "@/components/FotoPeleador";
import Vacio from "@/components/Vacio";

export const metadata = { title: "Rankings" };

export default async function Rankings() {
  const supabase = await createClient();
  const { data } = await supabase.from("peleadores").select("*").or("es_campeon.eq.true,ranking.not.is.null").order("ranking");
  const todos = (data ?? []) as Peleador[];

  const divisiones = DIVISIONES.map((d) => ({
    ...d,
    campeon: todos.find((p) => p.division === d.id && p.es_campeon),
    lista: todos.filter((p) => p.division === d.id && !p.es_campeon && p.ranking).sort((a, b) => a.ranking! - b.ranking!),
  })).filter((d) => d.campeon || d.lista.length);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <TituloSeccion antetitulo="Clasificación oficial" titulo="Rankings" />
      {divisiones.length ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {divisiones.map((d) => (
            <section key={d.id} className="tarjeta corte overflow-hidden">
              <div className="flex items-baseline justify-between border-b border-carbon-700 px-5 py-3">
                <h3 className="titulo text-3xl">{d.nombre}</h3>
                <span className="text-sm text-neutral-500">{d.lb} lb</span>
              </div>
              {d.campeon ? (
                <Link href={`/peleadores/${d.campeon.id}`} className="group flex items-center gap-4 bg-gradient-to-r from-fuego-700/40 to-transparent p-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden border-2 border-amber-400"><FotoPeleador url={d.campeon.foto_url} nombre={d.campeon.nombre} className="h-full w-full" /></div>
                  <div>
                    <span className="chip bg-amber-400 text-carbon-950"><Crown size={13} /> Campeón</span>
                    <p className="titulo mt-1 text-3xl group-hover:text-fuego-300">{d.campeon.nombre}</p>
                    <p className="text-sm text-neutral-400">{record(d.campeon)}</p>
                  </div>
                </Link>
              ) : (
                <p className="p-4 text-sm text-neutral-500">Título vacante</p>
              )}
              <ol className="divide-y divide-carbon-800">
                {d.lista.map((p) => (
                  <li key={p.id}>
                    <Link href={`/peleadores/${p.id}`} className="flex items-center gap-3 px-5 py-2.5 hover:bg-carbon-850">
                      <span className="w-7 font-display text-2xl text-fuego-400">{p.ranking}</span>
                      <span className="flex-1 font-semibold text-white">{p.nombre}</span>
                      <span className="text-sm text-neutral-500">{record(p)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        <Vacio titulo="Rankings por publicar" texto="El administrador aún no ha asignado posiciones." />
      )}
    </div>
  );
}
