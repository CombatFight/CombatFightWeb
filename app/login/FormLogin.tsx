"use client";
import { useActionState } from "react";
import Link from "next/link";
import { iniciarSesion } from "@/lib/acciones-auth";
import BotonEnviar from "@/components/BotonEnviar";

export default function FormLogin({ next }: { next: string }) {
  const [estado, accion] = useActionState(iniciarSesion, undefined);
  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label" htmlFor="email">Correo</label><input id="email" name="email" type="email" required className="campo" /></div>
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" required className="campo" /></div>
      {estado?.error && <p className="border border-red-800 bg-red-950/50 px-3 py-2 text-sm text-red-300">{estado.error}</p>}
      <BotonEnviar className="btn-fuego w-full" pendiente="Ingresando...">Ingresar</BotonEnviar>
      <p className="text-center text-sm text-neutral-400">¿No tienes cuenta? <Link href="/registro" className="font-semibold text-fuego-400 hover:underline">Regístrate</Link></p>
    </form>
  );
}
