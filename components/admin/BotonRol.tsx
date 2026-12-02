"use client";
import { useTransition } from "react";
import { cambiarRol } from "@/app/admin/acciones";
import type { Rol } from "@/lib/tipos";

export default function BotonRol({ id, rol }: { id: string; rol: Rol }) {
  const [pendiente, iniciar] = useTransition();
  const nuevo: Rol = rol === "admin" ? "usuario" : "admin";
  return (
    <button
      disabled={pendiente}
      onClick={() => { if (confirm(nuevo === "admin" ? "¿Dar permisos de administrador a este usuario?" : "¿Quitarle el rol de administrador?")) iniciar(() => cambiarRol(id, nuevo)); }}
      className="text-sm font-semibold text-fuego-400 hover:text-fuego-300 disabled:opacity-50"
    >
      {pendiente ? "..." : nuevo === "admin" ? "Hacer admin" : "Quitar admin"}
    </button>
  );
}
