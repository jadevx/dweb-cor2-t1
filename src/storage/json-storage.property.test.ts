// Feature: rpg-battle-api, Property 10: Persistencia en archivo JSON
// **Validates: Requirements 7.2, 7.4**

import * as fc from 'fast-check';
import { JsonStorageService } from './json-storage.service';
import { Personaje } from '../models/personaje.model';
import { join } from 'path';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';

function tempFilePath(): string {
  return join(tmpdir(), `pbt-storage-${randomUUID()}.json`);
}

async function cleanup(filePath: string): Promise<void> {
  try {
    await unlink(filePath);
  } catch {
    // file may not exist
  }
}

const personajeArb: fc.Arbitrary<Personaje> = fc.record({
  id: fc.uuid(),
  nombre: fc.string({ minLength: 1 }),
  colorDePiel: fc.string(),
  raza: fc.string({ minLength: 1 }),
  fuerza: fc.integer({ min: 1, max: 100 }),
  agilidad: fc.integer({ min: 1, max: 100 }),
  magia: fc.integer({ min: 1, max: 100 }),
  conocimiento: fc.integer({ min: 1, max: 100 }),
});

describe('Property 10: Persistencia en archivo JSON', () => {
  it('should write and read back the same array of Personaje objects', async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(personajeArb), async (personajes) => {
        const filePath = tempFilePath();
        try {
          const service = new JsonStorageService<Personaje>(filePath);

          await service.escribirTodos(personajes);
          const resultado = await service.leerTodos();

          expect(resultado).toEqual(personajes);
        } finally {
          await cleanup(filePath);
        }
      }),
      { numRuns: 100 }
    );
  });
});
