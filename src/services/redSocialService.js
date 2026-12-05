'use strict';
const AppError = require('../utils/AppError');
const RedSocial = require('../models/RedSocial');
const v = require('../models/validadores');
const redes = require('../repositories/redSocialRepository');

const noExiste = () => new AppError(404, 'La red social no existe');

const listar = () => redes.listar();

async function crear(datos) {
  const { nombre } = v.cuerpo(datos);
  return redes.crear(new RedSocial({ nombre }));
}

async function actualizar(idEntrada, datos) {
  const id = v.id(idEntrada);
  const { nombre } = v.cuerpo(datos);
  const red = await redes.actualizar(id, new RedSocial({ nombre }));
  if (!red) throw noExiste();
  return red;
}

async function eliminar(idEntrada) {
  const id = v.id(idEntrada);
  if (!(await redes.buscar(id))) throw noExiste();
  if (await redes.tienePerfiles(id)) {
    throw new AppError(409, 'No se puede eliminar una red social con perfiles asociados');
  }
  await redes.eliminar(id);
}

module.exports = { listar, crear, actualizar, eliminar };
