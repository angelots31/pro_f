'use strict';
const AppError = require('../utils/AppError');
const env = require('../config/env');
const logger = require('../utils/logger');
const cuentas = require('../repositories/cuentaRepository');

/** Base de las estrategias OAuth 2.0 (Authorization Code). */
class OAuthStrategy {
  #nombre; #config;

  constructor(nombre, config) {
    this.#nombre = nombre;
    this.#config = config;
  }

  get nombre() { return this.#nombre; }
  get config() { return this.#config; }
  get redirectUri() { return `${env.publicUrl}/api/auth/${this.#nombre}/callback`; }

  comprobarConfiguracion() {
    if (!this.#config.clientId || !this.#config.clientSecret) {
      throw new AppError(503, `El ingreso con ${this.#nombre} no está configurado`);
    }
  }

  async pedirJson(url, opciones = {}) {
    try {
      const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(15000) });
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status} ${JSON.stringify(datos.error || '')}`);
      }
      return datos;
    } catch (error) {
      logger.error(`OAuth ${this.#nombre}`, error);
      throw new AppError(502, `No fue posible completar el ingreso con ${this.#nombre}`);
    }
  }

  async autenticar({ code }) {
    this.comprobarConfiguracion();
    const accessToken = await this.obtenerAccessToken(code);
    const perfil = await this.obtenerPerfil(accessToken);
    return cuentas.vincularIdentidad(perfil);
  }
}

module.exports = OAuthStrategy;
