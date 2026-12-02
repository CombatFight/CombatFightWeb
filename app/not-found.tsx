import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <img src="/logo.png" alt="" className="h-32 w-32 opacity-80" />
      <h1 className="titulo mt-6 text-7xl">K<span className="texto-fuego">.O.</span></h1>
      <p className="mt-2 text-neutral-400">Esta página no existe o fue eliminada.</p>
      <Link href="/" className="btn-fuego mt-8">Volver al inicio</Link>
    </div>
  );
}
