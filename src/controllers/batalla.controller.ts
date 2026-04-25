import { Request, Response, NextFunction } from 'express';
import { BatallaService } from '../services/batalla.service';

export class BatallaController {
  constructor(private service: BatallaService) {}

  async simular(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { personaje1Id, personaje2Id } = req.body;
      const resultado = await this.service.simularBatalla({ personaje1Id, personaje2Id });
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  }
}
