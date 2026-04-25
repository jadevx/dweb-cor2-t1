import { Router } from 'express';
import { PersonajeController } from '../controllers/personaje.controller';

export function createPersonajeRouter(controller: PersonajeController): Router {
  const router = Router();

  router.get('/', (req, res, next) => controller.obtenerTodos(req, res, next));
  router.get('/:id', (req, res, next) => controller.obtenerPorId(req, res, next));
  router.post('/', (req, res, next) => controller.crear(req, res, next));
  router.put('/:id', (req, res, next) => controller.actualizar(req, res, next));
  router.delete('/:id', (req, res, next) => controller.eliminar(req, res, next));

  return router;
}
