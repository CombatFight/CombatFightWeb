"use client";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";

export default function BotonEliminar({
  accion, mensaje, texto = "Eliminar", compacto = false,
}: { accion: () => Promise<void>; mensaje: string; texto?: string; compacto?: boolean }) {
  const [pendiente, iniciar] = useTransition();
  return (
    <button
      type="button"
      disabled={pendiente}
      onClick={() => { if (confirm(mensaje)) iniciar(() => accion()); }}
      className={compacto ? "p-2 text-neutral-400 hover:text-red-400 disabled:opacity-50" : "btn-peligro disabled:opacity-60"}
      title={texto}
      aria-label={texto}
    >
      <Trash2 size={compacto ? 18 : 16} /> {!compacto && (pendiente ? "Eliminando..." : texto)}
    </button>
  );
}
