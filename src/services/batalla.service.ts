import { Personaje } from '../models/personaje.model';
import { ResultadoBatalla, SolicitudBatalla } from '../models/batalla.model';
import { PersonajeService } from './personaje.service';
import { ValidationError } from '../errors/app-error';

export class BatallaService {
  constructor(private personajeService: PersonajeService) {}

  calcularPuntaje(personaje: Personaje): number {
    return (
      personaje.fuerza * 0.4 +
      personaje.agilidad * 0.25 +
      personaje.magia * 0.2 +
      personaje.conocimiento * 0.15
    );
  }

  async simularBatalla(solicitud: SolicitudBatalla): Promise<ResultadoBatalla> {
    if (solicitud.personaje1Id === solicitud.personaje2Id) {
      throw new ValidationError('Un personaje no puede batallar contra sí mismo');
    }

    const personaje1 = await this.personajeService.obtenerPorId(solicitud.personaje1Id);
    const personaje2 = await this.personajeService.obtenerPorId(solicitud.personaje2Id);

    const puntaje1 = this.calcularPuntaje(personaje1);
    const puntaje2 = this.calcularPuntaje(personaje2);

    const empate = puntaje1 === puntaje2;
    const ganador = empate ? null : puntaje1 > puntaje2 ? personaje1 : personaje2;

    const resumen = empate
      ? `La batalla entre ${personaje1.nombre} y ${personaje2.nombre} terminó en empate con un puntaje de ${puntaje1}`
      : `${ganador!.nombre} ganó la batalla con un puntaje de ${Math.max(puntaje1, puntaje2)} contra ${Math.min(puntaje1, puntaje2)}`;

    return {
      ganador,
      empate,
      puntajes: {
        personaje1: { personaje: personaje1, puntaje: puntaje1 },
        personaje2: { personaje: personaje2, puntaje: puntaje2 },
      },
      resumen,
    };
  }
}
