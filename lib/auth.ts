import { createClient } from "./supabase/server";
import type { Perfil } from "./tipos";

export async function obtenerSesion() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, perfil: null as Perfil | null };
  const { data: perfil } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { supabase, user, perfil: perfil as Perfil | null };
}

/** Lanza error si quien llama no es administrador (para server actions) */
export async function exigirAdmin() {
  const sesion = await obtenerSesion();
  if (!sesion.perfil || sesion.perfil.rol !== "admin") {
    throw new Error("No autorizado: solo el administrador puede hacer esto.");
  }
  return sesion;
}
