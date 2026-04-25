// Feature: rpg-battle-api, Property 2: Fórmula de cálculo de puntaje de combate

import * as fc from 'fast-check';
import { BatallaService } from './batalla.service';
import { PersonajeService } from './personaje.service';
import { Personaje } from '../models/personaje.model';

const personajeArb = fc.record({
  id: fc.uuid(),
  nombre: fc.string({ minLength: 1 }),
  colorDePiel: fc.string(),
  raza: fc.string({ minLength: 1 }),
  fuerza: fc.integer({ min: 1, max: 100 }),
  agilidad: fc.integer({ min: 1, max: 100 }),
  magia: fc.integer({ min: 1, max: 100 }),
  conocimiento: fc.integer({ min: 1, max: 100 }),
});

describe('BatallaService - Property Tests', () => {
  const service = new BatallaService({} as PersonajeService);

  // **Validates: Requirements 6.2, 6.3, 6.4, 6.5**
  it('Property 2: calcularPuntaje matches the expected formula for all valid stats', () => {
    fc.assert(
      fc.property(personajeArb, (personaje: Personaje) => {
        const resultado = service.calcularPuntaje(personaje);
        const esperado =
          personaje.fuerza * 0.4 +
          personaje.agilidad * 0.25 +
          personaje.magia * 0.2 +
          personaje.conocimiento * 0.15;
        expect(resultado).toBeCloseTo(esperado, 10);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: rpg-battle-api, Property 3: Determinación del ganador de batalla

describe('BatallaService - Property 3: Determinación del ganador de batalla', () => {
  // **Validates: Requirements 6.1, 6.6, 6.7**
  it('Property 3: the character with the higher score wins, or a tie is declared when scores are equal', async () => {
    await fc.assert(
      fc.asyncProperty(
        personajeArb,
        personajeArb.filter((p2) => true),
        async (p1: Personaje, p2Raw: Personaje) => {
          // Ensure distinct IDs
          const p2: Personaje = { ...p2Raw, id: p2Raw.id === p1.id ? p2Raw.id + '-alt' : p2Raw.id };

          const mockPersonajeService = {
            obtenerPorId: jest.fn(async (id: string) => {
              if (id === p1.id) return p1;
              if (id === p2.id) return p2;
              throw new Error('not found');
            }),
          } as unknown as PersonajeService;

          const service = new BatallaService(mockPersonajeService);
          const resultado = await service.simularBatalla({
            personaje1Id: p1.id,
            personaje2Id: p2.id,
          });

          const puntaje1 =
            p1.fuerza * 0.4 +
            p1.agilidad * 0.25 +
            p1.magia * 0.2 +
            p1.conocimiento * 0.15;
          const puntaje2 =
            p2.fuerza * 0.4 +
            p2.agilidad * 0.25 +
            p2.magia * 0.2 +
            p2.conocimiento * 0.15;

          if (puntaje1 > puntaje2) {
            expect(resultado.ganador).toEqual(p1);
            expect(resultado.empate).toBe(false);
          } else if (puntaje2 > puntaje1) {
            expect(resultado.ganador).toEqual(p2);
            expect(resultado.empate).toBe(false);
          } else {
            expect(resultado.ganador).toBeNull();
            expect(resultado.empate).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
