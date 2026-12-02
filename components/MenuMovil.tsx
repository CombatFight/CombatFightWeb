"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cerrarSesion } from "@/lib/acciones-auth";

export default function MenuMovil({
  enlaces, conSesion, esAdmin,
}: { enlaces: { href: string; texto: string }[]; conSesion: boolean; esAdmin: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  return (
    <div className="lg:hidden">
      <button onClick={() => setAbierto(!abierto)} aria-label="Menú" className="p-2 text-white">
        {abierto ? <X size={28} /> : <Menu size={28} />}
      </button>
      {abierto && (
        <div className="absolute left-0 right-0 top-[68px] border-b border-carbon-700 bg-carbon-950 px-4 pb-6 pt-2">
          {enlaces.map((e) => (
            <Link key={e.href} href={e.href} onClick={cerrar} className="block border-b border-carbon-800 py-3 font-display text-2xl uppercase tracking-wider text-white">
              {e.texto}
            </Link>
          ))}
          {conSesion && (
            <Link href="/mis-peleadores" onClick={cerrar} className="block border-b border-carbon-800 py-3 font-display text-2xl uppercase tracking-wider text-fuego-400">
              Mis peleadores
            </Link>
          )}
          <div className="mt-5 flex gap-3">
            {esAdmin && <Link href="/admin" onClick={cerrar} className="btn-fuego">Panel admin</Link>}
            {conSesion ? (
              <form action={cerrarSesion}><button className="btn-oscuro">Salir</button></form>
            ) : (
              <Link href="/login" onClick={cerrar} className="btn-oscuro">Ingresar</Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
