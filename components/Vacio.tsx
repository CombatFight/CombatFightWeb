export default function Vacio({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <div className="tarjeta rayas px-6 py-14 text-center">
      <p className="titulo text-3xl text-neutral-400">{titulo}</p>
      {texto && <p className="mt-2 text-neutral-500">{texto}</p>}
    </div>
  );
}
