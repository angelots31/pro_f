'use strict';
const v = require('./validadores');

class PerfilSocial {
  #redSocialId; #usuarioId; #urlPerfil; #redSocial;

  constructor({ redSocialId, usuarioId, urlPerfil, redSocial }) {
    this.#redSocial = redSocial;
    v.validarTodo([
      () => { this.#redSocialId = v.id(redSocialId, 'redSocialId'); },
      () => { this.#usuarioId = v.id(usuarioId, 'usuarioId'); },
      () => { this.urlPerfil = urlPerfil; },
    ]);
  }

  static desdeFila(fila) {
    return new PerfilSocial({
      redSocialId: fila.red_social_id,
      usuarioId: fila.usuario_id,
      urlPerfil: fila.url_perfil,
      redSocial: fila.red_social,
    });
  }

  get redSocialId() { return this.#redSocialId; }
  get usuarioId() { return this.#usuarioId; }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) {
    const url = v.texto(valor, 'urlPerfil', 255);
    if (!/^https?:\/\/\S+$/i.test(url)) throw v.invalido('urlPerfil', 'Debe empezar por http:// o https:// y no tener espacios');
    this.#urlPerfil = url;
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      redSocial: this.#redSocial,
      usuarioId: this.#usuarioId,
      urlPerfil: this.#urlPerfil,
    };
  }
}

module.exports = PerfilSocial;
