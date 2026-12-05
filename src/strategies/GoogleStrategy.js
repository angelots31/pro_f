'use strict';
const OAuthStrategy = require('./OAuthStrategy');
const env = require('../config/env');
const { GoogleProfileAdapter } = require('../adapters/perfilAdapters');

class GoogleStrategy extends OAuthStrategy {
  constructor() {
    super('google', env.google);
  }

  urlAutorizacion(state) {
    this.comprobarConfiguracion();
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      prompt: 'select_account',
      state,
    });
    return url.toString();
  }

  async obtenerAccessToken(code) {
    const datos = await this.pedirJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        code,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        redirect_uri: this.redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    return datos.access_token;
  }

  async obtenerPerfil(accessToken) {
    const datos = await this.pedirJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return new GoogleProfileAdapter(datos).adaptar();
  }
}

module.exports = GoogleStrategy;
