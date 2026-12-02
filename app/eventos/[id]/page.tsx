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
        {peleas.length === 0 && <Vacio titulo="Cartelera por anunciar" texto="Las peleas de este evento se publicarán pronto." />}
        {estelar.length > 0 && (
          <section>
            <h2 className="titulo mb-5 text-4xl">Cartelera <span className="texto-fuego">estelar</span></h2>
            <div className="space-y-4">{estelar.map((p, i) => <FilaPelea key={p.id} pelea={p} destacada={i === 0} />)}</div>
          </section>
        )}
        {preliminar.length > 0 && (
          <section>
            <h2 className="titulo mb-5 text-4xl">Preliminares</h2>
            <div className="space-y-4">{preliminar.map((p) => <FilaPelea key={p.id} pelea={p} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
