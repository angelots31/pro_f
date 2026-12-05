'use strict';
const env = require('./config/env');
const app = require('./app');
const logger = require('./utils/logger');

process.on('unhandledRejection', (error) => logger.error('Promesa sin manejar', error));

app.listen(env.port, () => logger.info(`Autenticación activa en el puerto ${env.port}`));
