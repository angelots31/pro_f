'use strict';

const texto = (valor) => (valor === null || valor === undefined ? '' : String(valor));

/** Datos de una persona tal como se dibujan en el reporte. */
class PersonaReporte {
  #nombreCompleto; #fechaNacimiento; #edad; #ciudad; #telefonos; #perfiles;

  constructor(datos) {
    if (!datos || !datos.nombre || !Array.isArray(datos.telefonos) || !Array.isArray(datos.perfiles)) {
      throw new TypeError('Persona incompleta');
    }
    this.#nombreCompleto = `${datos.nombre} ${texto(datos.apellido)}`.trim();
    this.#fechaNacimiento = texto(datos.fechaNacimiento);
    this.#edad = texto(datos.edad);
    this.#ciudad = texto(datos.ciudad);
    this.#telefonos = datos.telefonos.map((t) => `${t.numero}  ·  ${t.tipo}  ·  ${t.activo ? 'Activo' : 'Inactivo'}`);
    this.#perfiles = datos.perfiles.map((p) => `${p.redSocial}: ${p.urlPerfil}`);
  }

  get nombreCompleto() { return this.#nombreCompleto; }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  get edad() { return this.#edad; }
  get ciudad() { return this.#ciudad; }
  get telefonos() { return [...this.#telefonos]; }
  get perfiles() { return [...this.#perfiles]; }
}

module.exports = PersonaReporte;
