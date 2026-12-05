'use strict';
const AppError = require('../utils/AppError');
const cripto = require('../utils/cripto');
const cuentas = require('../repositories/cuentaRepository');

// Hash de relleno: iguala el tiempo de respuesta cuando el correo no existe.
const relleno = cripto.crearHashPassword(cripto.codigoLargo());

/** Estrategia de ingreso con correo y contraseña. */
class CorreoStrategy {
  async autenticar({ correo, password }) {
    const cuenta = await cuentas.porCorreo(correo);
    const correcta = await cripto.verificarPassword(password, cuenta?.passwordHash || (await relleno));
    if (!cuenta || !cuenta.passwordHash || !correcta) {
      throw new AppError(401, 'Correo o contraseña incorrectos');
    }
    if (!cuenta.verificada) throw new AppError(403, 'La cuenta aún no está verificada');
    return cuenta;
  }
}

module.exports = CorreoStrategy;
