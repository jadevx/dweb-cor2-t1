import { Request, Response, NextFunction } from 'express';
import { PersonajeController } from './personaje.controller';
import { PersonajeService } from '../services/personaje.service';
import { Personaje } from '../models/personaje.model';

function mockReqResNext(overrides: { params?: Record<string, string>; body?: unknown } = {}) {
  const req = { params: overrides.params ?? {}, body: overrides.body ?? {} } as unknown as Request;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  const next = jest.fn() as NextFunction;
  return { req, res, next };
}

const samplePersonaje: Personaje = {
  id: 'abc-123',
  nombre: 'Gandalf',
  colorDePiel: 'blanco',
  raza: 'Mago',
  fuerza: 30,
  agilidad: 40,
  magia: 95,
  conocimiento: 90,
};

describe('PersonajeController', () => {
  let service: jest.Mocked<PersonajeService>;
  let controller: PersonajeController;

  beforeEach(() => {
    service = {
      crearPersonaje: jest.fn(),
      obtenerTodos: jest.fn(),
      obtenerPorId: jest.fn(),
      actualizarPersonaje: jest.fn(),
      eliminarPersonaje: jest.fn(),
    } as unknown as jest.Mocked<PersonajeService>;
    controller = new PersonajeController(service);
  });

  describe('crear', () => {
    it('should respond with 201 and the created personaje', async () => {
      service.crearPersonaje.mockResolvedValue(samplePersonaje);
      const { req, res, next } = mockReqResNext({ body: { nombre: 'Gandalf', raza: 'Mago' } });

      await controller.crear(req, res, next);

      expect(service.crearPersonaje).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(samplePersonaje);
      expect(next).not.toHaveBeenCalled();
    });

    it('should delegate errors to next', async () => {
      const error = new Error('validation failed');
      service.crearPersonaje.mockRejectedValue(error);
      const { req, res, next } = mockReqResNext();

      await controller.crear(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('obtenerTodos', () => {
    it('should respond with 200 and array of personajes', async () => {
      service.obtenerTodos.mockResolvedValue([samplePersonaje]);
      const { req, res, next } = mockReqResNext();

      await controller.obtenerTodos(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([samplePersonaje]);
    });

    it('should respond with 200 and empty array when none exist', async () => {
      service.obtenerTodos.mockResolvedValue([]);
      const { req, res, next } = mockReqResNext();

      await controller.obtenerTodos(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  describe('obtenerPorId', () => {
    it('should respond with 200 and the personaje', async () => {
      service.obtenerPorId.mockResolvedValue(samplePersonaje);
      const { req, res, next } = mockReqResNext({ params: { id: 'abc-123' } });

      await controller.obtenerPorId(req, res, next);

      expect(service.obtenerPorId).toHaveBeenCalledWith('abc-123');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(samplePersonaje);
    });

    it('should delegate not-found errors to next', async () => {
      const error = new Error('not found');
      service.obtenerPorId.mockRejectedValue(error);
      const { req, res, next } = mockReqResNext({ params: { id: 'missing' } });

      await controller.obtenerPorId(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('actualizar', () => {
    it('should respond with 200 and the updated personaje', async () => {
      const updated = { ...samplePersonaje, nombre: 'Gandalf el Blanco' };
      service.actualizarPersonaje.mockResolvedValue(updated);
      const { req, res, next } = mockReqResNext({
        params: { id: 'abc-123' },
        body: { nombre: 'Gandalf el Blanco' },
      });

      await controller.actualizar(req, res, next);

      expect(service.actualizarPersonaje).toHaveBeenCalledWith('abc-123', req.body);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it('should delegate errors to next', async () => {
      const error = new Error('not found');
      service.actualizarPersonaje.mockRejectedValue(error);
      const { req, res, next } = mockReqResNext({ params: { id: 'x' }, body: {} });

      await controller.actualizar(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('eliminar', () => {
    it('should respond with 200 and confirmation message', async () => {
      service.eliminarPersonaje.mockResolvedValue(undefined);
      const { req, res, next } = mockReqResNext({ params: { id: 'abc-123' } });

      await controller.eliminar(req, res, next);

      expect(service.eliminarPersonaje).toHaveBeenCalledWith('abc-123');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ mensaje: 'Personaje eliminado exitosamente' });
    });

    it('should delegate errors to next', async () => {
      const error = new Error('not found');
      service.eliminarPersonaje.mockRejectedValue(error);
      const { req, res, next } = mockReqResNext({ params: { id: 'x' } });

      await controller.eliminar(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
