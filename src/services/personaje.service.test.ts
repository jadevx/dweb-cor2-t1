import { PersonajeService } from './personaje.service';
import { PersonajeRepository } from '../repositories/personaje.repository';
import { ValidationError, NotFoundError } from '../errors/app-error';
import { Personaje } from '../models/personaje.model';

// In-memory mock repository
function createMockRepository(): PersonajeRepository {
  let store: Personaje[] = [];
  return {
    obtenerTodos: jest.fn(async () => [...store]),
    obtenerPorId: jest.fn(async (id: string) => store.find((p) => p.id === id)),
    crear: jest.fn(async (p: Personaje) => { store.push(p); return p; }),
    actualizar: jest.fn(async (id: string, datos: Partial<Personaje>) => {
      const idx = store.findIndex((p) => p.id === id);
      if (idx === -1) return undefined;
      store[idx] = { ...store[idx], ...datos, id };
      return store[idx];
    }),
    eliminar: jest.fn(async (id: string) => {
      const idx = store.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      store.splice(idx, 1);
      return true;
    }),
  } as unknown as PersonajeRepository;
}

describe('PersonajeService', () => {
  let service: PersonajeService;
  let repo: PersonajeRepository;

  beforeEach(() => {
    repo = createMockRepository();
    service = new PersonajeService(repo);
  });

  describe('crearPersonaje', () => {
    it('should create a character with valid data', async () => {
      const result = await service.crearPersonaje({ nombre: 'Gandalf', raza: 'Mago' });
      expect(result.nombre).toBe('Gandalf');
      expect(result.raza).toBe('Mago');
      expect(result.id).toBeDefined();
      expect(result.colorDePiel).toBe('');
      expect(result.fuerza).toBe(10);
      expect(result.agilidad).toBe(10);
      expect(result.magia).toBe(10);
      expect(result.conocimiento).toBe(10);
    });

    it('should assign provided stats', async () => {
      const result = await service.crearPersonaje({
        nombre: 'Aragorn', raza: 'Humano', fuerza: 80, agilidad: 70,
      });
      expect(result.fuerza).toBe(80);
      expect(result.agilidad).toBe(70);
      expect(result.magia).toBe(10);
      expect(result.conocimiento).toBe(10);
    });

    it('should throw ValidationError when nombre is missing', async () => {
      await expect(service.crearPersonaje({ nombre: '', raza: 'Elfo' }))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError when raza is missing', async () => {
      await expect(service.crearPersonaje({ nombre: 'Legolas', raza: '' }))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for stat below 1', async () => {
      await expect(service.crearPersonaje({ nombre: 'X', raza: 'Y', fuerza: 0 }))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for stat above 100', async () => {
      await expect(service.crearPersonaje({ nombre: 'X', raza: 'Y', magia: 101 }))
        .rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for non-integer stat', async () => {
      await expect(service.crearPersonaje({ nombre: 'X', raza: 'Y', agilidad: 50.5 }))
        .rejects.toThrow(ValidationError);
    });
  });

  describe('obtenerTodos', () => {
    it('should return empty array when no characters exist', async () => {
      const result = await service.obtenerTodos();
      expect(result).toEqual([]);
    });

    it('should return all created characters', async () => {
      await service.crearPersonaje({ nombre: 'A', raza: 'R1' });
      await service.crearPersonaje({ nombre: 'B', raza: 'R2' });
      const result = await service.obtenerTodos();
      expect(result).toHaveLength(2);
    });
  });

  describe('obtenerPorId', () => {
    it('should return a character by id', async () => {
      const created = await service.crearPersonaje({ nombre: 'Frodo', raza: 'Hobbit' });
      const found = await service.obtenerPorId(created.id);
      expect(found.nombre).toBe('Frodo');
    });

    it('should throw NotFoundError for non-existent id', async () => {
      await expect(service.obtenerPorId('non-existent'))
        .rejects.toThrow(NotFoundError);
    });
  });

  describe('actualizarPersonaje', () => {
    it('should update character fields', async () => {
      const created = await service.crearPersonaje({ nombre: 'Sam', raza: 'Hobbit' });
      const updated = await service.actualizarPersonaje(created.id, { nombre: 'Samwise' });
      expect(updated.nombre).toBe('Samwise');
      expect(updated.raza).toBe('Hobbit');
    });

    it('should throw NotFoundError for non-existent id', async () => {
      await expect(service.actualizarPersonaje('bad-id', { nombre: 'X' }))
        .rejects.toThrow(NotFoundError);
    });

    it('should throw ValidationError for invalid stat on update', async () => {
      const created = await service.crearPersonaje({ nombre: 'A', raza: 'B' });
      await expect(service.actualizarPersonaje(created.id, { fuerza: 200 }))
        .rejects.toThrow(ValidationError);
    });
  });

  describe('eliminarPersonaje', () => {
    it('should delete an existing character', async () => {
      const created = await service.crearPersonaje({ nombre: 'Boromir', raza: 'Humano' });
      await service.eliminarPersonaje(created.id);
      await expect(service.obtenerPorId(created.id)).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError for non-existent id', async () => {
      await expect(service.eliminarPersonaje('bad-id'))
        .rejects.toThrow(NotFoundError);
    });
  });
});
