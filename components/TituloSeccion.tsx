export default function TituloSeccion({
  antetitulo, titulo, children,
}: { antetitulo?: string; titulo: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {antetitulo && <p className="etiqueta mb-2 !text-fuego-400">{antetitulo}</p>}
        <h2 className="titulo text-5xl md:text-6xl">{titulo}</h2>
        <div className="barra-fuego mt-3 h-1 w-20" />
      </div>
      {children}
    </div>
  );
}
