'use strict';
const facade = require('../services/reporteFacade');

async function personas(req, res, next) {
  try {
    const reporte = await facade.generarReporte({ token: req.token, correo: req.cuenta.correo });
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${reporte.nombre}"`,
    });
    res.send(reporte.contenido);
  } catch (error) {
    next(error);
  }
}

module.exports = { personas };
