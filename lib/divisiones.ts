export interface Division {
  id: string;
  nombre: string;
  lb: number;
  kg: number;
  femenino: boolean;
}

export const DIVISIONES: Division[] = [
  { id: "mosca", nombre: "Peso Mosca", lb: 125, kg: 56.7, femenino: false },
  { id: "gallo", nombre: "Peso Gallo", lb: 135, kg: 61.2, femenino: false },
  { id: "pluma", nombre: "Peso Pluma", lb: 145, kg: 65.8, femenino: false },
  { id: "ligero", nombre: "Peso Ligero", lb: 155, kg: 70.3, femenino: false },
  { id: "welter", nombre: "Peso Wélter", lb: 170, kg: 77.1, femenino: false },
  { id: "medio", nombre: "Peso Medio", lb: 185, kg: 83.9, femenino: false },
  { id: "semipesado", nombre: "Peso Semipesado", lb: 205, kg: 93.0, femenino: false },
  { id: "pesado", nombre: "Peso Pesado", lb: 265, kg: 120.2, femenino: false },
  { id: "paja-f", nombre: "Peso Paja Femenino", lb: 115, kg: 52.2, femenino: true },
  { id: "mosca-f", nombre: "Peso Mosca Femenino", lb: 125, kg: 56.7, femenino: true },
  { id: "gallo-f", nombre: "Peso Gallo Femenino", lb: 135, kg: 61.2, femenino: true },
  { id: "pluma-f", nombre: "Peso Pluma Femenino", lb: 145, kg: 65.8, femenino: true },
];

export function nombreDivision(id: string) {
  return DIVISIONES.find((d) => d.id === id)?.nombre ?? id;
}

export function divisionPorId(id: string) {
  return DIVISIONES.find((d) => d.id === id);
}

export const METODOS = [
  "KO/TKO",
  "Sumisión",
  "Decisión unánime",
  "Decisión dividida",
  "Decisión mayoritaria",
  "Descalificación",
  "Doctor stoppage",
];

export const POSTURAS = ["Ortodoxo", "Zurdo", "Switch"];
