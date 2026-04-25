// Feature: rpg-battle-api, Property 12: Formato consistente de respuestas de error
import * as fc from 'fast-check';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createApp } from '../app';
import type { Application } from 'express';

/**
 * **Validates: Requirements 9.3**
 *
 * Property 12: For every error response from the API, the body must contain
 * an object with an "error" field of type string.
 */

describe('Property 12: Formato consistente de respuestas de error', () => {
  let app: Application;
  let tmpFile: string;

  beforeAll(() => {
    tmpFile = path.join(os.tmpdir(), `error-format-pbt-${Date.now()}.json`);
    app = createApp(tmpFile);
  });

  afterAll(() => {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  });

  function assertErrorFormat(body: unknown): void {
    expect(body).toBeDefined();
    expect(typeof body).toBe('object');
    expect(body).not.toBeNull();
    const obj = body as Record<string, unknown>;
    expect(obj).toHaveProperty('error');
    expect(typeof obj.error).toBe('string');
    expect((obj.error as string).length).toBeGreaterThan(0);
  }

  it('POST /api/personajes with invalid stat values returns { error: string }', async () => {
    const statInvalidaArb = fc.oneof(
      fc.integer({ max: 0 }),
      fc.integer({ min: 101 })
    );

    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('fuerza', 'agilidad', 'magia', 'conocimiento'),
        statInvalidaArb,
        async (campo, valor) => {
          const res = await request(app)
            .post('/api/personajes')
            .send({ nombre: 'Test', raza: 'Guerrero', [campo]: valor });

          expect(res.status).toBe(400);
          assertErrorFormat(res.body);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('GET /api/personajes/:id with non-existent ID returns { error: string }', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (randomId) => {
          const res = await request(app)
            .get(`/api/personajes/${randomId}`);

          expect(res.status).toBe(404);
          assertErrorFormat(res.body);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('DELETE /api/personajes/:id with non-existent ID returns { error: string }', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (randomId) => {
          const res = await request(app)
            .delete(`/api/personajes/${randomId}`);

          expect(res.status).toBe(404);
          assertErrorFormat(res.body);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('POST /api/batallas with same ID for both personajes returns { error: string }', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (randomId) => {
          const res = await request(app)
            .post('/api/batallas')
            .send({ personaje1Id: randomId, personaje2Id: randomId });

          expect(res.status).toBeGreaterThanOrEqual(400);
          assertErrorFormat(res.body);
        }
      ),
      { numRuns: 100 }
    );
  });
});
