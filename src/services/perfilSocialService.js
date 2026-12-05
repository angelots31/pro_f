'use strict';
const AppError = require('../utils/AppError');
const PerfilSocial = require('../models/PerfilSocial');
const v = require('../models/validadores');
const perfiles = require('../repositories/perfilSocialRepository');
const usuarios = require('../repositories/usuarioRepository');
const cadena = require('./cadenaValidacion');

const noExiste = () => new AppError(404, 'El perfil social no existe');

const listar = () => perfiles.listar();

async function listarPorUsuario(idEntrada) {
  const usuarioId = v.id(idEntrada, 'usuarioId');
  if (!(await usuarios.buscarActivo(usuarioId))) throw new AppError(404, 'La persona no existe');
  return perfiles.listarPorUsuario(usuarioId);
}

async function crear(datos) {
  const { redSocialId, usuarioId, urlPerfil } = v.cuerpo(datos);
  const perfil = new PerfilSocial({ redSocialId, usuarioId, urlPerfil });
  await cadena.validarNuevoPerfil({ redSocialId: perfil.redSocialId, usuarioId: perfil.usuarioId });
  await perfiles.crear(perfil);
  return perfil;
}

async function actualizar(redSocialId, usuarioId, datos) {
  const { urlPerfil } = v.cuerpo(datos);
  const perfil = new PerfilSocial({ redSocialId, usuarioId, urlPerfil });
  if (!(await usuarios.buscarActivo(perfil.usuarioId)) || !(await perfiles.actualizar(perfil))) throw noExiste();
  return perfil;
}

async function eliminar(redSocialIdEntrada, usuarioIdEntrada) {
  const redSocialId = v.id(redSocialIdEntrada, 'redSocialId');
  const usuarioId = v.id(usuarioIdEntrada, 'usuarioId');
  if (!(await usuarios.buscarActivo(usuarioId)) || !(await perfiles.eliminar(redSocialId, usuarioId))) throw noExiste();
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
