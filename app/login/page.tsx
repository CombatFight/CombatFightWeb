import MarcoAuth from "@/components/MarcoAuth";
import FormLogin from "./FormLogin";

export const metadata = { title: "Ingresar" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  return <MarcoAuth titulo="Ingresar"><FormLogin next={next} /></MarcoAuth>;
}
