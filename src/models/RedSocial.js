'use strict';
const v = require('./validadores');

class RedSocial {
  #id; #nombre;

  constructor({ id, nombre }) {
    this.#id = id;
    this.nombre = nombre;
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = v.texto(valor, 'nombre', 45); }

  toJSON() { return { id: this.#id, nombre: this.#nombre }; }
}

module.exports = RedSocial;
