"use client";
import { useActionState } from "react";
import Link from "next/link";
import { registrarse } from "@/lib/acciones-auth";
import BotonEnviar from "@/components/BotonEnviar";

export default function FormRegistro() {
  const [estado, accion] = useActionState(registrarse, undefined);
  if (estado?.ok) {
    return (
      <div className="space-y-4 text-center">
        <p className="border border-green-800 bg-green-950/40 px-3 py-3 text-green-300">{estado.ok}</p>
        <Link href="/login" className="btn-fuego">Ir a ingresar</Link>
      </div>
    );
  }
  return (
    <form action={accion} className="space-y-4">
      <div><label className="label" htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" required className="campo" /></div>
      <div><label className="label" htmlFor="email">Correo</label><input id="email" name="email" type="email" required className="campo" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" minLength={6} required className="campo" /></div>
      {estado?.error && <p className="border border-red-800 bg-red-950/50 px-3 py-2 text-sm text-red-300">{estado.error}</p>}
      <BotonEnviar className="btn-fuego w-full" pendiente="Creando cuenta...">Crear cuenta</BotonEnviar>
      <p className="text-center text-sm text-neutral-400">¿Ya tienes cuenta? <Link href="/login" className="font-semibold text-fuego-400 hover:underline">Ingresa</Link></p>
    </form>
  );
}
