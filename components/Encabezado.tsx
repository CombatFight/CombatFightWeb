import Link from "next/link";
import { obtenerSesion } from "@/lib/auth";
import MenuMovil from "./MenuMovil";
import { cerrarSesion } from "@/lib/acciones-auth";
import { Heart, LogOut, ShieldCheck, User } from "lucide-react";

export const ENLACES = [
  { href: "/", texto: "Inicio" },
  { href: "/peleadores", texto: "Peleadores" },
  { href: "/eventos", texto: "Eventos" },
  { href: "/rankings", texto: "Rankings" },
  { href: "/pronosticos", texto: "Pronósticos" },
];

export default async function Encabezado() {
  const { user, perfil } = await obtenerSesion();
  const esAdmin = perfil?.rol === "admin";

  return (
    <header className="sticky top-0 z-40 border-b border-carbon-700/60 bg-carbon-950/90 backdrop-blur">
      <div className="barra-fuego h-1 w-full" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="Combat Fight" className="h-11 w-11" />
          <span className="titulo text-2xl">
            Combat <span className="texto-fuego">Fight</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {ENLACES.map((e) => (
            <Link key={e.href} href={e.href} className="font-display text-xl uppercase tracking-wider text-neutral-300 transition hover:text-fuego-400">
              {e.texto}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {esAdmin && (
            <Link href="/admin" className="btn-fuego !py-1.5 !text-base">
              <ShieldCheck size={18} /> Panel
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/mis-peleadores" className="text-neutral-400 hover:text-fuego-400" title="Mis peleadores" aria-label="Mis peleadores"><Heart size={20} /></Link>
              <span className="flex items-center gap-1.5 text-sm text-neutral-400">
                <User size={16} /> {perfil?.nombre ?? user.email}
              </span>
              <form action={cerrarSesion}>
                <button className="text-neutral-400 hover:text-fuego-400" title="Cerrar sesión" aria-label="Cerrar sesión">
                  <LogOut size={20} />
                </button>
              </form>
            </div>
          ) : (
            <Link href="/login" className="btn-oscuro !py-1.5 !text-base">Ingresar</Link>
          )}
        </div>

        <MenuMovil enlaces={ENLACES} conSesion={!!user} esAdmin={esAdmin} />
      </div>
    </header>
  );
}
