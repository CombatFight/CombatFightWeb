"use client";
import { useFormStatus } from "react-dom";

export default function BotonEnviar({ children, className = "btn-fuego", pendiente = "Guardando..." }: { children: React.ReactNode; className?: string; pendiente?: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className={`${className} disabled:opacity-60`}>{pending ? pendiente : children}</button>;
}
