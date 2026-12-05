'use strict';
const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const rutas = require('./routes');
const { rutaNoEncontrada, manejadorErrores } = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',').map((o) => o.trim()), exposedHeaders: ['Content-Disposition'] }));
app.use(express.json({ limit: '50kb' }));

app.get('/', (req, res) => res.json({ servicio: 'reportes', estado: 'activo' }));
app.use('/api', rutas);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
