import { Router } from 'express';
import { BatallaController } from '../controllers/batalla.controller';

export function createBatallaRouter(controller: BatallaController): Router {
  const router = Router();

  router.post('/', (req, res, next) => controller.simular(req, res, next));

  return router;
}
