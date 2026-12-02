import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, LayoutDashboard, Users, UserCog } from "lucide-react";
import { obtenerSesion } from "@/lib/auth";

export const metadata = { title: "Panel de administrador" };

const MENU = [
  { href: "/admin", texto: "Resumen", icono: LayoutDashboard },
  { href: "/admin/peleadores", texto: "Peleadores", icono: Users },
  { href: "/admin/eventos", texto: "Eventos y peleas", icono: CalendarDays },
  { href: "/admin/usuarios", texto: "Usuarios", icono: UserCog },
];

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const { user, perfil } = await obtenerSesion();
  if (!user) redirect("/login?next=/admin");
  if (perfil?.rol !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="titulo text-5xl">Acceso restringido</h1>
        <p className="mt-3 text-neutral-400">Esta sección es solo para el administrador. Como usuario puedes ver peleadores, eventos y rankings.</p>
        <Link href="/" className="btn-fuego mt-8">Volver al inicio</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[220px_1fr]">
      <aside>
        <p className="etiqueta mb-3 !text-fuego-400">Panel de administrador</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {MENU.map(({ href, texto, icono: Icono }) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-3 border-l-2 border-transparent px-3 py-2.5 font-semibold text-neutral-300 hover:border-fuego-500 hover:bg-carbon-900 hover:text-white">
              <Icono size={18} className="text-fuego-400" /> {texto}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
