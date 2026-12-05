'use strict';
const servicio = require('../services/telefonoService');
const responder = require('./responder');

module.exports = {
  listar: responder(() => servicio.listar()),
  listarPorUsuario: responder((req) => servicio.listarPorUsuario(req.params.usuarioId)),
  crear: responder((req) => servicio.crear(req.body), 201),
  actualizar: responder((req) => servicio.actualizar(req.params.id, req.body)),
  eliminar: responder(async (req) => {
    await servicio.eliminar(req.params.id);
    return { mensaje: 'Teléfono eliminado' };
  }),
};
