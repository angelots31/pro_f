'use strict';
const express = require('express');
const autenticar = require('../middleware/auth');
const reportes = require('../controllers/reporteController');

const router = express.Router();
router.get('/reportes/personas', autenticar, reportes.personas);

module.exports = router;
