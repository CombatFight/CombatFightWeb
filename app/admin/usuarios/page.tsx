import { createClient } from "@/lib/supabase/server";
import { obtenerSesion } from "@/lib/auth";
import type { Perfil } from "@/lib/tipos";
import { fechaCorta } from "@/lib/utils";
import BotonRol from "@/components/admin/BotonRol";

export default async function Usuarios() {
  const { user } = await obtenerSesion();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  const usuarios = (data ?? []) as Perfil[];

  return (
    <div>
      <h1 className="titulo text-5xl">Usuarios</h1>
      <p className="mt-2 text-neutral-400">Quien se registra entra como <b className="text-white">usuario</b> (solo puede ver). Aquí puedes darle o quitarle el rol de administrador.</p>
      <div className="tarjeta mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-carbon-700 text-xs uppercase tracking-wider text-neutral-400">
            <tr><th className="p-3">Nombre</th><th className="p-3">Correo</th><th className="p-3">Registro</th><th className="p-3">Rol</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-carbon-800">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-semibold text-white">{u.nombre ?? "—"}</td>
                <td className="p-3 text-neutral-300">{u.email}</td>
                <td className="p-3 text-neutral-400">{fechaCorta(u.created_at)}</td>
                <td className="p-3"><span className={`chip ${u.rol === "admin" ? "bg-fuego-600 text-white" : "bg-carbon-700 text-neutral-300"}`}>{u.rol}</span></td>
                <td className="p-3 text-right">{u.id !== user?.id ? <BotonRol id={u.id} rol={u.rol} /> : <span className="text-xs text-neutral-500">Tú</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
