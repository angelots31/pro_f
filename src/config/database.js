'use strict';
const postgres = require('postgres');
const env = require('./env');

/** Patrón Singleton: un único pool de conexiones para todo el servicio. */
class Database {
  static #instancia = null;

  static obtenerConexion() {
    if (!Database.#instancia) {
      Database.#instancia = postgres(env.databaseUrl, {
        ssl: env.databaseSsl ? 'require' : false,
        prepare: false,
        max: 5,
        idle_timeout: 20,
        connect_timeout: 15,
      });
    }
    return Database.#instancia;
  }
}

module.exports = Database;
