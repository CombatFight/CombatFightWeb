import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento, PeleaCompleta } from "@/lib/tipos";
import { SELECT_PELEA } from "@/lib/consultas";
import { fechaLarga, hora } from "@/lib/utils";
import FilaPelea from "@/components/FilaPelea";
import CuentaRegresiva from "@/components/CuentaRegresiva";
import Vacio from "@/components/Vacio";
import PronosticoPelea from "@/components/PronosticoPelea";
import VotoPeleaNoche from "@/components/VotoPeleaNoche";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("eventos").select("nombre").eq("id", id).maybeSingle();
  return { title: data?.nombre ?? "Evento" };
}

export default async function DetalleEvento({ params }: { params: Params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("eventos").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const e = data as Evento;
  const { data: pd } = await supabase.from("peleas").select(SELECT_PELEA).eq("evento_id", id).order("orden");
  const peleas = (pd ?? []) as PeleaCompleta[];
  const estelar = peleas.filter((p) => p.cartelera === "estelar");
  const preliminar = peleas.filter((p) => p.cartelera === "preliminar");
  const futuro = e.estado === "programado" && new Date(e.fecha).getTime() > Date.now();
  const votacionAbierta = e.estado !== "cancelado" && (e.estado === "finalizado" || new Date(e.fecha).getTime() <= Date.now());

  // Usuario, pronósticos y votos
  const { data: { user } } = await supabase.auth.getUser();
  const ids = peleas.map((p) => p.id);
  const [{ data: picks }, { data: votos }] = await Promise.all([
    ids.length ? supabase.from("pronosticos").select("user_id, pelea_id, peleador_id").in("pelea_id", ids) : Promise.resolve({ data: [] as { user_id: string; pelea_id: string; peleador_id: string }[] }),
    supabase.from("votos_noche").select("user_id, pelea_id").eq("evento_id", id),
  ]);
  const listaPicks = (picks ?? []) as { user_id: string; pelea_id: string; peleador_id: string }[];
  const listaVotos = (votos ?? []) as { user_id: string; pelea_id: string }[];
  const conteo = (peleaId: string, peleadorId: string) => listaPicks.filter((x) => x.pelea_id === peleaId && x.peleador_id === peleadorId).length;
  const miPick = (peleaId: string) => listaPicks.find((x) => x.pelea_id === peleaId && x.user_id === user?.id)?.peleador_id ?? null;
  const miVoto = listaVotos.find((v) => v.user_id === user?.id)?.pelea_id ?? null;

  const pronostico = (p: PeleaCompleta) => (
    <PronosticoPelea
      peleaId={p.id} eventoId={e.id}
      rojo={{ id: p.rojo.id, nombre: p.rojo.nombre }} azul={{ id: p.azul.id, nombre: p.azul.nombre }}
      miPick={miPick(p.id)} votosRojo={conteo(p.id, p.rojo.id)} votosAzul={conteo(p.id, p.azul.id)}
      abierto={futuro && !p.resultado} conSesion={!!user}
      ganadorId={p.ganador_id} resultado={p.resultado}
    />
  );

  return (
    <div>
      <section className="relative overflow-hidden border-b border-carbon-700/60">
        {e.poster_url && <img src={e.poster_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
        <div className="rayas absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/60 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-12">
          <Link href="/eventos" className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-fuego-400"><ArrowLeft size={16} /> Todos los eventos</Link>
          {e.estado === "cancelado" && <span className="chip mb-3 bg-red-800 text-white">Evento cancelado</span>}
          <h1 className="titulo text-6xl md:text-8xl">{e.nombre}</h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
            <span className="flex items-center gap-2"><CalendarDays size={18} className="text-fuego-400" /> {fechaLarga(e.fecha)} · {hora(e.fecha)}</span>
            {(e.lugar || e.ciudad) && <span className="flex items-center gap-2"><MapPin size={18} className="text-fuego-400" /> {[e.lugar, e.ciudad].filter(Boolean).join(", ")}</span>}
          </div>
          {futuro && <div className="mt-6"><CuentaRegresiva fecha={e.fecha} /></div>}
          {e.descripcion && <p className="mt-6 max-w-3xl whitespace-pre-line text-neutral-300">{e.descripcion}</p>}
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-12">
        {votacionAbierta && peleas.length > 1 && (
          <VotoPeleaNoche
            eventoId={e.id}
            conSesion={!!user}
            miVoto={miVoto}
            opciones={peleas.map((p) => ({ id: p.id, titulo: `${p.rojo.nombre} vs ${p.azul.nombre}`, votos: listaVotos.filter((v) => v.pelea_id === p.id).length }))}
          />
        )}
        {peleas.length === 0 && <Vacio titulo="Cartelera por anunciar" texto="Las peleas de este evento se publicarán pronto." />}
        {estelar.length > 0 && (
          <section>
            <h2 className="titulo mb-5 text-4xl">Cartelera <span className="texto-fuego">estelar</span></h2>
            <div className="space-y-4">{estelar.map((p, i) => <FilaPelea key={p.id} pelea={p} destacada={i === 0}>{pronostico(p)}</FilaPelea>)}</div>
          </section>
        )}
        {preliminar.length > 0 && (
          <section>
            <h2 className="titulo mb-5 text-4xl">Preliminares</h2>
            <div className="space-y-4">{preliminar.map((p) => <FilaPelea key={p.id} pelea={p}>{pronostico(p)}</FilaPelea>)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
