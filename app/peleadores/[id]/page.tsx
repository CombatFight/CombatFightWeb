import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Crown, MapPin, Dumbbell } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { PeleaCompleta, Peleador } from "@/lib/tipos";
import { divisionPorId } from "@/lib/divisiones";
import { SELECT_PELEA } from "@/lib/consultas";
import { cmAPies, edad, fechaCorta, record } from "@/lib/utils";
import FotoPeleador from "@/components/FotoPeleador";
import Redes from "@/components/Redes";
import BotonSeguir from "@/components/BotonSeguir";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("peleadores").select("nombre").eq("id", id).maybeSingle();
  return { title: data?.nombre ?? "Peleador" };
}

function Dato({ titulo, valor, sub }: { titulo: string; valor: string | number | null; sub?: string | null }) {
  return (
    <div className="tarjeta p-4">
      <p className="etiqueta">{titulo}</p>
      <p className="mt-1 font-display text-3xl text-white">{valor ?? "—"}</p>
      {sub && <p className="text-xs text-neutral-500">{sub}</p>}
    </div>
  );
}

export default async function PerfilPeleador({ params }: { params: Params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("peleadores").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as Peleador;
  const div = divisionPorId(p.division);

  const { data: { user } } = await supabase.auth.getUser();
  const [{ count: seguidores }, { data: miSeguido }] = await Promise.all([
    supabase.from("seguidos").select("peleador_id", { count: "exact", head: true }).eq("peleador_id", id),
    user ? supabase.from("seguidos").select("peleador_id").eq("peleador_id", id).eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const siguiendo = user ? !!miSeguido : null;

  const { data: peleasData } = await supabase.from("peleas").select(SELECT_PELEA).or(`peleador_rojo_id.eq.${id},peleador_azul_id.eq.${id}`);
  const peleas = ((peleasData ?? []) as PeleaCompleta[]).sort((a, b) => new Date(b.evento!.fecha).getTime() - new Date(a.evento!.fecha).getTime());
  const proximas = peleas.filter((x) => !x.resultado && x.evento?.estado === "programado");
  const historial = peleas.filter((x) => x.resultado);

  const totalV = p.victorias || 0;
  const metodos = [
    { n: "KO / TKO", v: p.victorias_ko },
    { n: "Sumisión", v: p.victorias_sumision },
    { n: "Decisión", v: p.victorias_decision },
  ];
  const años = edad(p.fecha_nacimiento);

  return (
    <div>
      {/* ---------- CABECERA ---------- */}
      <section className="relative overflow-hidden border-b border-carbon-700/60">
        <div className="rayas absolute inset-0" />
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-fuego-600/15 blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pt-8 md:grid-cols-[1fr_380px]">
          <div className="pb-10">
            <Link href="/peleadores" className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-fuego-400"><ArrowLeft size={16} /> Todos los peleadores</Link>
            <div className="flex flex-wrap gap-2">
              {p.es_campeon && <span className="chip bg-amber-400 text-carbon-950"><Crown size={14} /> Campeón {div?.nombre}</span>}
              {!p.es_campeon && p.ranking && <span className="chip bg-fuego-600 text-white">#{p.ranking} {div?.nombre}</span>}
              <span className="chip bg-carbon-700 text-neutral-200">{div?.nombre ?? p.division}</span>
              {p.estado !== "activo" && <span className="chip bg-carbon-800 text-neutral-400">{p.estado}</span>}
            </div>
            {p.apodo && <p className="mt-5 text-xl font-semibold text-fuego-400">&ldquo;{p.apodo}&rdquo;</p>}
            <h1 className="titulo mt-1 text-6xl md:text-8xl">{p.nombre}</h1>
            <p className="titulo mt-3 text-4xl text-neutral-300">{record(p)} <span className="font-body text-base tracking-normal text-neutral-500">(G-P-E)</span></p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
              {(p.ciudad || p.pais) && <span className="flex items-center gap-2"><MapPin size={17} className="text-fuego-400" /> {[p.ciudad, p.pais].filter(Boolean).join(", ")}</span>}
              {p.gimnasio && <span className="flex items-center gap-2"><Dumbbell size={17} className="text-fuego-400" /> {p.gimnasio}</span>}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <BotonSeguir peleadorId={p.id} siguiendo={siguiendo} seguidores={seguidores ?? 0} grande />
              <Redes instagram={p.instagram} twitter={p.twitter} facebook={p.facebook} tam={22} />
            </div>
          </div>
          <div className="relative h-[420px] self-end md:h-[480px]">
            <FotoPeleador url={p.foto_url} nombre={p.nombre} className="h-full w-full" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-carbon-950 to-transparent" />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-12">
          {/* Estadísticas */}
          <section>
            <h2 className="titulo mb-5 text-4xl">Récord y métodos de victoria</h2>
            <div className="grid grid-cols-3 gap-3">
              <Dato titulo="Victorias" valor={p.victorias} />
              <Dato titulo="Derrotas" valor={p.derrotas} />
              <Dato titulo="Empates" valor={p.empates} />
            </div>
            <div className="tarjeta mt-4 space-y-4 p-5">
              {metodos.map((m) => {
                const pct = totalV ? Math.round((m.v / totalV) * 100) : 0;
                return (
                  <div key={m.n}>
                    <div className="mb-1 flex justify-between text-sm"><span className="font-semibold uppercase tracking-wider text-neutral-300">{m.n}</span><span className="text-white">{m.v} <span className="text-neutral-500">({pct}%)</span></span></div>
                    <div className="h-3 bg-carbon-800"><div className="barra-fuego h-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Próximas peleas */}
          {proximas.length > 0 && (
            <section>
              <h2 className="titulo mb-5 text-4xl">Próxima pelea</h2>
              <div className="space-y-3">
                {proximas.map((x) => {
                  const rival = x.peleador_rojo_id === p.id ? x.azul : x.rojo;
                  return (
                    <Link key={x.id} href={`/eventos/${x.evento_id}`} className="tarjeta flex items-center justify-between gap-4 border-fuego-600/60 p-4 hover:bg-carbon-850">
                      <div>
                        <p className="etiqueta !text-fuego-400">{x.evento?.nombre} · {fechaCorta(x.evento!.fecha)}</p>
                        <p className="titulo mt-1 text-3xl">vs {rival.nombre}</p>
                      </div>
                      {x.es_titular && <Crown className="text-amber-400" />}
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Historial */}
          <section>
            <h2 className="titulo mb-5 text-4xl">Historial de peleas</h2>
            {historial.length ? (
              <div className="tarjeta divide-y divide-carbon-700/70">
                {historial.map((x) => {
                  const rival = x.peleador_rojo_id === p.id ? x.azul : x.rojo;
                  const res = x.resultado === "victoria" ? (x.ganador_id === p.id ? "G" : "P") : x.resultado === "empate" ? "E" : "SR";
                  const color = res === "G" ? "bg-green-600" : res === "P" ? "bg-red-700" : "bg-carbon-600";
                  return (
                    <div key={x.id} className="flex items-center gap-4 p-4">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center font-display text-xl text-white ${color}`}>{res}</span>
                      <div className="min-w-0 flex-1">
                        <Link href={`/peleadores/${rival.id}`} className="titulo text-2xl hover:text-fuego-400">vs {rival.nombre}</Link>
                        <p className="text-sm text-neutral-400">{x.metodo ?? "—"}{x.round_final ? ` · R${x.round_final}` : ""}{x.tiempo_final ? ` · ${x.tiempo_final}` : ""}</p>
                      </div>
                      <Link href={`/eventos/${x.evento_id}`} className="text-right text-sm text-neutral-400 hover:text-fuego-400">
                        <p>{x.evento?.nombre}</p><p className="text-neutral-500">{fechaCorta(x.evento!.fecha)}</p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : <p className="tarjeta p-5 text-neutral-500">Aún no hay peleas registradas en Combat Fight.</p>}
          </section>

          {p.biografia && (
            <section>
              <h2 className="titulo mb-5 text-4xl">Biografía</h2>
              <p className="whitespace-pre-line leading-relaxed text-neutral-300">{p.biografia}</p>
            </section>
          )}
        </div>

        {/* Ficha física */}
        <aside>
          <div className="tarjeta corte sticky top-24 p-5">
            <h3 className="titulo mb-4 text-3xl">Ficha</h3>
            <dl className="divide-y divide-carbon-700/70">
              {[
                ["División", div ? `${div.nombre} (${div.lb} lb)` : p.division],
                ["Edad", años ? `${años} años` : null],
                ["Altura", p.altura_cm ? `${p.altura_cm} cm (${cmAPies(p.altura_cm)})` : null],
                ["Peso", p.peso_kg ? `${p.peso_kg} kg (${Math.round(p.peso_kg * 2.20462)} lb)` : null],
                ["Alcance", p.alcance_cm ? `${p.alcance_cm} cm` : null],
                ["Postura", p.postura],
                ["Gimnasio", p.gimnasio],
                ["Lugar de origen", [p.ciudad, p.pais].filter(Boolean).join(", ") || null],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="font-semibold uppercase tracking-wider text-neutral-400">{k}</dt>
                  <dd className="text-right text-white">{v ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
