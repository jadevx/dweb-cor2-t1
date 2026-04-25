export interface Personaje {
  id: string;
  nombre: string;
  colorDePiel: string;
  raza: string;
  fuerza: number;
  agilidad: number;
  magia: number;
  conocimiento: number;
}

export interface CrearPersonajeDTO {
  nombre: string;
  colorDePiel?: string;
  raza: string;
  fuerza?: number;
  agilidad?: number;
  magia?: number;
  conocimiento?: number;
}

export interface ActualizarPersonajeDTO {
  nombre?: string;
  colorDePiel?: string;
  raza?: string;
  fuerza?: number;
  agilidad?: number;
  magia?: number;
  conocimiento?: number;
}
