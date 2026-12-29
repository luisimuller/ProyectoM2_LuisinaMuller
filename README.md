# API MiniBlog

API REST para gestionar **autores**, sus **posts** y los **comentarios** de cada post, hecha con Node.js, Express y PostgreSQL.

Proyecto Integrador del Módulo 2 de Henry (Full Stack).

**Autora:** Luisina Müller

- **API en producción:** <https://proyectom2luisinamuller-production.up.railway.app>
- **Documentación (Swagger UI):** <https://proyectom2luisinamuller-production.up.railway.app/docs>

---

## Tecnologías

- **Node.js** + **Express 5**
- **PostgreSQL** con el driver **pg** (queries parametrizadas)
- **dotenv** para las variables de entorno
- **Vitest** + **supertest** para los tests
- **OpenAPI 3.1** + **swagger-ui-express** para la documentación
- **Railway** para el deploy

## Estructura del proyecto

```text
db/
  setup.sql            # crea las tablas, las restricciones y los índices
  seed.sql             # carga datos de prueba
docs/
  registro-ia.md       # registro del uso de IA en el proyecto
src/
  app.js               # configuración de Express (middlewares y rutas)
  server.js            # levanta el servidor (app.listen)
  db/pool.js           # pool de conexiones a PostgreSQL
  routes/              # endpoints de authors, posts y comments
  services/            # consultas SQL
  middlewares/         # validaciones, 404 y manejo global de errores
tests/                 # tests de endpoints con Vitest y supertest
openapi.yaml           # especificación OpenAPI de la API
```

`app.js` y `server.js` están separados para que los tests puedan importar la app sin levantar el servidor.

## Modelo de datos

- **authors:** `id`, `name` (obligatorio), `email` (obligatorio y único), `bio` (opcional), `created_at`.
- **posts:** `id`, `author_id` (FK a `authors.id`), `title`, `content`, `published` (por defecto `false`), `created_at`.
- **comments:** `id`, `post_id` (FK a `posts.id`), `author_id` (FK a `authors.id`), `content`, `created_at`.

Un autor puede tener muchos posts, y un post puede tener muchos comentarios. Cada comentario pertenece a un post y lo escribe un autor, que puede ser distinto del autor del post.

Todas las FK tienen **`ON DELETE CASCADE`**:

- Al eliminar un **post**, se eliminan sus comentarios.
- Al eliminar un **autor**, se eliminan sus posts (y, con ellos, los comentarios de esos posts) y también los comentarios que escribió en posts de otros autores.

Hay índices en `posts(author_id)` y en `comments(post_id)` para acelerar las búsquedas de los posts de un autor y de los comentarios de un post.

---

## Cómo ejecutarlo en local

### Requisitos

- Node.js 20 o superior
- PostgreSQL 14 o superior (probado con PostgreSQL 18)

### 1. Clonar el repo e instalar las dependencias

```bash
git clone https://github.com/luisimuller/ProyectoM2_LuisinaMuller.git
cd ProyectoM2_LuisinaMuller
npm install
```

### 2. Crear la base de datos y correr los scripts SQL

Crear la base `miniblog` y ejecutar los dos scripts, **en este orden** (primero `setup`, después `seed`):

```bash
createdb -U postgres miniblog
psql -U postgres -d miniblog -f db/setup.sql
psql -U postgres -d miniblog -f db/seed.sql
```

> En Windows con Git Bash, si `psql` no responde, anteponer `winpty`: `winpty psql -U postgres ...`.
> También se puede crear la base desde SQL Shell con `CREATE DATABASE miniblog;` y ejecutar los scripts con `\i db/setup.sql` y `\i db/seed.sql`.

`setup.sql` borra las tablas si existen y las vuelve a crear, así que sirve también para reiniciar la base.

### 3. Configurar las variables de entorno

Copiar `.env.example` a `.env` y completar la contraseña de PostgreSQL:

```bash
cp .env.example .env
```

```text
DB_HOST=localhost
DB_PORT=5432
DB_NAME=miniblog
DB_USER=postgres
DB_PASSWORD=tu_password
PORT=3000
```

### 4. Levantar el servidor

```bash
npm run dev     # con recarga automática (node --watch)
npm start       # modo normal
```

La API queda en `http://localhost:3000` y la documentación en `http://localhost:3000/docs`.

---

## Endpoints

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| GET | `/authors` | Lista todos los autores | 200 |
| GET | `/authors/:id` | Detalle de un autor | 200, 400, 404 |
| POST | `/authors` | Crea un autor | 201, 400 |
| PUT | `/authors/:id` | Actualiza un autor | 200, 400, 404 |
| DELETE | `/authors/:id` | Elimina un autor, sus posts y sus comentarios | 200, 400, 404 |
| GET | `/posts` | Lista todos los posts | 200 |
| GET | `/posts/:id` | Detalle de un post | 200, 400, 404 |
| GET | `/posts/author/:authorId` | Un autor y la lista de sus posts | 200, 400, 404 |
| POST | `/posts` | Crea un post | 201, 400, 404 |
| PUT | `/posts/:id` | Actualiza un post | 200, 400, 404 |
| DELETE | `/posts/:id` | Elimina un post y sus comentarios | 200, 400, 404 |
| GET | `/posts/:id/comments` | Un post y la lista de sus comentarios | 200, 400, 404 |
| POST | `/posts/:id/comments` | Crea un comentario en un post | 201, 400, 404 |

El detalle de cada endpoint (body, parámetros y respuestas) está en la documentación de Swagger, en `/docs`.

### Ejemplos de body

`POST /authors` y `PUT /authors/:id`:

```json
{ "name": "Ana García", "email": "ana@example.com", "bio": "Escribe sobre tecnología" }
```

`POST /posts` y `PUT /posts/:id`:

```json
{ "author_id": 1, "title": "Mi primer post", "content": "Contenido del post", "published": true }
```

`POST /posts/:id/comments` (el post va en la URL, no en el body):

```json
{ "author_id": 2, "content": "¡Muy buen post!" }
```

### Decisiones de diseño

- **PUT estricto:** el PUT reemplaza el recurso completo, así que exige los mismos campos obligatorios que el POST. Si no se envían los campos opcionales, toman su valor por defecto (`bio` queda en `null` y `published` en `false`).
- **DELETE responde 200 con el recurso eliminado**, siguiendo lo visto en clase, en lugar de un 204 sin contenido.
- **`GET /posts/author/:authorId`** devuelve `{ author, posts }`. Si el autor existe pero no tiene posts, responde 200 con `posts` vacío; si el autor no existe, 404.
- **Comentarios como rutas anidadas en posts** (`/posts/:id/comments`): un comentario siempre pertenece a un post, así que el post se indica en la URL. `GET /posts/:id/comments` devuelve `{ post, comments }`, igual que el endpoint de los posts de un autor; si el post no existe, responde 404.
- **Borrado en cascada de los comentarios de un autor:** se eligió `ON DELETE CASCADE` también en `comments.author_id` (y no `SET NULL`), porque un comentario sin autor pierde contexto: no se sabe quién lo escribió, y una crítica anónima no tiene el mismo peso que una firmada.
- **Email único:** se garantiza con la restricción `UNIQUE` de la base, y no con un `SELECT` previo, porque es lo único que evita duplicados si llegan dos pedidos al mismo tiempo.

## Ejemplos de uso

Estos comandos se ejecutan contra la API en producción. Las respuestas son las que devolvió la API al probarlos (los ids y las fechas pueden variar).

### Listar los autores

```bash
curl https://proyectom2luisinamuller-production.up.railway.app/authors
```

**Respuesta (200):**

```json
[
  {
    "id": 1,
    "name": "Ana García",
    "email": "ana@example.com",
    "bio": "Escribe sobre tecnología",
    "created_at": "2026-12-27T22:35:50.320Z"
  },
  {
    "id": 2,
    "name": "Bruno López",
    "email": "bruno@example.com",
    "bio": "Fan del café y del código",
    "created_at": "2026-12-27T22:35:50.320Z"
  },
  {
    "id": 3,
    "name": "Carla Méndez",
    "email": "carla@example.com",
    "bio": null,
    "created_at": "2026-12-27T22:35:50.320Z"
  }
]
```

### Obtener un autor

```bash
curl https://proyectom2luisinamuller-production.up.railway.app/authors/1
```

**Respuesta (200):**

```json
{
  "id": 1,
  "name": "Ana García",
  "email": "ana@example.com",
  "bio": "Escribe sobre tecnología",
  "created_at": "2026-12-27T22:35:50.320Z"
}
```

### Pedir un autor que no existe

```bash
curl https://proyectom2luisinamuller-production.up.railway.app/authors/99999
```

**Respuesta (404):**

```json
{
  "error": "Author not found"
}
```

### Crear un autor

```bash
curl -X POST https://proyectom2luisinamuller-production.up.railway.app/authors \
  -H "Content-Type: application/json" \
  -d '{"name": "Maria Rodriguez", "email": "maria@example.com", "bio": "Escribe sobre APIs"}'
```

**Respuesta (201):**

```json
{
  "id": 4,
  "name": "Maria Rodriguez",
  "email": "maria@example.com",
  "bio": "Escribe sobre APIs",
  "created_at": "2026-12-29T02:04:51.515Z"
}
```

### Obtener los posts de un autor

```bash
curl https://proyectom2luisinamuller-production.up.railway.app/posts/author/1
```

**Respuesta (200):**

```json
{
  "author": {
    "id": 1,
    "name": "Ana García",
    "email": "ana@example.com",
    "bio": "Escribe sobre tecnología",
    "created_at": "2026-12-27T22:35:50.320Z"
  },
  "posts": [
    {
      "id": 1,
      "author_id": 1,
      "title": "Mi primer post",
      "content": "Hola mundo desde el MiniBlog",
      "published": true,
      "created_at": "2026-12-27T22:35:50.573Z"
    },
    {
      "id": 2,
      "author_id": 1,
      "title": "Aprendiendo SQL",
      "content": "Hoy vimos constraints y FKs",
      "published": true,
      "created_at": "2026-12-27T22:35:50.573Z"
    }
  ]
}
```

### Crear un comentario en un post

```bash
curl -X POST https://proyectom2luisinamuller-production.up.railway.app/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"author_id": 2, "content": "Muy buen post"}'
```

**Respuesta (201):**

```json
{
  "id": 7,
  "author_id": 2,
  "post_id": 1,
  "content": "Muy buen post",
  "created_at": "2026-12-29T02:04:53.091Z"
}
```

### Obtener los comentarios de un post

```bash
curl https://proyectom2luisinamuller-production.up.railway.app/posts/1/comments
```

**Respuesta (200):**

```json
{
  "post": {
    "id": 1,
    "author_id": 1,
    "title": "Mi primer post",
    "content": "Hola mundo desde el MiniBlog",
    "published": true,
    "created_at": "2026-12-27T22:35:50.573Z"
  },
  "comments": [
    {
      "id": 1,
      "author_id": 2,
      "post_id": 1,
      "content": "¡Bienvenida al MiniBlog, Ana!",
      "created_at": "2026-12-27T22:35:50.826Z"
    },
    {
      "id": 2,
      "author_id": 3,
      "post_id": 1,
      "content": "Muy buen comienzo",
      "created_at": "2026-12-27T22:35:50.826Z"
    },
    {
      "id": 7,
      "author_id": 2,
      "post_id": 1,
      "content": "Muy buen post",
      "created_at": "2026-12-29T02:04:53.091Z"
    }
  ]
}
```

### Eliminar un autor

```bash
curl -X DELETE https://proyectom2luisinamuller-production.up.railway.app/authors/4
```

**Respuesta (200):**

```json
{
  "id": 4,
  "name": "Maria Rodriguez",
  "email": "maria@example.com",
  "bio": "Escribe sobre APIs",
  "created_at": "2026-12-29T02:04:51.515Z"
}
```

El DELETE devuelve el autor eliminado. Al borrar un autor, también se borran sus posts y sus comentarios.

## Validaciones y errores

Todas las respuestas de error tienen la forma `{ "error": "mensaje" }`.

| Caso | Código | Mensaje |
| --- | --- | --- |
| El `id` de la URL no es un entero positivo | 400 | `id must be a positive integer` |
| Faltan `name` o `email`, o están vacíos | 400 | `name and email are required` |
| El email no tiene formato válido | 400 | `email format is invalid` |
| El email ya existe | 400 | `email is duplicated` |
| `author_id` no es un entero positivo | 400 | `author_id must be a positive integer` |
| Faltan `title` o `content`, o están vacíos | 400 | `title and content are required` |
| Falta `content` en un comentario, o está vacío | 400 | `content is required` |
| El autor no existe | 404 | `Author not found` |
| El post no existe | 404 | `Post not found` |
| La ruta no existe | 404 | `Route not found` |
| Error inesperado del servidor | 500 | `internal server error` |

Los errores pasan por un **middleware global** (`errorHandler`), que traduce los errores de PostgreSQL (`23505` para el email duplicado y `23503` para la FK) a respuestas 400. Ante un error inesperado, el detalle se registra en la consola del servidor y al cliente solo le llega un mensaje genérico.

---

## Tests

Los tests usan **Vitest** y **supertest**: hacen requests HTTP reales a la app y verifican el código de estado y el body de la respuesta. Cubren casos de éxito y de error (29 tests en total).

```bash
npm test                # corre todos los tests una vez
npm run test:ui         # interfaz visual de Vitest en el navegador
npm run test:coverage   # reporte de cobertura
```

Antes de correrlos, **PostgreSQL tiene que estar levantado** y la base cargada con `setup.sql` y `seed.sql`, porque los tests usan la base configurada en `.env`. Los tests que crean autores generan un email distinto en cada corrida (con `Date.now()`), así que se pueden correr varias veces sin reiniciar la base.

---

## Documentación OpenAPI

La especificación está en [`openapi.yaml`](openapi.yaml) y se sirve con Swagger UI en la ruta **`/docs`**:

- Local: <http://localhost:3000/docs>
- Producción: <https://proyectom2luisinamuller-production.up.railway.app/docs>

Desde Swagger UI se pueden probar los endpoints con **Try it out**, eligiendo el servidor (local o producción) en el selector de arriba.

---

## Deploy en Railway

La API está desplegada en Railway, con dos servicios dentro del **mismo proyecto**:

1. **Postgres:** la base de datos.
2. **ProyectoM2_LuisinaMuller:** la API, conectada a este repositorio de GitHub. Railway ejecuta `npm install` y `npm start`, y vuelve a desplegar automáticamente con cada push a `main`.

### Variables de entorno

En el servicio de la API se cargan las mismas variables que usa `pool.js`, como **referencias** a las variables del servicio Postgres (así la contraseña no queda escrita en ningún lado):

```text
DB_HOST=${{Postgres.PGHOST}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
```

`PORT` no se configura a mano: la asigna Railway, y `server.js` la lee con `process.env.PORT`.

### URL interna y URL pública

- **URL interna:** `postgres.railway.internal`. Es la dirección del Postgres dentro de la red privada del proyecto, y es la que usa la API (es el valor de `PGHOST`). Solo funciona desde servicios del mismo proyecto.
- **URL pública de la API:** <https://proyectom2luisinamuller-production.up.railway.app>, generada en *Settings → Networking → Generate Domain*.
- **URL pública de la base (`DATABASE_PUBLIC_URL`):** se habilita en el Postgres con *Add Public Access*. Se usa solo para conectarse desde afuera de Railway, por ejemplo para correr los scripts SQL desde la computadora. No se comparte ni se sube al repo, porque incluye la contraseña.

### Pasos

1. Crear un proyecto en Railway y agregar una base **PostgreSQL**.
2. Habilitar el acceso público del Postgres y correr los scripts con su `DATABASE_PUBLIC_URL`:

   ```bash
   psql "DATABASE_PUBLIC_URL" -f db/setup.sql
   psql "DATABASE_PUBLIC_URL" -f db/seed.sql
   ```

3. En el **mismo proyecto**, agregar el repositorio de GitHub con *+ Add → GitHub Repo*.
4. Cargar las variables de entorno de arriba en el servicio de la API y desplegar.
5. Generar el dominio público en *Settings → Networking*.

---

## Extra credit: comentarios

Se agregó la entidad **comments**, asociada a posts y authors:

- **Tabla `comments`** en `setup.sql`, con dos claves foráneas (`post_id` y `author_id`), ambas `NOT NULL` y con `ON DELETE CASCADE`, y un índice en `post_id`. Datos de prueba en `seed.sql`.
- **Endpoints** para listar y crear comentarios: `GET` y `POST /posts/:id/comments`.
- **Misma arquitectura** que el resto: `comments.service.js` para las consultas, el middleware `validateComment` para el body y las rutas en `posts.routes.js`.
- **Documentados** en Swagger, en la sección *Comments*.
- **Desplegado en Railway**, con la tabla creada en la base de producción.

---

## Uso de IA

Para realizar el proyecto utilicé Claude (Anthropic) como tutor. El detalle de cómo se usó en cada fase, con los errores conceptuales que fui corrigiendo, está en [`docs/registro-ia.md`](docs/registro-ia.md).
