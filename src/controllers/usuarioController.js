'use strict';
const servicio = require('../services/usuarioService');
const responder = require('./responder');

module.exports = {
  listar: responder(() => servicio.listar()),
  obtener: responder((req) => servicio.obtener(req.params.id)),
  crear: responder((req) => servicio.crear(req.body), 201),
  actualizar: responder((req) => servicio.actualizar(req.params.id, req.body)),
  eliminar: responder(async (req) => {
    await servicio.eliminar(req.params.id);
    return { mensaje: 'Persona eliminada' };
  }),
};
