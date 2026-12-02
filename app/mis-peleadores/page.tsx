import Link from "next/link";
import { redirect } from "next/navigation";
import { Crown } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { PeleaCompleta, Peleador } from "@/lib/tipos";
import { SELECT_PELEA } from "@/lib/consultas";
import { fechaCorta } from "@/lib/utils";
import TituloSeccion from "@/components/TituloSeccion";
import TarjetaPeleador from "@/components/TarjetaPeleador";
import Vacio from "@/components/Vacio";

export const metadata = { title: "Mis peleadores" };

export default async function MisPeleadores() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/mis-peleadores");

  const { data } = await supabase.from("seguidos").select("peleador:peleador_id(*)").eq("user_id", user.id).order("created_at", { ascending: false });
  const peleadores = ((data ?? []) as unknown as { peleador: Peleador | null }[]).map((x) => x.peleador).filter(Boolean) as Peleador[];
  const ids = peleadores.map((p) => p.id);

  let proximas: PeleaCompleta[] = [];
  if (ids.length) {
    const lista = ids.join(",");
    const { data: pd } = await supabase.from("peleas").select(SELECT_PELEA).is("resultado", null)
      .or(`peleador_rojo_id.in.(${lista}),peleador_azul_id.in.(${lista})`);
    proximas = ((pd ?? []) as PeleaCompleta[])
      .filter((p) => p.evento?.estado === "programado" && new Date(p.evento.fecha).getTime() > Date.now() - 6 * 3600 * 1000)
      .sort((a, b) => new Date(a.evento!.fecha).getTime() - new Date(b.evento!.fecha).getTime());
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <TituloSeccion antetitulo="Tus favoritos" titulo="Mis peleadores" />

      {peleadores.length === 0 ? (
        <div className="space-y-6">
          <Vacio titulo="Aún no sigues a nadie" texto="Entra al perfil de un peleador y dale “Seguir” para tenerlo aquí." />
          <div className="text-center"><Link href="/peleadores" className="btn-fuego">Ver peleadores</Link></div>
        </div>
      ) : (
        <>
          {proximas.length > 0 && (
            <section className="mb-12">
              <h2 className="titulo mb-4 text-3xl">Sus próximas peleas</h2>
              <div className="space-y-3">
                {proximas.map((p) => (
                  <Link key={p.id} href={`/eventos/${p.evento_id}`} className="tarjeta flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-fuego-600">
                    <div>
                      <p className="etiqueta !text-fuego-400">{p.evento?.nombre} · {fechaCorta(p.evento!.fecha)}</p>
                      <p className="titulo mt-1 text-2xl">
                        <span className={ids.includes(p.rojo.id) ? "text-white" : "text-neutral-400"}>{p.rojo.nombre}</span>
                        <span className="texto-fuego mx-2">vs</span>
                        <span className={ids.includes(p.azul.id) ? "text-white" : "text-neutral-400"}>{p.azul.nombre}</span>
                      </p>
                    </div>
                    <span className="flex items-center gap-2 font-display text-lg uppercase tracking-wider text-fuego-400">
                      {p.es_titular && <Crown size={18} className="text-amber-400" />} Pronosticar →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <h2 className="titulo mb-4 text-3xl">Siguiendo ({peleadores.length})</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {peleadores.map((p) => <TarjetaPeleador key={p.id} p={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
