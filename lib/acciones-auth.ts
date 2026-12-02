"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type EstadoForm = { error?: string; ok?: string } | undefined;

export async function iniciarSesion(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };
  revalidatePath("/", "layout");
  redirect(next.startsWith("/") ? next : "/");
}

export async function registrarse(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (password.length < 6) return { error: "La contraseña debe tener al menos 6 caracteres." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { nombre } } });
  if (error) return { error: error.message.includes("registered") ? "Ese correo ya está registrado." : "No se pudo crear la cuenta. Intenta de nuevo." };
  if (!data.session) return { ok: "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión." };
  revalidatePath("/", "layout");
  redirect("/");
}

export async function cerrarSesion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
