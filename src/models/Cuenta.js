'use strict';
const v = require('./validadores');

class Cuenta {
  #id; #correo; #nombre; #passwordHash; #verificada;

  constructor({ id, correo, nombre, passwordHash = null, verificada = false }) {
    this.#id = id;
    this.correo = correo;
    this.#nombre = nombre;
    this.#passwordHash = passwordHash;
    this.#verificada = Boolean(verificada);
  }

  static desdeFila(fila) {
    return fila
      ? new Cuenta({ id: fila.id, correo: fila.correo, nombre: fila.nombre, passwordHash: fila.password_hash, verificada: fila.verificada })
      : null;
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = v.correo(valor); }
  get nombre() { return this.#nombre; }
  get passwordHash() { return this.#passwordHash; }
  get verificada() { return this.#verificada; }

  /** Nunca incluye el hash de la contraseña. */
  toJSON() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, verificada: this.#verificada };
  }
}

module.exports = Cuenta;
