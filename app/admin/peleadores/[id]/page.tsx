import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Peleador } from "@/lib/tipos";
import FormPeleador from "@/components/admin/FormPeleador";

export default async function EditarPeleador({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("peleadores").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <h1 className="titulo mb-6 text-5xl">Editar: {(data as Peleador).nombre}</h1>
      <FormPeleador p={data as Peleador} />
    </div>
  );
}
