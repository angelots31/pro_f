'use strict';
// Patrón Chain of Responsibility: cada eslabón comprueba una regla y pasa al siguiente.
const AppError = require('../utils/AppError');
const usuarios = require('../repositories/usuarioRepository');
const redes = require('../repositories/redSocialRepository');
const perfiles = require('../repositories/perfilSocialRepository');

class Eslabon {
  #siguiente = null;

  encadenar(siguiente) {
    this.#siguiente = siguiente;
    return siguiente;
  }

  async manejar(contexto) {
    await this.comprobar(contexto);
    if (this.#siguiente) await this.#siguiente.manejar(contexto);
  }

  async comprobar() {
    throw new Error('Cada eslabón debe implementar comprobar()');
  }
}

class PersonaActiva extends Eslabon {
  async comprobar({ usuarioId }) {
    if (!(await usuarios.buscarActivo(usuarioId))) {
      throw new AppError(400, 'Referencia inexistente', [{ campo: 'usuarioId', mensaje: 'La persona no existe' }]);
    }
  }
}

class RedExistente extends Eslabon {
  async comprobar({ redSocialId }) {
    if (!(await redes.buscar(redSocialId))) {
      throw new AppError(400, 'Referencia inexistente', [{ campo: 'redSocialId', mensaje: 'La red social no existe' }]);
    }
  }
}

class PerfilNoDuplicado extends Eslabon {
  async comprobar({ redSocialId, usuarioId }) {
    if (await perfiles.existe(redSocialId, usuarioId)) {
      throw new AppError(409, 'La persona ya tiene un perfil en esa red social');
    }
  }
}

function construirCadena(...eslabones) {
  eslabones.reduce((anterior, actual) => anterior.encadenar(actual));
  return eslabones[0];
}

module.exports = {
  validarNuevoPerfil: (contexto) =>
    construirCadena(new PersonaActiva(), new RedExistente(), new PerfilNoDuplicado()).manejar(contexto),
  validarDuenoTelefono: (contexto) => construirCadena(new PersonaActiva()).manejar(contexto),
};
