import request from 'supertest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createApp } from '../app';
import type { Application } from 'express';

describe('Integration: /api/personajes', () => {
  let app: Application;
  let tmpFile: string;

  beforeAll(() => {
    tmpFile = path.join(os.tmpdir(), `personajes-test-${Date.now()}.json`);
    app = createApp(tmpFile);
  });

  afterAll(() => {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  });

  // --- POST /api/personajes ---

  describe('POST /api/personajes', () => {
    it('should create a personaje and return 201 with id', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Aragorn', raza: 'Humano', colorDePiel: 'claro', fuerza: 80, agilidad: 70, magia: 20, conocimiento: 50 });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(typeof res.body.id).toBe('string');
      expect(res.body.nombre).toBe('Aragorn');
      expect(res.body.raza).toBe('Humano');
    });

    it('should return 400 when nombre is missing', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .send({ raza: 'Elfo' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });

    it('should return 400 when raza is missing', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Legolas' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });

    it('should return 400 when a stat is out of range', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Sauron', raza: 'Maia', fuerza: 200 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should assign default stats of 10 when stats are omitted', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Frodo', raza: 'Hobbit' });

      expect(res.status).toBe(201);
      expect(res.body.fuerza).toBe(10);
      expect(res.body.agilidad).toBe(10);
      expect(res.body.magia).toBe(10);
      expect(res.body.conocimiento).toBe(10);
    });
  });

  // --- GET /api/personajes ---

  describe('GET /api/personajes', () => {
    it('should return 200 with an array of personajes', async () => {
      const res = await request(app).get('/api/personajes');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/personajes (empty store)', () => {
    it('should return 200 with empty array when no personajes exist', async () => {
      const emptyFile = path.join(os.tmpdir(), `personajes-empty-${Date.now()}.json`);
      const emptyApp = createApp(emptyFile);

      try {
        const res = await request(emptyApp).get('/api/personajes');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
      } finally {
        if (fs.existsSync(emptyFile)) fs.unlinkSync(emptyFile);
      }
    });
  });

  // --- GET /api/personajes/:id ---

  describe('GET /api/personajes/:id', () => {
    it('should return 200 with the personaje for a valid id', async () => {
      const createRes = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Gimli', raza: 'Enano' });

      const id = createRes.body.id;
      const res = await request(app).get(`/api/personajes/${id}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(id);
      expect(res.body.nombre).toBe('Gimli');
    });

    it('should return 404 for a non-existent id', async () => {
      const res = await request(app).get('/api/personajes/non-existent-id');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  // --- PUT /api/personajes/:id ---

  describe('PUT /api/personajes/:id', () => {
    it('should return 200 with the updated personaje', async () => {
      const createRes = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Boromir', raza: 'Humano' });

      const id = createRes.body.id;
      const res = await request(app)
        .put(`/api/personajes/${id}`)
        .send({ nombre: 'Boromir el Valiente', fuerza: 90 });

      expect(res.status).toBe(200);
      expect(res.body.nombre).toBe('Boromir el Valiente');
      expect(res.body.fuerza).toBe(90);
      expect(res.body.id).toBe(id);
    });

    it('should return 404 for a non-existent id', async () => {
      const res = await request(app)
        .put('/api/personajes/non-existent-id')
        .send({ nombre: 'Nadie' });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 400 when a stat is out of range', async () => {
      const createRes = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Faramir', raza: 'Humano' });

      const id = createRes.body.id;
      const res = await request(app)
        .put(`/api/personajes/${id}`)
        .send({ magia: 0 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });

  // --- DELETE /api/personajes/:id ---

  describe('DELETE /api/personajes/:id', () => {
    it('should return 200 when deleting an existing personaje', async () => {
      const createRes = await request(app)
        .post('/api/personajes')
        .send({ nombre: 'Saruman', raza: 'Mago' });

      const id = createRes.body.id;
      const res = await request(app).delete(`/api/personajes/${id}`);

      expect(res.status).toBe(200);

      // Verify it's actually gone
      const getRes = await request(app).get(`/api/personajes/${id}`);
      expect(getRes.status).toBe(404);
    });

    it('should return 404 for a non-existent id', async () => {
      const res = await request(app).delete('/api/personajes/non-existent-id');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  // --- Malformed JSON ---

  describe('POST /api/personajes with malformed JSON', () => {
    it('should return 400 for malformed JSON body', async () => {
      const res = await request(app)
        .post('/api/personajes')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }');

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });
});
