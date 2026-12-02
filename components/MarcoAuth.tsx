export default function MarcoAuth({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-12">
      <div className="rayas absolute inset-0" />
      <div className="tarjeta corte relative w-full max-w-md p-8">
        <img src="/logo.png" alt="Combat Fight" className="mx-auto -mt-20 mb-4 h-28 w-28 drop-shadow-[0_0_30px_rgba(255,90,31,0.5)]" />
        <h1 className="titulo mb-6 text-center text-5xl">{titulo}</h1>
        {children}
      </div>
    </div>
  );
}
