'use strict';
const express = require('express');
const autenticar = require('../middleware/auth');
const auth = require('../controllers/authController');

const router = express.Router();

router.post('/auth/registro', auth.registrar);
router.post('/auth/verificar', auth.verificar);
router.post('/auth/reenviar-verificacion', auth.reenviar);
router.post('/auth/login', auth.login);
router.get('/auth/google', auth.iniciarOAuth('google'));
router.get('/auth/google/callback', auth.callbackOAuth('google'));
router.get('/auth/facebook', auth.iniciarOAuth('facebook'));
router.get('/auth/facebook/callback', auth.callbackOAuth('facebook'));
router.post('/auth/oauth/token', auth.canjear);
router.get('/auth/oauth/resultado', auth.resultado);
router.get('/auth/perfil', autenticar, auth.perfil);

module.exports = router;
