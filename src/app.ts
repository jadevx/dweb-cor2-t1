import express from 'express';
import path from 'path';
import { Personaje } from './models/personaje.model';
import { JsonStorageService } from './storage/json-storage.service';
import { PersonajeRepository } from './repositories/personaje.repository';
import { PersonajeService } from './services/personaje.service';
import { BatallaService } from './services/batalla.service';
import { PersonajeController } from './controllers/personaje.controller';
import { BatallaController } from './controllers/batalla.controller';
import { createPersonajeRouter } from './routes/personaje.routes';
import { createBatallaRouter } from './routes/batalla.routes';
import { errorHandler } from './middleware/error.middleware';

export function createApp(dataFilePath?: string): express.Application {
  const filePath = dataFilePath ?? path.join(__dirname, '../data/personajes.json');

  const storage = new JsonStorageService<Personaje>(filePath);
  const repository = new PersonajeRepository(storage);
  const personajeService = new PersonajeService(repository);
  const batallaService = new BatallaService(personajeService);
  const personajeController = new PersonajeController(personajeService);
  const batallaController = new BatallaController(batallaService);

  const app = express();

  app.use(express.json());

  app.use('/api/personajes', createPersonajeRouter(personajeController));
  app.use('/api/batallas', createBatallaRouter(batallaController));

  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
