import { Personaje } from './personaje.model';

export interface ResultadoBatalla {
  ganador: Personaje | null;
  empate: boolean;
  puntajes: {
    personaje1: { personaje: Personaje; puntaje: number };
    personaje2: { personaje: Personaje; puntaje: number };
  };
  resumen: string;
}

export interface SolicitudBatalla {
  personaje1Id: string;
  personaje2Id: string;
}
