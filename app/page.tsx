import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento, PeleaCompleta, Peleador } from "@/lib/tipos";
import { DIVISIONES } from "@/lib/divisiones";
import { SELECT_PELEA, ultimasPeleas } from "@/lib/consultas";
import { fechaLarga, hora } from "@/lib/utils";
import TituloSeccion from "@/components/TituloSeccion";
import TarjetaCampeon from "@/components/TarjetaCampeon";
import FotoPeleador from "@/components/FotoPeleador";
import CuentaRegresiva from "@/components/CuentaRegresiva";
import Vacio from "@/components/Vacio";

export default async function Inicio() {
  const supabase = await createClient();

  const [{ data: eventosData }, { data: campeonesData }] = await Promise.all([
    supabase.from("eventos").select("*").eq("estado", "programado").gte("fecha", new Date(Date.now() - 6 * 3600 * 1000).toISOString()).order("fecha").limit(4),
    supabase.from("peleadores").select("*").eq("es_campeon", true),
  ]);

  const eventos = (eventosData ?? []) as Evento[];
  const proximo = eventos[0];
  const orden = DIVISIONES.map((d) => d.id);
  const campeones = ((campeonesData ?? []) as Peleador[]).sort((a, b) => orden.indexOf(a.division) - orden.indexOf(b.division));
  const ultimas = await ultimasPeleas(supabase, campeones.map((c) => c.id));
  const { data: { user } } = await supabase.auth.getUser();
  const { data: misSeguidos } = user ? await supabase.from("seguidos").select("peleador_id").eq("user_id", user.id) : { data: null };
  const seguidos = new Set((misSeguidos ?? []).map((x: { peleador_id: string }) => x.peleador_id));

  let estelar: PeleaCompleta | null = null;
  if (proximo) {
    const { data } = await supabase.from("peleas").select(SELECT_PELEA).eq("evento_id", proximo.id).order("orden").limit(1);
    estelar = (data?.[0] as PeleaCompleta) ?? null;
  }

  return (
    <>
      {/* ---------- PORTADA ---------- */}
      <section className="relative overflow-hidden border-b border-carbon-700/60">
        <div className="rayas absolute inset-0" />
        <div className="absolute -right-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-fuego-600/20 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
          {proximo ? (
            <div>
              <p className="etiqueta mb-3 !text-fuego-400">Próximo evento</p>
              <h1 className="titulo text-6xl md:text-8xl">{proximo.nombre}</h1>
              {estelar && (
                <p className="titulo mt-3 text-4xl md:text-5xl">
                  <span className="text-white">{estelar.rojo.nombre.split(" ").slice(-1)}</span>
                  <span className="texto-fuego mx-3">vs</span>
                  <span className="text-white">{estelar.azul.nombre.split(" ").slice(-1)}</span>
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
                <span className="flex items-center gap-2"><CalendarDays size={18} className="text-fuego-400" /> {fechaLarga(proximo.fecha)} · {hora(proximo.fecha)}</span>
                {(proximo.lugar || proximo.ciudad) && <span className="flex items-center gap-2"><MapPin size={18} className="text-fuego-400" /> {[proximo.lugar, proximo.ciudad].filter(Boolean).join(", ")}</span>}
              </div>
              <div className="mt-6"><CuentaRegresiva fecha={proximo.fecha} /></div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/eventos/${proximo.id}`} className="btn-fuego">Ver cartelera completa</Link>
                <Link href="/eventos" className="btn-oscuro">Todos los eventos</Link>
              </div>
            </div>
          ) : (
            <div>
              <p className="etiqueta mb-3 !text-fuego-400">Bienvenido a</p>
              <h1 className="titulo text-7xl md:text-9xl">Combat <span className="texto-fuego">Fight</span></h1>
              <p className="mt-4 max-w-lg text-lg text-neutral-300">Conoce a los peleadores, sus récords y las próximas peleas. Muy pronto anunciaremos el siguiente evento.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/peleadores" className="btn-fuego">Ver peleadores</Link>
                <Link href="/rankings" className="btn-oscuro">Rankings</Link>
              </div>
            </div>
          )}

          <div className="relative flex justify-center">
            {estelar ? (
              <div className="flex items-end">
                <div className="relative h-72 w-48 overflow-hidden border-b-4 border-red-600 md:h-96 md:w-64">
                  <FotoPeleador url={estelar.rojo.foto_url} nombre={estelar.rojo.nombre} className="h-full w-full" />
                </div>
                <img src="/logo.png" alt="" className="relative z-10 -mx-10 mb-16 h-28 w-28 drop-shadow-[0_0_30px_rgba(255,90,31,0.6)] md:h-32 md:w-32" />
                <div className="relative h-72 w-48 overflow-hidden border-b-4 border-blue-600 md:h-96 md:w-64">
                  <FotoPeleador url={estelar.azul.foto_url} nombre={estelar.azul.nombre} className="h-full w-full" />
                </div>
              </div>
            ) : (
              <img src="/logo.png" alt="Combat Fight" className="w-72 drop-shadow-[0_0_60px_rgba(255,90,31,0.45)] md:w-96" />
            )}
          </div>
        </div>
      </section>

      {/* ---------- CAMPEONES ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <TituloSeccion antetitulo="Los que tienen el cinturón" titulo="Campeones">
          <Link href="/rankings" className="btn-oscuro">Clasificación por división</Link>
        </TituloSeccion>
        {campeones.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {campeones.map((c) => <TarjetaCampeon key={c.id} p={c} ultima={ultimas.get(c.id)} siguiendo={user ? seguidos.has(c.id) : null} />)}
          </div>
        ) : (
          <Vacio titulo="Aún no hay campeones" texto="Cuando el administrador marque a un peleador como campeón aparecerá aquí." />
        )}
      </section>

      {/* ---------- PRÓXIMOS EVENTOS ---------- */}
      {eventos.length > 1 && (
        <section className="mx-auto max-w-7xl px-4 pb-8">
          <TituloSeccion antetitulo="No te los pierdas" titulo="Próximos eventos" />
          <div className="grid gap-4 md:grid-cols-3">
            {eventos.slice(1).map((e) => (
              <Link key={e.id} href={`/eventos/${e.id}`} className="tarjeta corte group p-5 transition hover:border-fuego-600">
                <p className="etiqueta !text-fuego-400">{fechaLarga(e.fecha)}</p>
                <p className="titulo mt-2 text-3xl group-hover:text-fuego-400">{e.nombre}</p>
                <p className="mt-1 text-sm text-neutral-400">{[e.lugar, e.ciudad].filter(Boolean).join(", ")}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
