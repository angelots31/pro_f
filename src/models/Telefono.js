'use strict';
const v = require('./validadores');

const TIPOS = Object.freeze(['Celular', 'Fijo', 'Trabajo', 'Otro']);

class Telefono {
  #id; #numero; #tipo; #activo; #usuarioId;

  constructor({ id, numero, tipo, activo = true, usuarioId }) {
    this.#id = id;
    v.validarTodo([
      () => { this.numero = numero; },
      () => { this.tipo = tipo; },
      () => { this.activo = activo; },
      () => { this.#usuarioId = v.id(usuarioId, 'usuarioId'); },
    ]);
  }

  static desdeFila(fila) {
    return new Telefono({ id: fila.id, numero: fila.numero, tipo: fila.tipo, activo: fila.activo, usuarioId: fila.usuario_id });
  }

  get id() { return this.#id; }
  get usuarioId() { return this.#usuarioId; }
  get numero() { return this.#numero; }
  set numero(valor) {
    if (typeof valor !== 'string' || !/^\+?\d{7,15}$/.test(valor.trim())) {
      throw v.invalido('numero', 'Entre 7 y 15 dígitos, con + inicial opcional');
    }
    this.#numero = valor.trim();
  }
  get tipo() { return this.#tipo; }
  set tipo(valor) {
    if (!TIPOS.includes(valor)) throw v.invalido('tipo', `Debe ser uno de: ${TIPOS.join(', ')}`);
    this.#tipo = valor;
  }
  get activo() { return this.#activo; }
  set activo(valor) {
    if (typeof valor !== 'boolean') throw v.invalido('activo', 'Debe ser true o false');
    this.#activo = valor;
  }

  toJSON() {
    return { id: this.#id, numero: this.#numero, tipo: this.#tipo, activo: this.#activo, usuarioId: this.#usuarioId };
  }
}

module.exports = Telefono;
