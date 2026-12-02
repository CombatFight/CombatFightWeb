import Link from "next/link";
import { Check, Target, Trophy, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento, PeleaCompleta } from "@/lib/tipos";
import { SELECT_PELEA } from "@/lib/consultas";
import { fechaCorta, fechaLarga } from "@/lib/utils";
import TituloSeccion from "@/components/TituloSeccion";
import Vacio from "@/components/Vacio";

export const metadata = { title: "Pronósticos" };

type Fila = { user_id: string; nombre: string; aciertos: number; total: number };

export default async function Pronosticos() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const ahora = new Date().toISOString();

  const [{ data: tabla }, { data: ev }] = await Promise.all([
    supabase.rpc("tabla_pronosticos", { limite: 20 }),
    supabase.from("eventos").select("*, peleas(id)").eq("estado", "programado").gt("fecha", ahora).order("fecha").limit(5),
  ]);
  const lideres = (tabla ?? []) as Fila[];
  const eventos = (ev ?? []) as (Evento & { peleas: { id: string }[] })[];

  // Datos del usuario
  let misPicks: { pelea_id: string; peleador_id: string; pelea: PeleaCompleta }[] = [];
  if (user) {
    const { data } = await supabase.from("pronosticos").select(`pelea_id, peleador_id, pelea:pelea_id(${SELECT_PELEA})`).eq("user_id", user.id);
    misPicks = (data ?? []) as unknown as typeof misPicks;
  }
  const resueltos = misPicks.filter((x) => x.pelea?.resultado === "victoria")
    .sort((a, b) => new Date(b.pelea.evento!.fecha).getTime() - new Date(a.pelea.evento!.fecha).getTime());
  const aciertos = resueltos.filter((x) => x.pelea.ganador_id === x.peleador_id).length;
  const efectividad = resueltos.length ? Math.round((aciertos / resueltos.length) * 100) : 0;
  const pickSet = new Set(misPicks.map((x) => x.pelea_id));
  const posicion = user ? lideres.findIndex((l) => l.user_id === user.id) + 1 : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <TituloSeccion antetitulo="¿Quién crees que gana?" titulo="Pronósticos" />

      {/* Mi resumen */}
      {user ? (
        <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { t: "Aciertos", v: aciertos, i: Check },
            { t: "Pronósticos resueltos", v: resueltos.length, i: Target },
            { t: "Efectividad", v: `${efectividad}%`, i: Trophy },
            { t: "Tu puesto", v: posicion ? `#${posicion}` : "—", i: Trophy },
          ].map(({ t, v, i: Icono }) => (
            <div key={t} className="tarjeta corte p-5">
              <p className="etiqueta flex items-center gap-2"><Icono size={14} className="text-fuego-400" /> {t}</p>
              <p className="mt-2 font-display text-5xl text-white">{v}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="tarjeta corte rayas mb-10 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="titulo text-3xl">Juega a pronosticar</p>
            <p className="text-neutral-400">Crea tu cuenta gratis, escoge al ganador de cada pelea y compite en la tabla.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/registro" className="btn-fuego">Crear cuenta</Link>
            <Link href="/login?next=/pronosticos" className="btn-oscuro">Ingresar</Link>
          </div>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-10">
          {/* Eventos abiertos */}
          <section>
            <h2 className="titulo mb-4 text-3xl">Abiertos para pronosticar</h2>
            {eventos.length ? (
              <div className="space-y-3">
                {eventos.map((e) => {
                  const total = e.peleas?.length ?? 0;
                  const hechos = (e.peleas ?? []).filter((p) => pickSet.has(p.id)).length;
                  return (
                    <Link key={e.id} href={`/eventos/${e.id}`} className="tarjeta flex flex-wrap items-center justify-between gap-4 p-5 transition hover:border-fuego-600">
                      <div>
                        <p className="etiqueta !text-fuego-400">{fechaLarga(e.fecha)}</p>
                        <p className="titulo mt-1 text-3xl">{e.nombre}</p>
                        <p className="text-sm text-neutral-400">{total ? `${total} pelea${total === 1 ? "" : "s"}${user ? ` · llevas ${hechos} de ${total}` : ""}` : "Cartelera por anunciar"}</p>
                      </div>
                      <span className={total ? "btn-fuego" : "btn-oscuro"}>{!total ? "Ver evento" : user && hechos === total ? "Revisar" : "Pronosticar"}</span>
                    </Link>
                  );
                })}
              </div>
            ) : <Vacio titulo="No hay eventos abiertos" texto="Cuando se programe el próximo evento podrás pronosticar aquí." />}
          </section>

          {/* Historial */}
          {user && resueltos.length > 0 && (
            <section>
              <h2 className="titulo mb-4 text-3xl">Mis resultados</h2>
              <div className="tarjeta divide-y divide-carbon-700/70">
                {resueltos.slice(0, 20).map((x) => {
                  const ok = x.pelea.ganador_id === x.peleador_id;
                  const elegido = x.peleador_id === x.pelea.rojo.id ? x.pelea.rojo : x.pelea.azul;
                  return (
                    <div key={x.pelea_id} className="flex items-center gap-4 p-4">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center text-white ${ok ? "bg-green-600" : "bg-red-700"}`}>{ok ? <Check size={18} /> : <X size={18} />}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white">{x.pelea.rojo.nombre} <span className="text-neutral-500">vs</span> {x.pelea.azul.nombre}</p>
                        <p className="text-sm text-neutral-400">Elegiste a {elegido.nombre}</p>
                      </div>
                      <span className="text-right text-sm text-neutral-500">{x.pelea.evento?.nombre}<br />{fechaCorta(x.pelea.evento!.fecha)}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Tabla de líderes */}
        <aside>
          <div className="tarjeta corte sticky top-24 overflow-hidden">
            <div className="barra-fuego flex items-center gap-2 px-5 py-3">
              <Trophy className="text-white" size={22} />
              <h2 className="titulo text-3xl">Tabla de líderes</h2>
            </div>
            {lideres.length ? (
              <ol className="divide-y divide-carbon-800">
                {lideres.map((l, i) => {
                  const yo = user?.id === l.user_id;
                  return (
                    <li key={l.user_id} className={`flex items-center gap-3 px-5 py-3 ${yo ? "bg-fuego-600/15" : ""}`}>
                      <span className={`w-8 font-display text-2xl ${i === 0 ? "text-amber-400" : i < 3 ? "text-fuego-400" : "text-neutral-500"}`}>{i + 1}</span>
                      <span className="flex-1 font-semibold text-white">{l.nombre}{yo && <span className="ml-2 text-xs text-fuego-400">(tú)</span>}</span>
                      <span className="text-right">
                        <span className="font-display text-xl text-white">{l.aciertos}</span>
                        <span className="text-sm text-neutral-500"> / {l.total}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : <p className="p-5 text-sm text-neutral-500">La tabla se llena cuando haya peleas con resultado y pronósticos.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
