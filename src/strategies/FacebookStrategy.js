'use strict';
const OAuthStrategy = require('./OAuthStrategy');
const env = require('../config/env');
const { FacebookProfileAdapter } = require('../adapters/perfilAdapters');

class FacebookStrategy extends OAuthStrategy {
  constructor() {
    super('facebook', env.facebook);
  }

  urlAutorizacion(state) {
    this.comprobarConfiguracion();
    const url = new URL(`https://www.facebook.com/${this.config.version}/dialog/oauth`);
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      state,
    });
    return url.toString();
  }

  async obtenerAccessToken(code) {
    const url = new URL(`https://graph.facebook.com/${this.config.version}/oauth/access_token`);
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      redirect_uri: this.redirectUri,
      code,
    });
    return (await this.pedirJson(url)).access_token;
  }

  async obtenerPerfil(accessToken) {
    const url = new URL(`https://graph.facebook.com/${this.config.version}/me`);
    url.search = new URLSearchParams({ fields: 'id,name,email' });
    const datos = await this.pedirJson(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    return new FacebookProfileAdapter(datos).adaptar();
  }
}

module.exports = FacebookStrategy;
