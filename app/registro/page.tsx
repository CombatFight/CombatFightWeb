import MarcoAuth from "@/components/MarcoAuth";
import FormRegistro from "./FormRegistro";

export const metadata = { title: "Crear cuenta" };

export default function Registro() {
  return <MarcoAuth titulo="Crear cuenta"><FormRegistro /></MarcoAuth>;
}
