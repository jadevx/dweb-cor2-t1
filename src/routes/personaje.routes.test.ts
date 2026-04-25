import { createPersonajeRouter } from './personaje.routes';
import { PersonajeController } from '../controllers/personaje.controller';
import { Request, Response, NextFunction } from 'express';

describe('createPersonajeRouter', () => {
  const mockController = {
    obtenerTodos: jest.fn(),
    obtenerPorId: jest.fn(),
    crear: jest.fn(),
    actualizar: jest.fn(),
    eliminar: jest.fn(),
  } as unknown as PersonajeController;

  it('should return a router with all CRUD routes', () => {
    const router = createPersonajeRouter(mockController);
    expect(router).toBeDefined();

    const routes = (router as any).stack
      .filter((layer: any) => layer.route)
      .map((layer: any) => ({
        path: layer.route.path,
        method: Object.keys(layer.route.methods)[0],
      }));

    expect(routes).toEqual(
      expect.arrayContaining([
        { path: '/', method: 'get' },
        { path: '/:id', method: 'get' },
        { path: '/', method: 'post' },
        { path: '/:id', method: 'put' },
        { path: '/:id', method: 'delete' },
      ])
    );
    expect(routes).toHaveLength(5);
  });

  it('should delegate GET / to controller.obtenerTodos', async () => {
    const router = createPersonajeRouter(mockController);
    const getRoot = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/' && layer.route.methods.get
    );
    const handler = getRoot.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.obtenerTodos).toHaveBeenCalledWith(req, res, next);
  });

  it('should delegate GET /:id to controller.obtenerPorId', async () => {
    const router = createPersonajeRouter(mockController);
    const getById = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/:id' && layer.route.methods.get
    );
    const handler = getById.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.obtenerPorId).toHaveBeenCalledWith(req, res, next);
  });

  it('should delegate POST / to controller.crear', async () => {
    const router = createPersonajeRouter(mockController);
    const postRoot = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/' && layer.route.methods.post
    );
    const handler = postRoot.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.crear).toHaveBeenCalledWith(req, res, next);
  });

  it('should delegate PUT /:id to controller.actualizar', async () => {
    const router = createPersonajeRouter(mockController);
    const putById = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/:id' && layer.route.methods.put
    );
    const handler = putById.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.actualizar).toHaveBeenCalledWith(req, res, next);
  });

  it('should delegate DELETE /:id to controller.eliminar', async () => {
    const router = createPersonajeRouter(mockController);
    const deleteById = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/:id' && layer.route.methods.delete
    );
    const handler = deleteById.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.eliminar).toHaveBeenCalledWith(req, res, next);
  });
});
