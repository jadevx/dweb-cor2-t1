import { Request, Response, NextFunction } from 'express';
import { PersonajeService } from '../services/personaje.service';

export class PersonajeController {
  constructor(private service: PersonajeService) {}

  async crear(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const personaje = await this.service.crearPersonaje(req.body);
      res.status(201).json(personaje);
    } catch (error) {
      next(error);
    }
  }

  async obtenerTodos(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const personajes = await this.service.obtenerTodos();
      res.status(200).json(personajes);
    } catch (error) {
      next(error);
    }
  }

  async obtenerPorId(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const personaje = await this.service.obtenerPorId(id);
      res.status(200).json(personaje);
    } catch (error) {
      next(error);
    }
  }

  async actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const personaje = await this.service.actualizarPersonaje(id, req.body);
      res.status(200).json(personaje);
    } catch (error) {
      next(error);
    }
  }

  async eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await this.service.eliminarPersonaje(id);
      res.status(200).json({ mensaje: 'Personaje eliminado exitosamente' });
    } catch (error) {
      next(error);
    }
  }
}
