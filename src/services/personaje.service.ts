import { v4 as uuidv4 } from 'uuid';
import { Personaje, CrearPersonajeDTO, ActualizarPersonajeDTO } from '../models/personaje.model';
import { PersonajeRepository } from '../repositories/personaje.repository';
import { ValidationError, NotFoundError } from '../errors/app-error';

const STAT_FIELDS = ['fuerza', 'agilidad', 'magia', 'conocimiento'] as const;
const DEFAULT_STAT = 10;

export class PersonajeService {
  constructor(private repository: PersonajeRepository) {}

  async crearPersonaje(dto: CrearPersonajeDTO): Promise<Personaje> {
    if (!dto.nombre || dto.nombre.trim() === '') {
      throw new ValidationError('El campo nombre es obligatorio');
    }
    if (!dto.raza || dto.raza.trim() === '') {
      throw new ValidationError('El campo raza es obligatorio');
    }

    this.validarEstadisticas(dto);

    const personaje: Personaje = {
      id: uuidv4(),
      nombre: dto.nombre,
      colorDePiel: dto.colorDePiel ?? '',
      raza: dto.raza,
      fuerza: dto.fuerza ?? DEFAULT_STAT,
      agilidad: dto.agilidad ?? DEFAULT_STAT,
      magia: dto.magia ?? DEFAULT_STAT,
      conocimiento: dto.conocimiento ?? DEFAULT_STAT,
    };

    return this.repository.crear(personaje);
  }

  async obtenerTodos(): Promise<Personaje[]> {
    return this.repository.obtenerTodos();
  }

  async obtenerPorId(id: string): Promise<Personaje> {
    const personaje = await this.repository.obtenerPorId(id);
    if (!personaje) {
      throw new NotFoundError(`Personaje con id ${id} no encontrado`);
    }
    return personaje;
  }

  async actualizarPersonaje(id: string, dto: ActualizarPersonajeDTO): Promise<Personaje> {
    await this.obtenerPorId(id);

    this.validarEstadisticas(dto);

    const actualizado = await this.repository.actualizar(id, dto);
    if (!actualizado) {
      throw new NotFoundError(`Personaje con id ${id} no encontrado`);
    }
    return actualizado;
  }

  async eliminarPersonaje(id: string): Promise<void> {
    await this.obtenerPorId(id);
    await this.repository.eliminar(id);
  }

  private validarEstadisticas(dto: CrearPersonajeDTO | ActualizarPersonajeDTO): void {
    for (const campo of STAT_FIELDS) {
      const valor = dto[campo];
      if (valor !== undefined) {
        if (!Number.isInteger(valor) || valor < 1 || valor > 100) {
          throw new ValidationError(
            `La estadística ${campo} debe ser un número entero entre 1 y 100`
          );
        }
      }
    }
  }
}
