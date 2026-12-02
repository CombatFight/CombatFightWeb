import type { SupabaseClient } from "@supabase/supabase-js";
import type { PeleaCompleta } from "./tipos";

export const SELECT_PELEA = "*, rojo:peleador_rojo_id(*), azul:peleador_azul_id(*), evento:evento_id(*)";

/** Última pelea con resultado de cada peleador (para las tarjetas) */
export async function ultimasPeleas(supabase: SupabaseClient, ids: string[]) {
  const mapa = new Map<string, PeleaCompleta>();
  if (ids.length === 0) return mapa;
  const lista = ids.join(",");
  const { data } = await supabase
    .from("peleas")
    .select(SELECT_PELEA)
    .not("resultado", "is", null)
    .or(`peleador_rojo_id.in.(${lista}),peleador_azul_id.in.(${lista})`);
  const peleas = ((data ?? []) as PeleaCompleta[]).sort(
    (a, b) => new Date(b.evento!.fecha).getTime() - new Date(a.evento!.fecha).getTime()
  );
  for (const p of peleas) {
    for (const id of [p.peleador_rojo_id, p.peleador_azul_id]) {
      if (ids.includes(id) && !mapa.has(id)) mapa.set(id, p);
    }
  }
  return mapa;
}

export function textoUltimaPelea(p: PeleaCompleta | undefined, peleadorId: string) {
  if (!p) return null;
  const rival = p.peleador_rojo_id === peleadorId ? p.azul : p.rojo;
  let res = "Empate";
  if (p.resultado === "sin_resultado") res = "Sin resultado";
  else if (p.resultado === "victoria") res = p.ganador_id === peleadorId ? "Victoria" : "Derrota";
  return { res, rival: rival.nombre, metodo: p.metodo, evento: p.evento?.nombre ?? "" };
}
