import { PersonajeRepository } from './personaje.repository';
import { JsonStorageService } from '../storage/json-storage.service';
import { Personaje } from '../models/personaje.model';
import * as path from 'path';
import { rm } from 'fs/promises';

describe('PersonajeRepository', () => {
  const testFilePath = path.join(__dirname, '../../data/test-repo-personajes.json');
  let storage: JsonStorageService<Personaje>;
  let repo: PersonajeRepository;

  const personajeBase: Personaje = {
    id: 'test-id-1',
    nombre: 'Gandalf',
    colorDePiel: 'blanco',
    raza: 'Mago',
    fuerza: 30,
    agilidad: 40,
    magia: 95,
    conocimiento: 90,
  };

  beforeEach(async () => {
    storage = new JsonStorageService<Personaje>(testFilePath);
    repo = new PersonajeRepository(storage);
    await storage.escribirTodos([]);
  });

  afterAll(async () => {
    try {
      await rm(testFilePath);
    } catch {
      // ignore
    }
  });

  describe('obtenerTodos', () => {
    it('debe devolver un arreglo vacío cuando no hay personajes', async () => {
      const resultado = await repo.obtenerTodos();
      expect(resultado).toEqual([]);
    });

    it('debe devolver todos los personajes almacenados', async () => {
      await repo.crear(personajeBase);
      const resultado = await repo.obtenerTodos();
      expect(resultado).toHaveLength(1);
      expect(resultado[0]).toEqual(personajeBase);
    });
  });

  describe('obtenerPorId', () => {
    it('debe devolver el personaje cuando existe', async () => {
      await repo.crear(personajeBase);
      const resultado = await repo.obtenerPorId('test-id-1');
      expect(resultado).toEqual(personajeBase);
    });

    it('debe devolver undefined cuando no existe', async () => {
      const resultado = await repo.obtenerPorId('id-inexistente');
      expect(resultado).toBeUndefined();
    });
  });

  describe('crear', () => {
    it('debe almacenar y devolver el personaje creado', async () => {
      const resultado = await repo.crear(personajeBase);
      expect(resultado).toEqual(personajeBase);

      const todos = await repo.obtenerTodos();
      expect(todos).toHaveLength(1);
      expect(todos[0]).toEqual(personajeBase);
    });
  });

  describe('actualizar', () => {
    it('debe actualizar los campos proporcionados y devolver el personaje', async () => {
      await repo.crear(personajeBase);
      const resultado = await repo.actualizar('test-id-1', { nombre: 'Saruman', magia: 80 });
      expect(resultado).toBeDefined();
      expect(resultado!.nombre).toBe('Saruman');
      expect(resultado!.magia).toBe(80);
      expect(resultado!.id).toBe('test-id-1');
    });

    it('debe devolver undefined si el personaje no existe', async () => {
      const resultado = await repo.actualizar('id-inexistente', { nombre: 'Nadie' });
      expect(resultado).toBeUndefined();
    });

    it('no debe permitir cambiar el id del personaje', async () => {
      await repo.crear(personajeBase);
      const resultado = await repo.actualizar('test-id-1', { id: 'otro-id' } as Partial<Personaje>);
      expect(resultado!.id).toBe('test-id-1');
    });
  });

  describe('eliminar', () => {
    it('debe eliminar el personaje y devolver true', async () => {
      await repo.crear(personajeBase);
      const resultado = await repo.eliminar('test-id-1');
      expect(resultado).toBe(true);

      const todos = await repo.obtenerTodos();
      expect(todos).toHaveLength(0);
    });

    it('debe devolver false si el personaje no existe', async () => {
      const resultado = await repo.eliminar('id-inexistente');
      expect(resultado).toBe(false);
    });
  });
});
