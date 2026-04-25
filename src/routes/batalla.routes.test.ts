import { createBatallaRouter } from './batalla.routes';
import { BatallaController } from '../controllers/batalla.controller';
import { Request, Response, NextFunction } from 'express';

describe('createBatallaRouter', () => {
  const mockController = {
    simular: jest.fn(),
  } as unknown as BatallaController;

  it('should return a router with POST / route', () => {
    const router = createBatallaRouter(mockController);
    expect(router).toBeDefined();

    const routes = (router as any).stack
      .filter((layer: any) => layer.route)
      .map((layer: any) => ({
        path: layer.route.path,
        method: Object.keys(layer.route.methods)[0],
      }));

    expect(routes).toEqual([{ path: '/', method: 'post' }]);
    expect(routes).toHaveLength(1);
  });

  it('should delegate POST / to controller.simular', async () => {
    const router = createBatallaRouter(mockController);
    const postRoot = (router as any).stack.find(
      (layer: any) => layer.route?.path === '/' && layer.route.methods.post
    );
    const handler = postRoot.route.stack[0].handle;

    const req = {} as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    await handler(req, res, next);
    expect(mockController.simular).toHaveBeenCalledWith(req, res, next);
  });
});
