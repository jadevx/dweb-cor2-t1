// Feature: rpg-battle-api, Property 4: Validación de estadísticas
import * as fc from 'fast-check';
import { PersonajeService } from './personaje.service';
import { PersonajeRepository } from '../repositories/personaje.repository';
import { ValidationError, NotFoundError } from '../errors/app-error';
import { Personaje } from '../models/personaje.model';

/**
 * **Validates: Requirements 1.5, 1.6, 4.3, 4.4**
 *
 * Property 4: For every stat (fuerza, agilidad, magia, conocimiento) with a value
 * outside the integer range 1-100, the create or update operation must be rejected
 * with a ValidationError.
 */

const STAT_FIELDS = ['fuerza', 'agilidad', 'magia', 'conocimiento'] as const;

const statInvalidaArb = fc.oneof(
  fc.integer({ max: 0 }),
  fc.integer({ min: 101 })
);

function createInMemoryRepository(): PersonajeRepository {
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

describe('Property 4: Validación de estadísticas', () => {
  let service: PersonajeService;
  let repo: PersonajeRepository;

  beforeEach(() => {
    repo = createInMemoryRepository();
    service = new PersonajeService(repo);
  });

  it('crearPersonaje rejects any single invalid stat', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...STAT_FIELDS),
        statInvalidaArb,
        async (campo, valor) => {
          const dto = { nombre: 'Test', raza: 'Guerrero', [campo]: valor };
          await expect(service.crearPersonaje(dto)).rejects.toThrow(ValidationError);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('actualizarPersonaje rejects any single invalid stat', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...STAT_FIELDS),
        statInvalidaArb,
        async (campo, valor) => {
          // Create a valid character first
          const created = await service.crearPersonaje({ nombre: 'Base', raza: 'Elfo' });
          // Attempt to update with an invalid stat
          await expect(
            service.actualizarPersonaje(created.id, { [campo]: valor })
          ).rejects.toThrow(ValidationError);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('crearPersonaje rejects non-integer stat values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...STAT_FIELDS),
        fc.double({ min: 1.01, max: 99.99, noNaN: true, noDefaultInfinity: true })
          .filter((v) => !Number.isInteger(v)),
        async (campo, valor) => {
          const dto = { nombre: 'Test', raza: 'Mago', [campo]: valor };
          await expect(service.crearPersonaje(dto)).rejects.toThrow(ValidationError);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('actualizarPersonaje rejects non-integer stat values', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...STAT_FIELDS),
        fc.double({ min: 1.01, max: 99.99, noNaN: true, noDefaultInfinity: true })
          .filter((v) => !Number.isInteger(v)),
        async (campo, valor) => {
          const created = await service.crearPersonaje({ nombre: 'Base', raza: 'Elfo' });
          await expect(
            service.actualizarPersonaje(created.id, { [campo]: valor })
          ).rejects.toThrow(ValidationError);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: rpg-battle-api, Property 5: Asignación de estadísticas por defecto

/**
 * **Validates: Requirements 1.7**
 *
 * Property 5: For every CrearPersonajeDTO where one or more stats are missing
 * (undefined), the resulting Personaje must have value 10 for each missing stat.
 */

describe('Property 5: Asignación de estadísticas por defecto', () => {
  let service: PersonajeService;
  let repo: PersonajeRepository;

  beforeEach(() => {
    repo = createInMemoryRepository();
    service = new PersonajeService(repo);
  });

  const optionalStat = fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined });

  it('assigns default value 10 to each missing stat', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          nombre: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          raza: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          fuerza: optionalStat,
          agilidad: optionalStat,
          magia: optionalStat,
          conocimiento: optionalStat,
        }),
        async (dto) => {
          const personaje = await service.crearPersonaje(dto);

          expect(personaje.fuerza).toBe(dto.fuerza ?? 10);
          expect(personaje.agilidad).toBe(dto.agilidad ?? 10);
          expect(personaje.magia).toBe(dto.magia ?? 10);
          expect(personaje.conocimiento).toBe(dto.conocimiento ?? 10);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('assigns default value 10 to all stats when none are provided', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          nombre: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          raza: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        }),
        async (dto) => {
          const personaje = await service.crearPersonaje(dto);

          expect(personaje.fuerza).toBe(10);
          expect(personaje.agilidad).toBe(10);
          expect(personaje.magia).toBe(10);
          expect(personaje.conocimiento).toBe(10);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: rpg-battle-api, Property 11: Unicidad de identificadores

/**
 * **Validates: Requirements 10.3**
 *
 * Property 11: For every collection of created characters, all identifiers
 * must be unique strings (no duplicates).
 */

describe('Property 11: Unicidad de identificadores', () => {
  let service: PersonajeService;
  let repo: PersonajeRepository;

  beforeEach(() => {
    repo = createInMemoryRepository();
    service = new PersonajeService(repo);
  });

  it('all created personajes have unique string IDs', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 2, max: 20 }),
        async (n) => {
          // Reset repo for each run
          repo = createInMemoryRepository();
          service = new PersonajeService(repo);

          const personajes: Personaje[] = [];
          for (let i = 0; i < n; i++) {
            const p = await service.crearPersonaje({
              nombre: `Personaje${i}`,
              raza: 'Guerrero',
            });
            personajes.push(p);
          }

          // All IDs must be strings
          for (const p of personajes) {
            expect(typeof p.id).toBe('string');
            expect(p.id.length).toBeGreaterThan(0);
          }

          // All IDs must be unique
          const ids = personajes.map((p) => p.id);
          const uniqueIds = new Set(ids);
          expect(uniqueIds.size).toBe(ids.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: rpg-battle-api, Property 6: Ida y vuelta crear-obtener

/**
 * **Validates: Requirements 1.1, 1.2, 3.1**
 *
 * Property 6: For every valid CrearPersonajeDTO, creating a personaje and then
 * retrieving it by its ID must return a personaje with the same data provided
 * at creation time.
 */

describe('Property 6: Ida y vuelta crear-obtener', () => {
  let service: PersonajeService;
  let repo: PersonajeRepository;

  beforeEach(() => {
    repo = createInMemoryRepository();
    service = new PersonajeService(repo);
  });

  const validDtoArb = fc.record({
    nombre: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    raza: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    colorDePiel: fc.option(fc.string(), { nil: undefined }),
    fuerza: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    agilidad: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    magia: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    conocimiento: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
  });

  it('created personaje can be retrieved by ID with equivalent data', async () => {
    await fc.assert(
      fc.asyncProperty(validDtoArb, async (dto) => {
        const created = await service.crearPersonaje(dto);
        const retrieved = await service.obtenerPorId(created.id);

        // The retrieved personaje must be deeply equal to the created one
        expect(retrieved).toEqual(created);

        // Verify the data matches what was provided in the DTO
        expect(retrieved.nombre).toBe(dto.nombre);
        expect(retrieved.raza).toBe(dto.raza);
        expect(retrieved.fuerza).toBe(dto.fuerza ?? 10);
        expect(retrieved.agilidad).toBe(dto.agilidad ?? 10);
        expect(retrieved.magia).toBe(dto.magia ?? 10);
        expect(retrieved.conocimiento).toBe(dto.conocimiento ?? 10);

        // ID must be a non-empty string
        expect(typeof retrieved.id).toBe('string');
        expect(retrieved.id.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: rpg-battle-api, Property 7: Listar devuelve todos los personajes almacenados

/**
 * **Validates: Requirements 2.1**
 *
 * Property 7: For every sequence of N created characters, listing all characters
 * must return exactly those N characters.
 */

describe('Property 7: Listar devuelve todos los personajes almacenados', () => {
  it('obtenerTodos returns exactly the N created personajes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 20 }),
        async (n) => {
          const repo = createInMemoryRepository();
          const service = new PersonajeService(repo);

          const creados: Personaje[] = [];
          for (let i = 0; i < n; i++) {
            const p = await service.crearPersonaje({
              nombre: `Personaje${i}`,
              raza: 'Guerrero',
            });
            creados.push(p);
          }

          const listado = await service.obtenerTodos();

          // Must return exactly N personajes
          expect(listado).toHaveLength(n);

          // Every created personaje must be present in the list
          const idsListado = listado.map((p) => p.id);
          for (const c of creados) {
            expect(idsListado).toContain(c.id);
          }

          // Every listed personaje must match a created one
          for (const item of listado) {
            const original = creados.find((c) => c.id === item.id);
            expect(original).toBeDefined();
            expect(item).toEqual(original);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});


// Feature: rpg-battle-api, Property 8: Eliminar remueve el personaje

/**
 * **Validates: Requirements 5.1**
 *
 * Property 8: For every existing personaje, deleting it and then attempting
 * to retrieve it by ID must result in a NotFoundError.
 */

describe('Property 8: Eliminar remueve el personaje', () => {
  it('deleted personaje cannot be retrieved by ID', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          nombre: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          raza: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          colorDePiel: fc.option(fc.string(), { nil: undefined }),
          fuerza: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
          agilidad: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
          magia: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
          conocimiento: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
        }),
        async (dto) => {
          const repo = createInMemoryRepository();
          const service = new PersonajeService(repo);

          // Create a personaje
          const created = await service.crearPersonaje(dto);

          // Delete it
          await service.eliminarPersonaje(created.id);

          // Attempting to retrieve it must throw NotFoundError
          await expect(service.obtenerPorId(created.id)).rejects.toThrow(NotFoundError);
        }
      ),
      { numRuns: 100 }
    );
  });
});


// Feature: rpg-battle-api, Property 9: Actualizar persiste los cambios

/**
 * **Validates: Requirements 4.1**
 *
 * Property 9: For every existing personaje and valid ActualizarPersonajeDTO,
 * updating the personaje and then retrieving it by ID must reflect the applied changes.
 */

describe('Property 9: Actualizar persiste los cambios', () => {
  const crearDtoArb = fc.record({
    nombre: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    raza: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    colorDePiel: fc.option(fc.string(), { nil: undefined }),
    fuerza: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    agilidad: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    magia: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    conocimiento: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
  });

  const actualizarDtoArb = fc.record({
    nombre: fc.option(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { nil: undefined }),
    raza: fc.option(fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), { nil: undefined }),
    colorDePiel: fc.option(fc.string(), { nil: undefined }),
    fuerza: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    agilidad: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    magia: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
    conocimiento: fc.option(fc.integer({ min: 1, max: 100 }), { nil: undefined }),
  }).map(dto => {
    // Strip undefined keys to match real HTTP request behavior (JSON.parse won't produce undefined values)
    const cleaned: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined) cleaned[key] = value;
    }
    return cleaned as typeof dto;
  });

  it('updated personaje reflects the changes when retrieved by ID', async () => {
    await fc.assert(
      fc.asyncProperty(crearDtoArb, actualizarDtoArb, async (crearDto, actualizarDto) => {
        const repo = createInMemoryRepository();
        const service = new PersonajeService(repo);

        // Create a personaje
        const created = await service.crearPersonaje(crearDto);

        // Update with random valid data
        const updated = await service.actualizarPersonaje(created.id, actualizarDto);

        // Retrieve by ID
        const retrieved = await service.obtenerPorId(created.id);

        // The retrieved personaje must equal the updated one
        expect(retrieved).toEqual(updated);

        // ID must remain the same
        expect(retrieved.id).toBe(created.id);

        // Each field in the update DTO that was provided must be reflected
        if (actualizarDto.nombre !== undefined) {
          expect(retrieved.nombre).toBe(actualizarDto.nombre);
        } else {
          expect(retrieved.nombre).toBe(created.nombre);
        }

        if (actualizarDto.raza !== undefined) {
          expect(retrieved.raza).toBe(actualizarDto.raza);
        } else {
          expect(retrieved.raza).toBe(created.raza);
        }

        if (actualizarDto.colorDePiel !== undefined) {
          expect(retrieved.colorDePiel).toBe(actualizarDto.colorDePiel);
        } else {
          expect(retrieved.colorDePiel).toBe(created.colorDePiel);
        }

        if (actualizarDto.fuerza !== undefined) {
          expect(retrieved.fuerza).toBe(actualizarDto.fuerza);
        } else {
          expect(retrieved.fuerza).toBe(created.fuerza);
        }

        if (actualizarDto.agilidad !== undefined) {
          expect(retrieved.agilidad).toBe(actualizarDto.agilidad);
        } else {
          expect(retrieved.agilidad).toBe(created.agilidad);
        }

        if (actualizarDto.magia !== undefined) {
          expect(retrieved.magia).toBe(actualizarDto.magia);
        } else {
          expect(retrieved.magia).toBe(created.magia);
        }

        if (actualizarDto.conocimiento !== undefined) {
          expect(retrieved.conocimiento).toBe(actualizarDto.conocimiento);
        } else {
          expect(retrieved.conocimiento).toBe(created.conocimiento);
        }
      }),
      { numRuns: 100 }
    );
  });
});
