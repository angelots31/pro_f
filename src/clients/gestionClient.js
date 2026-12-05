'use strict';
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

/** Cliente HTTP base del microservicio de gestión. */
class GestionHttpClient {
  async obtenerPersonas(token) {
    let respuesta;
    try {
      respuesta = await fetch(`${env.gestionUrl}/api/usuarios`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(env.gestionTimeoutMs),
      });
    } catch (error) {
      logger.error('Gestión de personal no responde', error);
      throw new AppError(503, 'El servicio de gestión de personal no responde. Intente en un minuto');
    }
    if (respuesta.status === 401) throw new AppError(401, 'Gestión de personal rechazó el token');
    if (!respuesta.ok) {
      const estado = respuesta.status === 503 ? 503 : 502;
      throw new AppError(estado, `El servicio de gestión de personal respondió con error ${respuesta.status}`);
    }
    try {
      const datos = await respuesta.json();
      if (!Array.isArray(datos)) throw new Error('La respuesta no es una lista');
      return datos;
    } catch (error) {
      logger.error('Respuesta inválida de gestión', error);
      throw new AppError(502, 'El servicio de gestión de personal entregó una respuesta inválida');
    }
  }
}

/** Patrón Decorator: agrega comportamiento sin cambiar la interfaz del cliente. */
class ClienteDecorator {
  #cliente;

  constructor(cliente) {
    this.#cliente = cliente;
  }

  obtenerPersonas(token) {
    return this.#cliente.obtenerPersonas(token);
  }
}

class ConReintentos extends ClienteDecorator {
  #intentos; #esperaMs;

  constructor(cliente, intentos = 2, esperaMs = 3000) {
    super(cliente);
    this.#intentos = intentos;
    this.#esperaMs = esperaMs;
  }

  async obtenerPersonas(token) {
    for (let intento = 1; ; intento += 1) {
      try {
        return await super.obtenerPersonas(token);
      } catch (error) {
        if (intento >= this.#intentos || ![502, 503].includes(error.status)) throw error;
        logger.info(`Reintentando consulta a gestión (${intento + 1}/${this.#intentos})`);
        await new Promise((resolver) => setTimeout(resolver, this.#esperaMs));
      }
    }
  }
}

class ConTiempos extends ClienteDecorator {
  async obtenerPersonas(token) {
    const inicio = Date.now();
    try {
      return await super.obtenerPersonas(token);
    } finally {
      logger.info(`Consulta a gestión: ${Date.now() - inicio} ms`);
    }
  }
}

module.exports = new ConTiempos(new ConReintentos(new GestionHttpClient()));
