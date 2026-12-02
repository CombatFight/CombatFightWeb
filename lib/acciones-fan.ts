"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type Resultado = { error?: string } | void;

async function usuario() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

/* ---------- Seguir / dejar de seguir ---------- */
export async function alternarSeguir(peleadorId: string, seguir: boolean): Promise<Resultado> {
  const { supabase, user } = await usuario();
  if (!user) return { error: "Inicia sesión para seguir peleadores." };
  const { error } = seguir
    ? await supabase.from("seguidos").upsert({ user_id: user.id, peleador_id: peleadorId }, { ignoreDuplicates: true })
    : await supabase.from("seguidos").delete().eq("user_id", user.id).eq("peleador_id", peleadorId);
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  revalidatePath("/", "layout");
}

/* ---------- Pronóstico de una pelea ---------- */
export async function guardarPronostico(peleaId: string, peleadorId: string | null): Promise<Resultado> {
  const { supabase, user } = await usuario();
  if (!user) return { error: "Inicia sesión para pronosticar." };
  const { error } = peleadorId
    ? await supabase.from("pronosticos").upsert({ user_id: user.id, pelea_id: peleaId, peleador_id: peleadorId, created_at: new Date().toISOString() })
    : await supabase.from("pronosticos").delete().eq("user_id", user.id).eq("pelea_id", peleaId);
  if (error) return { error: "Los pronósticos de esta pelea ya están cerrados." };
  revalidatePath("/", "layout");
}

/* ---------- Voto pelea de la noche ---------- */
export async function votarPeleaNoche(eventoId: string, peleaId: string): Promise<Resultado> {
  const { supabase, user } = await usuario();
  if (!user) return { error: "Inicia sesión para votar." };
  const { error } = await supabase.from("votos_noche").upsert({ user_id: user.id, evento_id: eventoId, pelea_id: peleaId, created_at: new Date().toISOString() });
  if (error) return { error: "La votación de este evento no está abierta." };
  revalidatePath("/", "layout");
}
