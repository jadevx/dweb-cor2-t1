import { Personaje } from '../models/personaje.model';
import { JsonStorageService } from '../storage/json-storage.service';

export class PersonajeRepository {
  constructor(private storage: JsonStorageService<Personaje>) {}

  async obtenerTodos(): Promise<Personaje[]> {
    return this.storage.leerTodos();
  }

  async obtenerPorId(id: string): Promise<Personaje | undefined> {
    const personajes = await this.storage.leerTodos();
    return personajes.find((p) => p.id === id);
  }

  async crear(personaje: Personaje): Promise<Personaje> {
    const personajes = await this.storage.leerTodos();
    personajes.push(personaje);
    await this.storage.escribirTodos(personajes);
    return personaje;
  }

  async actualizar(id: string, datos: Partial<Personaje>): Promise<Personaje | undefined> {
    const personajes = await this.storage.leerTodos();
    const indice = personajes.findIndex((p) => p.id === id);
    if (indice === -1) {
      return undefined;
    }
    personajes[indice] = { ...personajes[indice], ...datos, id };
    await this.storage.escribirTodos(personajes);
    return personajes[indice];
  }

  async eliminar(id: string): Promise<boolean> {
    const personajes = await this.storage.leerTodos();
    const indice = personajes.findIndex((p) => p.id === id);
    if (indice === -1) {
      return false;
    }
    personajes.splice(indice, 1);
    await this.storage.escribirTodos(personajes);
    return true;
  }
}
