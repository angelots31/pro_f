'use strict';
// Patrón Adapter: cada proveedor entrega un formato distinto y se convierte a uno común.
const AppError = require('../utils/AppError');
const v = require('../models/validadores');

class PerfilAdapter {
  #datos;

  constructor(datos) {
    this.#datos = datos || {};
  }

  get datos() { return this.#datos; }

  adaptar() {
    const proveedorId = this.proveedorId();
    if (!proveedorId) throw new AppError(502, `${this.proveedor} no entregó el perfil`);
    if (!this.correo()) {
      throw new AppError(400, `${this.proveedor} no entregó un correo. Autorice el correo o ingrese con otro método`);
    }
    const correo = v.correo(this.correo());
    const nombre = [...String(this.datos.name || correo.split('@')[0]).trim()].slice(0, 100).join('');
    return { proveedor: this.proveedor.toLowerCase(), proveedorId: String(proveedorId), correo, nombre };
  }
}

class GoogleProfileAdapter extends PerfilAdapter {
  get proveedor() { return 'Google'; }
  proveedorId() { return this.datos.sub; }
  // Un correo no verificado por Google no sirve para vincular cuentas.
  correo() { return this.datos.email_verified === false || this.datos.email_verified === 'false' ? null : this.datos.email; }
}

class FacebookProfileAdapter extends PerfilAdapter {
  get proveedor() { return 'Facebook'; }
  proveedorId() { return this.datos.id; }
  correo() { return this.datos.email; }
}

module.exports = { GoogleProfileAdapter, FacebookProfileAdapter };
