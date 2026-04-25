import { BatallaService } from './batalla.service';
import { PersonajeService } from './personaje.service';
import { Personaje } from '../models/personaje.model';
import { ValidationError, NotFoundError } from '../errors/app-error';

const mockPersonaje1: Personaje = {
  id: 'id-1',
  nombre: 'Gandalf',
  colorDePiel: 'blanco',
  raza: 'Mago',
  fuerza: 30,
  agilidad: 40,
  magia: 95,
  conocimiento: 90,
};

const mockPersonaje2: Personaje = {
  id: 'id-2',
  nombre: 'Aragorn',
  colorDePiel: 'moreno',
  raza: 'Humano',
  fuerza: 85,
  agilidad: 70,
  magia: 10,
  conocimiento: 50,
};

function crearServicio(personajes: Personaje[] = [mockPersonaje1, mockPersonaje2]) {
  const personajeService = {
    obtenerPorId: jest.fn(async (id: string) => {
      const p = personajes.find((p) => p.id === id);
      if (!p) throw new NotFoundError(`Personaje con id ${id} no encontrado`);
      return p;
    }),
  } as unknown as PersonajeService;

  return { service: new BatallaService(personajeService), personajeService };
}

describe('BatallaService', () => {
  describe('calcularPuntaje', () => {
    it('debe calcular el puntaje con la fórmula correcta', () => {
      const { service } = crearServicio();
      const puntaje = service.calcularPuntaje(mockPersonaje1);
      const esperado = 30 * 0.4 + 40 * 0.25 + 95 * 0.2 + 90 * 0.15;
      expect(puntaje).toBe(esperado);
    });

    it('debe calcular puntaje para estadísticas mínimas (todas 1)', () => {
      const { service } = crearServicio();
      const personaje: Personaje = {
        id: 'min', nombre: 'Min', colorDePiel: '', raza: 'Test',
        fuerza: 1, agilidad: 1, magia: 1, conocimiento: 1,
      };
      expect(service.calcularPuntaje(personaje)).toBe(1 * 0.4 + 1 * 0.25 + 1 * 0.2 + 1 * 0.15);
    });

    it('debe calcular puntaje para estadísticas máximas (todas 100)', () => {
      const { service } = crearServicio();
      const personaje: Personaje = {
        id: 'max', nombre: 'Max', colorDePiel: '', raza: 'Test',
        fuerza: 100, agilidad: 100, magia: 100, conocimiento: 100,
      };
      expect(service.calcularPuntaje(personaje)).toBe(100);
    });
  });

  describe('simularBatalla', () => {
    it('debe determinar el ganador correctamente', async () => {
      const { service } = crearServicio();
      const resultado = await service.simularBatalla({
        personaje1Id: 'id-1',
        personaje2Id: 'id-2',
      });

      const puntaje1 = service.calcularPuntaje(mockPersonaje1);
      const puntaje2 = service.calcularPuntaje(mockPersonaje2);

      expect(resultado.puntajes.personaje1.puntaje).toBe(puntaje1);
      expect(resultado.puntajes.personaje2.puntaje).toBe(puntaje2);
      expect(resultado.empate).toBe(false);
      expect(resultado.ganador).toBeDefined();
      expect(resultado.resumen).toBeTruthy();
    });

    it('debe declarar empate cuando los puntajes son iguales', async () => {
      const p1: Personaje = { id: 'a', nombre: 'A', colorDePiel: '', raza: 'R', fuerza: 50, agilidad: 50, magia: 50, conocimiento: 50 };
      const p2: Personaje = { id: 'b', nombre: 'B', colorDePiel: '', raza: 'R', fuerza: 50, agilidad: 50, magia: 50, conocimiento: 50 };
      const { service } = crearServicio([p1, p2]);

      const resultado = await service.simularBatalla({ personaje1Id: 'a', personaje2Id: 'b' });

      expect(resultado.empate).toBe(true);
      expect(resultado.ganador).toBeNull();
      expect(resultado.resumen).toContain('empate');
    });

    it('debe lanzar ValidationError si ambos IDs son iguales', async () => {
      const { service } = crearServicio();
      await expect(
        service.simularBatalla({ personaje1Id: 'id-1', personaje2Id: 'id-1' })
      ).rejects.toThrow(ValidationError);
    });

    it('debe lanzar NotFoundError si un personaje no existe', async () => {
      const { service } = crearServicio();
      await expect(
        service.simularBatalla({ personaje1Id: 'id-1', personaje2Id: 'no-existe' })
      ).rejects.toThrow(NotFoundError);
    });

    it('debe incluir los personajes en los puntajes del resultado', async () => {
      const { service } = crearServicio();
      const resultado = await service.simularBatalla({ personaje1Id: 'id-1', personaje2Id: 'id-2' });

      expect(resultado.puntajes.personaje1.personaje).toEqual(mockPersonaje1);
      expect(resultado.puntajes.personaje2.personaje).toEqual(mockPersonaje2);
    });
  });
});
