import { Request, Response, NextFunction } from 'express';
import { BatallaController } from './batalla.controller';
import { BatallaService } from '../services/batalla.service';
import { ResultadoBatalla } from '../models/batalla.model';
import { Personaje } from '../models/personaje.model';

function mockReqResNext(overrides: { body?: unknown } = {}) {
  const req = { body: overrides.body ?? {} } as unknown as Request;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  const next = jest.fn() as NextFunction;
  return { req, res, next };
}

const personaje1: Personaje = {
  id: 'id-1',
  nombre: 'Gandalf',
  colorDePiel: 'blanco',
  raza: 'Mago',
  fuerza: 30,
  agilidad: 40,
  magia: 95,
  conocimiento: 90,
};

const personaje2: Personaje = {
  id: 'id-2',
  nombre: 'Aragorn',
  colorDePiel: 'claro',
  raza: 'Humano',
  fuerza: 90,
  agilidad: 80,
  magia: 10,
  conocimiento: 50,
};

const sampleResultado: ResultadoBatalla = {
  ganador: personaje1,
  empate: false,
  puntajes: {
    personaje1: { personaje: personaje1, puntaje: 45.5 },
    personaje2: { personaje: personaje2, puntaje: 43.5 },
  },
  resumen: 'Gandalf ganó la batalla con un puntaje de 45.5 contra 43.5',
};

describe('BatallaController', () => {
  let service: jest.Mocked<BatallaService>;
  let controller: BatallaController;

  beforeEach(() => {
    service = {
      simularBatalla: jest.fn(),
      calcularPuntaje: jest.fn(),
    } as unknown as jest.Mocked<BatallaService>;
    controller = new BatallaController(service);
  });

  describe('simular', () => {
    it('should respond with 200 and the battle result', async () => {
      service.simularBatalla.mockResolvedValue(sampleResultado);
      const body = { personaje1Id: 'id-1', personaje2Id: 'id-2' };
      const { req, res, next } = mockReqResNext({ body });

      await controller.simular(req, res, next);

      expect(service.simularBatalla).toHaveBeenCalledWith({
        personaje1Id: 'id-1',
        personaje2Id: 'id-2',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(sampleResultado);
      expect(next).not.toHaveBeenCalled();
    });

    it('should delegate errors to next', async () => {
      const error = new Error('not found');
      service.simularBatalla.mockRejectedValue(error);
      const body = { personaje1Id: 'id-1', personaje2Id: 'missing' };
      const { req, res, next } = mockReqResNext({ body });

      await controller.simular(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
