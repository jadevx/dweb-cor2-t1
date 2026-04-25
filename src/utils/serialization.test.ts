import * as fc from 'fast-check';
import {
  serializarPersonaje,
  deserializarPersonaje,
  serializarPersonajes,
  deserializarPersonajes,
} from './serialization';
import { Personaje } from '../models/personaje.model';

// Generador de Personaje válido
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

// Feature: rpg-battle-api, Property 1: Ida y vuelta de serialización
// **Validates: Requirements 8.1, 8.2, 8.3**
describe('Serialización - Property Tests', () => {
  it('serializar y deserializar un Personaje produce un objeto equivalente al original', () => {
    fc.assert(
      fc.property(personajeArb, (personaje: Personaje) => {
        const json = serializarPersonaje(personaje);
        const resultado = deserializarPersonaje(json);
        expect(resultado).toEqual(personaje);
      }),
      { numRuns: 100 }
    );
  });

  it('serializar y deserializar un arreglo de Personajes produce un arreglo equivalente al original', () => {
    fc.assert(
      fc.property(fc.array(personajeArb), (personajes: Personaje[]) => {
        const json = serializarPersonajes(personajes);
        const resultado = deserializarPersonajes(json);
        expect(resultado).toEqual(personajes);
      }),
      { numRuns: 100 }
    );
  });

  it('serializar un Personaje produce JSON válido', () => {
    fc.assert(
      fc.property(personajeArb, (personaje: Personaje) => {
        const json = serializarPersonaje(personaje);
        expect(() => JSON.parse(json)).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });
});
