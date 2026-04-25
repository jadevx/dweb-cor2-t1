import { Personaje } from '../models/personaje.model';

export function serializarPersonaje(personaje: Personaje): string {
  return JSON.stringify(personaje);
}

export function deserializarPersonaje(json: string): Personaje {
  const parsed = JSON.parse(json);
  return parsed as Personaje;
}

export function serializarPersonajes(personajes: Personaje[]): string {
  return JSON.stringify(personajes);
}

export function deserializarPersonajes(json: string): Personaje[] {
  const parsed = JSON.parse(json);
  return parsed as Personaje[];
}
