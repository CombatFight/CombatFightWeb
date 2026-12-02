"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { exigirAdmin } from "@/lib/auth";
import { deInputFecha } from "@/lib/utils";

export type EstadoAdmin = { error?: string; ok?: string } | undefined;

const txt = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
const num = (f: FormData, k: string) => {
  const v = txt(f, k);
  if (v === null) return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const ent = (f: FormData, k: string) => Math.max(0, Math.trunc(num(f, k) ?? 0));

async function subirImagen(supabase: SupabaseClient, archivo: FormDataEntryValue | null, carpeta: string) {
  if (!(archivo instanceof File) || archivo.size === 0) return null;
  if (!archivo.type.startsWith("image/")) throw new Error("El archivo debe ser una imagen.");
  if (archivo.size > 5 * 1024 * 1024) throw new Error("La imagen pesa más de 5 MB.");
  const ext = (archivo.name.split(".").pop() || "jpg").toLowerCase();
  const ruta = `${carpeta}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("imagenes").upload(ruta, archivo, { contentType: archivo.type });
  if (error) throw new Error("No se pudo subir la imagen: " + error.message);
  return supabase.storage.from("imagenes").getPublicUrl(ruta).data.publicUrl;
}

function refrescarTodo() {
  revalidatePath("/", "layout");
}

/* ======================= PELEADORES ======================= */
export async function guardarPeleador(_: EstadoAdmin, f: FormData): Promise<EstadoAdmin> {
  let destino = "";
  try {
    const { supabase } = await exigirAdmin();
    const id = txt(f, "id");
    const division = txt(f, "division");
    const nombre = txt(f, "nombre");
    if (!nombre || !division) return { error: "El nombre y la división son obligatorios." };

    const es_campeon = f.get("es_campeon") === "on";
    let ranking = es_campeon ? null : num(f, "ranking");
    if (ranking !== null && (ranking < 1 || ranking > 15)) return { error: "El ranking debe estar entre 1 y 15." };
    if (ranking !== null) ranking = Math.trunc(ranking);

    const datos: Record<string, unknown> = {
      nombre, division,
      apodo: txt(f, "apodo"),
      pais: txt(f, "pais"),
      ciudad: txt(f, "ciudad"),
      fecha_nacimiento: txt(f, "fecha_nacimiento"),
      altura_cm: num(f, "altura_cm"),
      peso_kg: num(f, "peso_kg"),
      alcance_cm: num(f, "alcance_cm"),
      postura: txt(f, "postura"),
      gimnasio: txt(f, "gimnasio"),
      victorias: ent(f, "victorias"),
      derrotas: ent(f, "derrotas"),
      empates: ent(f, "empates"),
      victorias_ko: ent(f, "victorias_ko"),
      victorias_sumision: ent(f, "victorias_sumision"),
      victorias_decision: ent(f, "victorias_decision"),
      es_campeon, ranking,
      estado: txt(f, "estado") ?? "activo",
      instagram: txt(f, "instagram"),
      twitter: txt(f, "twitter"),
      facebook: txt(f, "facebook"),
      biografia: txt(f, "biografia"),
      updated_at: new Date().toISOString(),
    };
    const sumaMetodos = (datos.victorias_ko as number) + (datos.victorias_sumision as number) + (datos.victorias_decision as number);
    if (sumaMetodos > (datos.victorias as number)) return { error: "KO + sumisión + decisión no puede ser mayor que el total de victorias." };

    const foto = await subirImagen(supabase, f.get("foto"), "peleadores");
    if (foto) datos.foto_url = foto;
    if (f.get("quitar_foto") === "on" && !foto) datos.foto_url = null;

    // Solo un campeón por división y un peleador por puesto del ranking
    if (es_campeon) {
      let q = supabase.from("peleadores").update({ es_campeon: false }).eq("division", division).eq("es_campeon", true);
      if (id) q = q.neq("id", id);
      await q;
    }
    if (ranking !== null) {
      let q = supabase.from("peleadores").update({ ranking: null }).eq("division", division).eq("ranking", ranking);
      if (id) q = q.neq("id", id);
      await q;
    }

    if (id) {
      const { error } = await supabase.from("peleadores").update(datos).eq("id", id);
      if (error) return { error: error.message };
    } else {
      const { error } = await supabase.from("peleadores").insert(datos);
      if (error) return { error: error.message };
    }
    refrescarTodo();
    destino = "/admin/peleadores?ok=1";
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(destino);
}

export async function eliminarPeleador(id: string) {
  const { supabase } = await exigirAdmin();
  await supabase.from("peleadores").delete().eq("id", id);
  refrescarTodo();
}

/* ======================= EVENTOS ======================= */
export async function guardarEvento(_: EstadoAdmin, f: FormData): Promise<EstadoAdmin> {
  let destino = "";
  try {
    const { supabase } = await exigirAdmin();
    const id = txt(f, "id");
    const nombre = txt(f, "nombre");
    const fecha = txt(f, "fecha");
    if (!nombre || !fecha) return { error: "El nombre y la fecha son obligatorios." };
    const datos: Record<string, unknown> = {
      nombre,
      fecha: deInputFecha(fecha),
      lugar: txt(f, "lugar"),
      ciudad: txt(f, "ciudad"),
      descripcion: txt(f, "descripcion"),
      estado: txt(f, "estado") ?? "programado",
    };
    const poster = await subirImagen(supabase, f.get("poster"), "eventos");
    if (poster) datos.poster_url = poster;
    if (f.get("quitar_poster") === "on" && !poster) datos.poster_url = null;

    if (id) {
      const { error } = await supabase.from("eventos").update(datos).eq("id", id);
      if (error) return { error: error.message };
      refrescarTodo();
      return { ok: "Evento actualizado." };
    }
    const { data, error } = await supabase.from("eventos").insert(datos).select("id").single();
    if (error) return { error: error.message };
    refrescarTodo();
    destino = `/admin/eventos/${data.id}?nuevo=1`;
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(destino);
}

export async function eliminarEvento(id: string) {
  const { supabase } = await exigirAdmin();
  await supabase.from("eventos").delete().eq("id", id);
  refrescarTodo();
  redirect("/admin/eventos");
}

/* ======================= PELEAS ======================= */
export async function guardarPelea(_: EstadoAdmin, f: FormData): Promise<EstadoAdmin> {
  try {
    const { supabase } = await exigirAdmin();
    const evento_id = txt(f, "evento_id");
    const rojo = txt(f, "peleador_rojo_id");
    const azul = txt(f, "peleador_azul_id");
    if (!evento_id || !rojo || !azul) return { error: "Elige los dos peleadores." };
    if (rojo === azul) return { error: "Un peleador no puede pelear contra sí mismo." };
    const datos = {
      evento_id,
      peleador_rojo_id: rojo,
      peleador_azul_id: azul,
      division: txt(f, "division") ?? "",
      rounds: Number(txt(f, "rounds") ?? 3),
      cartelera: txt(f, "cartelera") ?? "estelar",
      es_titular: f.get("es_titular") === "on",
      orden: Math.max(1, ent(f, "orden") || 1),
    };
    if (!datos.division) return { error: "Elige la división." };
    const { error } = await supabase.from("peleas").insert(datos);
    if (error) return { error: error.message };
    refrescarTodo();
    return { ok: "Pelea programada." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function registrarResultado(_: EstadoAdmin, f: FormData): Promise<EstadoAdmin> {
  try {
    const { supabase } = await exigirAdmin();
    const id = txt(f, "id");
    const resultado = txt(f, "resultado");
    if (!id) return { error: "Pelea no encontrada." };
    const ganador = resultado === "victoria" ? txt(f, "ganador_id") : null;
    if (resultado === "victoria" && !ganador) return { error: "Elige al ganador." };
    const { error } = await supabase.from("peleas").update({
      resultado,
      ganador_id: ganador,
      metodo: resultado ? txt(f, "metodo") : null,
      round_final: resultado ? num(f, "round_final") : null,
      tiempo_final: resultado ? txt(f, "tiempo_final") : null,
      orden: Math.max(1, ent(f, "orden") || 1),
      cartelera: txt(f, "cartelera") ?? "estelar",
      es_titular: f.get("es_titular") === "on",
      rounds: Number(txt(f, "rounds") ?? 3),
    }).eq("id", id);
    if (error) return { error: error.message };
    refrescarTodo();
    return { ok: "Guardado." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function eliminarPelea(id: string) {
  const { supabase } = await exigirAdmin();
  await supabase.from("peleas").delete().eq("id", id);
  refrescarTodo();
}

/* ======================= USUARIOS ======================= */
export async function cambiarRol(id: string, rol: "admin" | "usuario") {
  const { supabase, user } = await exigirAdmin();
  if (id === user!.id) throw new Error("No puedes quitarte tu propio rol de administrador.");
  await supabase.from("profiles").update({ rol }).eq("id", id);
  revalidatePath("/admin/usuarios");
}
