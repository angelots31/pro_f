# Backend de gestión de personal

Tres microservicios en Node.js y Express: autenticación (correo verificado, Google y Facebook con OAuth 2.0), gestión de personal y reportes en PDF. Base de datos PostgreSQL en Supabase.

```mermaid
flowchart LR
  C[App React Native / Postman]
  A[srv-autenticacion<br/>firma el JWT]
  G[srv-gestion<br/>verifica el JWT]
  R[srv-reportes<br/>verifica el JWT]
  DA[(Supabase<br/>esquema authentication)]
  DG[(Supabase<br/>esquema personal_management)]
  E[Google · Facebook · EmailJS]
  C --> A
  C -- HTTPS + JWT --> G
  C -- HTTPS + JWT --> R
  R -- HTTPS + mismo JWT --> G
  A --> DA
  G --> DG
  A --> E
```

## Servicios desplegados

| Servicio | Rama | Plataforma | Dirección |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render | https://pro-f.onrender.com |
| Gestión de personal | `srv-gestion` | Render | https://pro-f-1.onrender.com |
| Reportes | `srv-reportes` | Render | https://pro-f-2.onrender.com |

La rama `main` contiene la documentación, los scripts SQL (`parametrization/`), la colección de Postman (`postman/`) y las evidencias (`docs/`).

## Instalación local

Requiere Node.js 20.12 o superior.

1. Ejecutar en Supabase (SQL Editor) `parametrization/01_personal_management.sql` y `02_authentication.sql`.
2. Para cada servicio:

```bash
git clone -b srv-gestion URL_DEL_REPOSITORIO srv-gestion
cd srv-gestion
npm install
cp .env.example .env   # completar los valores
npm start
```

Puertos locales: autenticación 3001, gestión 3000, reportes 3002.

## Despliegue en Render

Un *Web Service* por rama: Runtime **Node**, Build `npm install`, Start `npm start`, variables de entorno en la pestaña *Environment*. `GET /` responde que el servicio está activo.

Base de datos: usar la cadena del **Session pooler** de Supabase (puerto 5432, SSL).

## Variables de entorno

| Variable | Servicio | Descripción |
|---|---|---|
| `PORT` / `SERVER_PORT` | todos | Puerto (Render define `PORT`) |
| `JWT_SECRET` | todos | Mismo valor en los tres, 32 caracteres o más |
| `CORS_ORIGIN` | todos | `*` o lista separada por comas |
| `DATABASE_URL` | autenticación, gestión | Cadena del pooler de Supabase |
| `DATABASE_SSL` | autenticación, gestión | `false` solo para una base local sin SSL |
| `JWT_EXPIRES_IN` | autenticación | Duración del token, por ejemplo `1h` |
| `PUBLIC_URL` | autenticación | Dirección pública (en Render se detecta sola) |
| `APP_REDIRECT_URL` | autenticación | Destino tras OAuth: `.../api/auth/oauth/resultado` o `miapp://auth` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | autenticación | Credenciales de Google |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`, `FACEBOOK_API_VERSION` | autenticación | Credenciales de Meta |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | autenticación | Envío de correo |
| `GESTION_URL` | reportes | Dirección pública de gestión, sin barra final |
| `GESTION_TIMEOUT_MS` | reportes | Espera por intento (75000) |

## Configuración de proveedores

- **Google** (Cloud Console → Credentials → OAuth client ID, tipo *Web application*). Dirección de retorno: `PENDIENTE_URL_AUTH/api/auth/google/callback`. Permisos: `openid email profile`.
- **Facebook** (Meta for Developers → Facebook Login). Dirección de retorno: `PENDIENTE_URL_AUTH/api/auth/facebook/callback`. Permisos: `email public_profile`. En modo desarrollo solo ingresan cuentas con rol en la aplicación.
- **EmailJS**: conectar un servicio de correo y crear una plantilla con `{{to_email}}` en *To Email* y `{{nombre}}`, `{{codigo}}`, `{{minutos}}` en el contenido. Activar en *Account → Security* las peticiones de aplicaciones que no son navegador.

## Endpoints

Sesión: encabezado `Authorization: Bearer <token>`. Formato de error en los tres servicios: `{ "error": "mensaje", "detalles": [] }`.

### Autenticación

| Método y ruta | Entrada | Respuesta |
|---|---|---|
| POST `/api/auth/registro` | `correo`, `password`, `nombre` | 201 (`correoEnviado` indica si salió el correo), 400, 409 |
| POST `/api/auth/verificar` | `correo`, `codigo` (texto de 6 dígitos) | 200, 400 |
| POST `/api/auth/reenviar-verificacion` | `correo` | 200, 502 si falla el envío |
| POST `/api/auth/login` | `correo`, `password` | 200 con `token`, 401, 403 |
| GET `/api/auth/google` y `/google/callback` | — | Redirecciones |
| GET `/api/auth/facebook` y `/facebook/callback` | — | Redirecciones |
| POST `/api/auth/oauth/token` | `codigo` | 200 con `token`, 401 |
| GET `/api/auth/oauth/resultado` | `?codigo=` | 200 |
| GET `/api/auth/perfil` | Token | 200, 401 |

### Gestión de personal (todos exigen token)

| Método y ruta | Cuerpo |
|---|---|
| GET `/api/usuarios` · GET `/api/usuarios/:id` | — |
| POST `/api/usuarios` · PUT `/api/usuarios/:id` | `nombre`, `apellido`, `fechaNacimiento` (AAAA-MM-DD), `ciudad` |
| DELETE `/api/usuarios/:id` (borrado lógico) | — |
| GET `/api/telefonos` · GET `/api/telefonos/usuario/:usuarioId` | — |
| POST `/api/telefonos` · PUT `/api/telefonos/:id` | `numero`, `tipo`, `usuarioId`, `activo` (opcional; en PUT `usuarioId` también) |
| DELETE `/api/telefonos/:id` | — |
| GET `/api/redes-sociales` | — |
| POST `/api/redes-sociales` · PUT `/api/redes-sociales/:id` | `nombre` |
| DELETE `/api/redes-sociales/:id` (409 si tiene perfiles) | — |
| GET `/api/perfiles-sociales` · GET `/api/perfiles-sociales/usuario/:usuarioId` | — |
| POST `/api/perfiles-sociales` (409 si ya existe) | `redSocialId`, `usuarioId`, `urlPerfil` |
| PUT `/api/perfiles-sociales/:redSocialId/:usuarioId` | `urlPerfil` |
| DELETE `/api/perfiles-sociales/:redSocialId/:usuarioId` | — |

### Reportes

| Método y ruta | Respuesta |
|---|---|
| GET `/api/reportes/personas` (token) | 200 `application/pdf`; 401; 502 o 503 en JSON |

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | autenticación, `src/strategies/CorreoStrategy.js`, `GoogleStrategy.js`, `FacebookStrategy.js` | Tres formas distintas de ingresar | Todas exponen `autenticar()` y entregan una cuenta; el JWT se emite igual |
| Factory Method | autenticación, `src/strategies/strategyFactory.js` | Elegir la estrategia según el método | Quien la usa no depende de las clases concretas |
| Adapter | autenticación, `src/adapters/perfilAdapters.js` | Google entrega `sub` y Facebook `id`, con reglas distintas | Unifica ambos perfiles en un solo formato |
| Observer | autenticación, `src/events/eventBus.js`, `suscriptores.js` | Enviar el correo sin acoplarlo al registro | El registro solo publica el evento; un fallo del correo no lo detiene |
| Chain of Responsibility | gestión, `src/services/cadenaValidacion.js` | Varias reglas antes de crear un perfil o teléfono | Cada regla es un eslabón reutilizable |
| Repository | gestión y autenticación, `src/repositories/` | SQL mezclado con la lógica | Aísla las consultas, siempre con parámetros |
| Singleton | gestión y autenticación, `src/config/database.js`; todos, `src/utils/logger.js` | Evitar varios pools de conexiones | Una sola instancia compartida |
| Facade | reportes, `src/services/reporteFacade.js` | Generar el reporte implica varios pasos | `generarReporte()` consulta, organiza y dibuja |
| Decorator | reportes, `src/clients/gestionClient.js` | Reintentos y tiempos en llamadas entre servicios | Agrega comportamiento sin modificar el cliente HTTP |

## Generación del PDF

Paquete: [`pdf-lib`](https://www.npmjs.com/package/pdf-lib), instalado con:

```bash
npm install pdf-lib
```

Está declarado en `dependencies` de la rama `srv-reportes`. Los caracteres que la fuente estándar no puede dibujar (por ejemplo, emojis) se muestran como `?`.

## Seguridad

- Contraseñas con `crypto.scrypt` y sal; códigos de verificación y OAuth guardados como hash HMAC-SHA256.
- Código de verificación: 15 minutos, 5 intentos, un solo uso; el reenvío anula el anterior.
- `state` de OAuth ligado al navegador con una cookie y guardado en la base como de un solo uso.
- El JWT (HS256) nunca viaja en la URL.
