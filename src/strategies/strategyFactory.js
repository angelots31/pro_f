'use strict';
// Patrón Factory Method: crea la estrategia según el método de ingreso pedido.
const AppError = require('../utils/AppError');
const CorreoStrategy = require('./CorreoStrategy');
const GoogleStrategy = require('./GoogleStrategy');
const FacebookStrategy = require('./FacebookStrategy');

const constructores = { correo: CorreoStrategy, google: GoogleStrategy, facebook: FacebookStrategy };

function crearEstrategia(metodo) {
  if (!Object.hasOwn(constructores, metodo)) throw new AppError(404, 'Método de ingreso no disponible');
  return new constructores[metodo]();
}

module.exports = { crearEstrategia };
