'use strict';
// Patrón Observer: los suscriptores reaccionan a eventos sin que el emisor los conozca.
const logger = require('../utils/logger');

class EventBus {
  #observadores = new Map();

  suscribir(evento, observador) {
    const lista = this.#observadores.get(evento) || [];
    this.#observadores.set(evento, [...lista, observador]);
  }

  /** Devuelve true si todos los observadores terminaron bien. Nunca lanza. */
  async publicar(evento, datos) {
    const lista = this.#observadores.get(evento) || [];
    const resultados = await Promise.allSettled(lista.map(async (observador) => observador(datos)));
    resultados
      .filter((r) => r.status === 'rejected')
      .forEach((r) => logger.error(`Falló un observador de "${evento}"`, r.reason?.text || r.reason));
    return resultados.every((r) => r.status === 'fulfilled');
  }
}

module.exports = new EventBus();
