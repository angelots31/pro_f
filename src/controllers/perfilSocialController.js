'use strict';
const servicio = require('../services/perfilSocialService');
const responder = require('./responder');

module.exports = {
  listar: responder(() => servicio.listar()),
  listarPorUsuario: responder((req) => servicio.listarPorUsuario(req.params.usuarioId)),
  crear: responder((req) => servicio.crear(req.body), 201),
  actualizar: responder((req) => servicio.actualizar(req.params.redSocialId, req.params.usuarioId, req.body)),
  eliminar: responder(async (req) => {
    await servicio.eliminar(req.params.redSocialId, req.params.usuarioId);
    return { mensaje: 'Perfil social eliminado' };
  }),
};
