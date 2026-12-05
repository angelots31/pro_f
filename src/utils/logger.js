'use strict';

/** Patrón Singleton: registro de eventos compartido. */
class Logger {
  static #instancia = null;

  static obtener() {
    if (!Logger.#instancia) Logger.#instancia = new Logger();
    return Logger.#instancia;
  }

  info(mensaje) {
    console.log(`${new Date().toISOString()} INFO  ${mensaje}`);
  }

  error(mensaje, error) {
    console.error(`${new Date().toISOString()} ERROR ${mensaje}`, error?.stack || error || '');
  }
}

module.exports = Logger.obtener();
