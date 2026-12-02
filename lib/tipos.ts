export type Rol = "admin" | "usuario";

export interface Perfil {
  id: string;
  email: string | null;
  nombre: string | null;
  rol: Rol;
  created_at: string;
}

export interface Peleador {
  id: string;
  nombre: string;
  apodo: string | null;
  division: string;
  pais: string | null;
  ciudad: string | null;
  fecha_nacimiento: string | null;
  altura_cm: number | null;
  peso_kg: number | null;
  alcance_cm: number | null;
  postura: string | null;
  gimnasio: string | null;
  victorias: number;
  derrotas: number;
  empates: number;
  victorias_ko: number;
  victorias_sumision: number;
  victorias_decision: number;
  es_campeon: boolean;
  ranking: number | null;
  estado: "activo" | "inactivo" | "retirado";
  foto_url: string | null;
  instagram: string | null;
  twitter: string | null;
  facebook: string | null;
  biografia: string | null;
  created_at: string;
}

export interface Evento {
  id: string;
  nombre: string;
  fecha: string;
  lugar: string | null;
  ciudad: string | null;
  descripcion: string | null;
  poster_url: string | null;
  estado: "programado" | "finalizado" | "cancelado";
}

export interface Pelea {
  id: string;
  evento_id: string;
  peleador_rojo_id: string;
  peleador_azul_id: string;
  division: string;
  rounds: number;
  cartelera: "estelar" | "preliminar";
  es_titular: boolean;
  orden: number;
  ganador_id: string | null;
  resultado: "victoria" | "empate" | "sin_resultado" | null;
  metodo: string | null;
  round_final: number | null;
  tiempo_final: string | null;
}

export type PeleaCompleta = Pelea & {
  rojo: Peleador;
  azul: Peleador;
  evento?: Evento;
};
