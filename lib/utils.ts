import type { Peleador } from "./tipos";

export function record(p: Pick<Peleador, "victorias" | "derrotas" | "empates">) {
  return `${p.victorias}-${p.derrotas}-${p.empates}`;
}

export function edad(fecha: string | null) {
  if (!fecha) return null;
  const n = new Date(fecha);
  const hoy = new Date();
  let e = hoy.getFullYear() - n.getFullYear();
  const m = hoy.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) e--;
  return e;
}

const TZ = "America/Bogota";

export function fechaLarga(iso: string) {
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ,
  }).format(new Date(iso)).replace(/^./, (c) => c.toUpperCase());
}

export function fechaCorta(iso: string) {
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(new Date(iso));
}

export function hora(iso: string) {
  return new Intl.DateTimeFormat("es-CO", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
}

/** Convierte un ISO a valor para <input type="datetime-local"> en hora de Colombia */
export function aInputFecha(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() - 5 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 16);
}

/** Convierte el valor de datetime-local (hora Colombia) a ISO UTC */
export function deInputFecha(valor: string) {
  return new Date(`${valor}:00-05:00`).toISOString();
}

export function apellidos(nombre: string) {
  const partes = nombre.trim().split(/\s+/);
  return partes.length > 1 ? partes.slice(1).join(" ") : nombre;
}

export function cmAPies(cm: number | null) {
  if (!cm) return null;
  const pulgadas = cm / 2.54;
  return `${Math.floor(pulgadas / 12)}'${Math.round(pulgadas % 12)}"`;
}
