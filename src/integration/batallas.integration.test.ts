import request from 'supertest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createApp } from '../app';
import type { Application } from 'express';

describe('Integration: /api/batallas', () => {
  let app: Application;
  let tmpFile: string;
  let personaje1Id: string;
  let personaje2Id: string;

  beforeAll(async () => {
    tmpFile = path.join(os.tmpdir(), `batallas-test-${Date.now()}.json`);
    app = createApp(tmpFile);

    const res1 = await request(app)
      .post('/api/personajes')
      .send({ nombre: 'Gandalf', raza: 'Mago', fuerza: 30, agilidad: 40, magia: 95, conocimiento: 90 });
    personaje1Id = res1.body.id;

    const res2 = await request(app)
      .post('/api/personajes')
      .send({ nombre: 'Aragorn', raza: 'Humano', fuerza: 85, agilidad: 75, magia: 20, conocimiento: 50 });
    personaje2Id = res2.body.id;
  });

  afterAll(() => {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  });

  // --- POST /api/batallas: batalla exitosa (200) ---

  describe('POST /api/batallas - successful battle', () => {
    it('should return 200 with ResultadoBatalla for two valid personajes', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id, personaje2Id });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('ganador');
      expect(res.body).toHaveProperty('empate');
      expect(res.body).toHaveProperty('puntajes');
      expect(res.body).toHaveProperty('resumen');
    });
  });

  // --- POST /api/batallas: ID inexistente (404) ---

  describe('POST /api/batallas - non-existent personaje', () => {
    it('should return 404 when personaje1Id does not exist', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id: 'non-existent-id', personaje2Id });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });

    it('should return 404 when personaje2Id does not exist', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id, personaje2Id: 'non-existent-id' });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });
  });

  // --- POST /api/batallas: mismo ID (400) ---

  describe('POST /api/batallas - same ID for both', () => {
    it('should return 400 when both IDs are the same', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id: personaje1Id, personaje2Id: personaje1Id });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });
  });

  // --- Verificar estructura de ResultadoBatalla ---

  describe('POST /api/batallas - ResultadoBatalla structure', () => {
    it('should return correct ResultadoBatalla structure', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id, personaje2Id });

      expect(res.status).toBe(200);

      const body = res.body;

      // empate is boolean
      expect(typeof body.empate).toBe('boolean');

      // ganador is object or null
      if (body.empate) {
        expect(body.ganador).toBeNull();
      } else {
        expect(body.ganador).toBeDefined();
        expect(typeof body.ganador).toBe('object');
        expect(body.ganador).not.toBeNull();
      }

      // puntajes structure
      expect(body.puntajes).toHaveProperty('personaje1');
      expect(body.puntajes).toHaveProperty('personaje2');
      expect(body.puntajes.personaje1).toHaveProperty('personaje');
      expect(body.puntajes.personaje1).toHaveProperty('puntaje');
      expect(body.puntajes.personaje2).toHaveProperty('personaje');
      expect(body.puntajes.personaje2).toHaveProperty('puntaje');
      expect(typeof body.puntajes.personaje1.personaje).toBe('object');
      expect(typeof body.puntajes.personaje1.puntaje).toBe('number');
      expect(typeof body.puntajes.personaje2.personaje).toBe('object');
      expect(typeof body.puntajes.personaje2.puntaje).toBe('number');

      // resumen is string
      expect(typeof body.resumen).toBe('string');
      expect(body.resumen.length).toBeGreaterThan(0);
    });
  });

  // --- Verificar que el ganador tiene el puntaje más alto ---

  describe('POST /api/batallas - winner has higher score', () => {
    it('should declare the personaje with higher score as winner', async () => {
      const res = await request(app)
        .post('/api/batallas')
        .send({ personaje1Id, personaje2Id });

      expect(res.status).toBe(200);

      const { ganador, empate, puntajes } = res.body;
      const p1Puntaje = puntajes.personaje1.puntaje;
      const p2Puntaje = puntajes.personaje2.puntaje;

      if (p1Puntaje === p2Puntaje) {
        expect(empate).toBe(true);
        expect(ganador).toBeNull();
      } else if (p1Puntaje > p2Puntaje) {
        expect(empate).toBe(false);
        expect(ganador.id).toBe(puntajes.personaje1.personaje.id);
      } else {
        expect(empate).toBe(false);
        expect(ganador.id).toBe(puntajes.personaje2.personaje.id);
      }
    });
  });
});
