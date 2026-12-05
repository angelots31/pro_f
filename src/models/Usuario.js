'use strict';
const v = require('./validadores');

class Usuario {
  #id; #nombre; #apellido; #fechaNacimiento; #ciudad;
  #telefonos = [];
  #perfiles = [];

  constructor({ id, nombre, apellido, fechaNacimiento, ciudad }) {
    this.#id = id;
    v.validarTodo([
      () => { this.nombre = nombre; },
      () => { this.apellido = apellido; },
      () => { this.fechaNacimiento = fechaNacimiento; },
      () => { this.ciudad = ciudad; },
    ]);
  }

  /** Solo se toman los campos permitidos: edad y estado nunca vienen del cliente. */
  static desdeEntrada(datos) {
    const { nombre, apellido, fechaNacimiento, ciudad } = v.cuerpo(datos);
    return new Usuario({ nombre, apellido, fechaNacimiento, ciudad });
  }

  static desdeFila(fila) {
    return new Usuario({
      id: fila.id,
      nombre: fila.nombre,
      apellido: fila.apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      ciudad: fila.ciudad,
    });
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = v.texto(valor, 'nombre', 60); }
  get apellido() { return this.#apellido; }
  set apellido(valor) { this.#apellido = v.texto(valor, 'apellido', 60); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) { this.#fechaNacimiento = v.fechaNacimiento(valor); }
  get ciudad() { return this.#ciudad; }
  set ciudad(valor) { this.#ciudad = v.texto(valor, 'ciudad', 60); }

  get edad() {
    const hoy = v.hoyColombia();
    const anios = Number(hoy.slice(0, 4)) - Number(this.#fechaNacimiento.slice(0, 4));
    return hoy.slice(5) < this.#fechaNacimiento.slice(5) ? anios - 1 : anios;
  }

  agregarTelefono(telefono) { this.#telefonos.push(telefono); }
  agregarPerfil(perfil) { this.#perfiles.push(perfil); }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      apellido: this.#apellido,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      telefonos: [...this.#telefonos],
      perfiles: [...this.#perfiles],
    };
  }
}

module.exports = Usuario;
