'use strict';
const express = require('express');
const autenticar = require('../middleware/auth');
const usuarios = require('../controllers/usuarioController');
const telefonos = require('../controllers/telefonoController');
const redes = require('../controllers/redSocialController');
const perfiles = require('../controllers/perfilSocialController');

const router = express.Router();

router.get('/usuarios', autenticar, usuarios.listar);
router.get('/usuarios/:id', autenticar, usuarios.obtener);
router.post('/usuarios', autenticar, usuarios.crear);
router.put('/usuarios/:id', autenticar, usuarios.actualizar);
router.delete('/usuarios/:id', autenticar, usuarios.eliminar);

router.get('/telefonos', autenticar, telefonos.listar);
router.get('/telefonos/usuario/:usuarioId', autenticar, telefonos.listarPorUsuario);
router.post('/telefonos', autenticar, telefonos.crear);
router.put('/telefonos/:id', autenticar, telefonos.actualizar);
router.delete('/telefonos/:id', autenticar, telefonos.eliminar);

router.get('/redes-sociales', autenticar, redes.listar);
router.post('/redes-sociales', autenticar, redes.crear);
router.put('/redes-sociales/:id', autenticar, redes.actualizar);
router.delete('/redes-sociales/:id', autenticar, redes.eliminar);

router.get('/perfiles-sociales', autenticar, perfiles.listar);
router.get('/perfiles-sociales/usuario/:usuarioId', autenticar, perfiles.listarPorUsuario);
router.post('/perfiles-sociales', autenticar, perfiles.crear);
router.put('/perfiles-sociales/:redSocialId/:usuarioId', autenticar, perfiles.actualizar);
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', autenticar, perfiles.eliminar);

module.exports = router;
