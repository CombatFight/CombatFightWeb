import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Evento, PeleaCompleta, Peleador } from "@/lib/tipos";
import { SELECT_PELEA } from "@/lib/consultas";
import FormEvento from "@/components/admin/FormEvento";
import FormPelea from "@/components/admin/FormPelea";
import EditarPelea from "@/components/admin/EditarPelea";
import BotonEliminar from "@/components/BotonEliminar";
import { eliminarEvento } from "../../acciones";

type Params = Promise<{ id: string }>;

export default async function GestionarEvento({ params, searchParams }: { params: Params; searchParams: Promise<{ nuevo?: string }> }) {
  const { id } = await params;
  const { nuevo } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: ev }, { data: pd }, { data: pl }] = await Promise.all([
    supabase.from("eventos").select("*").eq("id", id).maybeSingle(),
    supabase.from("peleas").select(SELECT_PELEA).eq("evento_id", id).order("orden"),
    supabase.from("peleadores").select("*").neq("estado", "retirado").order("nombre"),
  ]);
  if (!ev) notFound();
  const evento = ev as Evento;
  const peleas = (pd ?? []) as PeleaCompleta[];
  const peleadores = (pl ?? []) as Peleador[];

  return (
    <div className="space-y-10">
      <div>
        <Link href="/admin/eventos" className="mb-3 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-fuego-400"><ArrowLeft size={16} /> Eventos</Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="titulo text-5xl">{evento.nombre}</h1>
          <div className="flex gap-2">
            <Link href={`/eventos/${evento.id}`} target="_blank" className="btn-oscuro !text-base"><ExternalLink size={16} /> Ver como usuario</Link>
            <BotonEliminar accion={eliminarEvento.bind(null, evento.id)} mensaje="¿Eliminar este evento y todas sus peleas?" />
          </div>
        </div>
        {nuevo && <p className="mt-4 border border-green-800 bg-green-950/40 px-4 py-2 text-green-300">Evento creado. Ahora programa sus peleas abajo.</p>}
      </div>

      <section>
        <h2 className="titulo mb-4 text-3xl">Cartelera ({peleas.length})</h2>
        <div className="space-y-3">
          {peleas.map((p) => <EditarPelea key={p.id} pelea={p} />)}
          {!peleas.length && <p className="tarjeta p-5 text-neutral-500">Aún no hay peleas en este evento.</p>}
        </div>
        <div className="mt-5">
          {peleadores.length >= 2
            ? <FormPelea eventoId={evento.id} peleadores={peleadores} siguienteOrden={peleas.length + 1} />
            : <p className="tarjeta p-5 text-amber-400">Necesitas al menos 2 peleadores para programar una pelea. <Link href="/admin/peleadores/nuevo" className="underline">Sube peleadores</Link>.</p>}
        </div>
      </section>

      <section>
        <h2 className="titulo mb-4 text-3xl">Datos del evento</h2>
        <FormEvento e={evento} />
      </section>
    </div>
  );
}
