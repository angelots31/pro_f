'use strict';

/** Envuelve cada acción en try/catch y envía el error al manejador central. */
function responder(accion, status = 200) {
  return async (req, res, next) => {
    try {
      res.status(status).json(await accion(req));
    } catch (error) {
      next(error);
    }
  };
}

module.exports = responder;
