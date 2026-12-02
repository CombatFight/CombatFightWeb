"use client";
import { useEffect, useState } from "react";

function partes(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { días: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), min: Math.floor((s % 3600) / 60), seg: s % 60 };
}

export default function CuentaRegresiva({ fecha }: { fecha: string }) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (ahora === null) return <div className="h-[76px]" />;
  const restante = new Date(fecha).getTime() - ahora;
  if (restante <= 0) return <p className="titulo texto-fuego text-4xl">¡En vivo!</p>;
  const p = partes(restante);
  return (
    <div className="flex gap-2">
      {Object.entries(p).map(([k, v]) => (
        <div key={k} className="min-w-[68px] border border-carbon-600 bg-carbon-950/70 px-2 py-2 text-center">
          <p className="font-display text-4xl leading-none text-white">{String(v).padStart(2, "0")}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-fuego-400">{k}</p>
        </div>
      ))}
    </div>
  );
}
