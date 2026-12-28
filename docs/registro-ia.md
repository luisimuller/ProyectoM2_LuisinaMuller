# Registro de uso de IA

**Autora:** Luisina Müller · **Herramienta:** Claude (Anthropic), usado como tutor

## Planificación

Al empezar, diagramamos juntos con la IA las fases del proyecto a partir de la consigna y la rúbrica, para llegar a la entrega:

0. Preparación: repo, dependencias y estructura de carpetas
1. Base de datos: scripts `setup.sql` y `seed.sql`
2. Express con datos en memoria: los 11 endpoints
3. Conexión a PostgreSQL con `pg`
4. Validaciones y middleware de errores
5. Tests con Jest y supertest (después cambié a Vitest, ver Fase 5)
6. Documentación OpenAPI (Swagger)
7. Deploy en Railway
8. README y registro de IA
9. Extra credit: tabla `comments`

## Fase 0: Preparación

- La IA me guió para instalar PostgreSQL en Windows y para usar `winpty` con psql en Git Bash.
- Me indicó qué dependencias instalar y cómo armar la estructura de carpetas (`routes`, `services`, `middlewares`, `db`).

## Fase 1: Base de datos

- La IA me pasó los datos de prueba para `seed.sql` y me explicó las constraints (PK, FK, NOT NULL, UNIQUE), el `ON DELETE CASCADE` y para qué sirve el índice en `posts(author_id)`.
- Ejecuté los scripts en SQL Shell y probé el CRUD a mano. Provoqué a propósito los errores de email duplicado (UNIQUE), autor inexistente (FK) y título nulo (NOT NULL), y probé el CASCADE borrando un autor.
- Consultas por problemas:
  - **Seed corrido dos veces:** fallaba el INSERT de autores por email duplicado, pero se duplicaban los posts. Aprendí que siempre se corre setup y después seed.
  - **Caracteres rotos en la consola de Windows:** la IA me explicó qué es `client_encoding`. Lo resolví con `chcp 1252` en `runpsql.bat` y con los mensajes de error de Postgres en inglés (`lc_messages`).

## Fase 2: Express con datos en memoria

La IA me pasó el primer endpoint (`GET /authors`) y su función en el service (`getAllAuthors`) como modelo. A partir de ese patrón escribí yo los demás endpoints y funciones, y la IA revisó mi código y me marcó los bugs.

**`PUT /authors/:id`**

- En la validación del body usé `name || name.trim() !== ""` en lugar de `&&`. Con `||`, un nombre de solo espacios pasaba como válido, y si no mandaban `name` la app se rompía al llamar `.trim()` sobre `undefined`.

**`DELETE /authors/:id`**

- En el service (`deleteAuthor`) no frenaba el caso de un autor inexistente: `findIndex` devolvía `-1` y `splice(-1, 1)` borraba el **último** autor del array. Agregué la comprobación antes del `splice`.
- Intenté detectar el "no encontrado" con `!indexAuthor`, pero no sirve: `-1` es *truthy* y el índice `0` es *falsy*.
- En la validación del id de la ruta usé `!Number.isInteger(id) && id < 0` en lugar de `|| id <= 0`. Con `&&` no se frenaban ni `abc` ni `-5`, y con `< 0` pasaba el `0`.

**`GET /posts` y `GET /posts/:id`**

- En la validación del id de la ruta faltaba el `!` antes de `Number.isInteger`, y por eso todos los ids válidos respondían 400.
- La ruta no era `async` y llamaba al service sin `await`, así que respondía una Promise vacía (`{}`).
- Para el 404 comparaba `id === "undefined"`: la variable era la equivocada (tenía que ser `post`) y era el texto `"undefined"` en lugar del valor `undefined`.

**`POST /posts`**

- Comprobaba si el autor existía **después** de crear el post. Como `createPost` siempre devuelve el post creado, el 404 nunca se ejecutaba y quedaba guardado un post de un autor inexistente. Moví la búsqueda del autor (`getAuthorById`) antes de crear el post.
- Le pasaba al service `{ id_author }`, pero el service desestructura `author_id`, así que llegaba `undefined`. Aprendí que la forma corta `{ x }` equivale a `{ x: x }`, y que cuando el nombre de la propiedad y el de la variable son distintos hay que escribir `author_id: id_author`.

**`PUT /posts/:id`**

- Respondía 201 en lugar de 200: el 201 es solo para cuando se crea un recurso.
- Decisiones: si no mandan `published`, queda en `false` (PUT estricto, igual que `bio` en authors). Y comprobé primero el autor y después el post.

**`GET /posts/author/:authorId`**

- Intenté detectar "sin posts" con `!postsAuthor` y con `postsAuthor == []`. Ninguno funciona: `filter` siempre devuelve un array, `[]` es *truthy*, y los arrays se comparan por referencia, no por contenido. Además, que un autor no tenga posts no es un error: la respuesta correcta es 200 con un array vacío.
- Repasamos qué valores son *falsy*, y cuándo conviene `!valor` y cuándo una comparación explícita.

**Decisión: borrado en cascada.** Con arrays, al borrar un autor sus posts quedan huérfanos. Decidí no resolverlo en memoria, porque en la Fase 3 lo hace Postgres con el `ON DELETE CASCADE` del `setup.sql`.

## Fase 3: Conexión a PostgreSQL

- La IA me explicó qué es un `Pool` de conexiones, por qué `dotenv` se carga en la primera línea de `app.js` (los tests importan `app.js` sin pasar por `server.js`) y qué es SQL injection, que se evita con queries parametrizadas (`$1`, `$2`).
- Escribí `src/db/pool.js` y migré los services de authors y de posts a `pool.query`. Errores que encontré con la revisión:
  - En `getAuthorById` devolvía el objeto `result` entero en lugar de `result.rows[0]`. Con eso, el 404 nunca se ejecutaba, porque `result` siempre es un objeto.
  - En `getAllPosts` devolvía `result.rows[0]`, que es solo el primer post. Aprendí la regla: si la consulta busca uno, `rows[0]`; si busca varios, `rows`.
  - Agregué `ORDER BY` en un `DELETE`. `ORDER BY` solo va en los `SELECT` que devuelven listas.
  - En `getPostsByAuthor` ordené por `author_id`, pero todos los posts de esa consulta tienen el mismo autor, así que no ordenaba nada. Lo cambié a `ORDER BY id`.
  - En la misma función usé `author_id` (el nombre de la columna) en el array de valores, en lugar de `authorId` (la variable de JavaScript).
- Las horas de `created_at` salían corridas 3 horas. Cambié las columnas de `TIMESTAMP` a `TIMESTAMPTZ` para que se guarde la zona horaria.

## Fase 4: Validaciones y manejo de errores

- La IA me explicó cómo viaja un error con `next(err)`, cómo reconoce Express un middleware de errores (por tener 4 parámetros), por qué el orden en `app.js` importa, y la diferencia entre errores del cliente (4xx) y del servidor (5xx).
- Escribí `errorHandler`, `notFound`, `validateId`, `validateAuthor` y `validatePost`. Errores que encontré con la revisión:
  - En el `errorHandler` comparé `err.code === 23505` con un número, pero `err.code` es un texto, así que el `if` nunca entraba.
  - Puse el `notFound` después del `errorHandler`. El manejador de errores tiene que ir último, para atrapar los errores de todo lo anterior.
  - En `validateAuthor` usé `||` en lugar de `&&` entre el `typeof` y el `.trim()`. Con `||`, los valores que no eran texto llegaban al `.trim()` y la ruta respondía 500.
  - Pensé que un texto vacío (`""`) era `null`. Es un texto sin caracteres, y por eso hace falta validar con `.trim()` además del `typeof`.
- Decisión: la unicidad del email no se valida con un `SELECT` en la ruta, sino con el `UNIQUE` de la base, porque es lo único que garantiza que no haya duplicados si llegan dos pedidos al mismo tiempo.

## Fase 5: Tests

- **Decisión: Vitest en lugar de Jest.** La planificación inicial decía Jest, pero en la clase de testing se usa Vitest. Como la consigna pide tests con supertest sin fijar la librería, elegí Vitest para seguir lo visto en clase. Los matchers (`toBe`, `toEqual`, `toContain`...) son los mismos.
- La IA me explicó la diferencia entre tests unitarios y de endpoints, la estructura AAA (preparar, actuar, verificar), los matchers y `test.each`. Los tests los escribí yo, y la IA los revisó.
- Errores conceptuales que encontré con la revisión:
  - En `test.each` pasé los casos sueltos, sin el array que los envuelve. Vitest toma solo el primero como lista, y los demás casos nunca se prueban, aunque los tests salgan en verde.
  - En el test del POST llamé a `Date.now()` dos veces, en el `.send` y en el `expect`. Cada llamada da un número distinto, así que el email esperado nunca coincidía. Lo calculo una sola vez y lo guardo en una constante.
  - Comparé con `toEqual` el body del autor creado con el objeto que mandé, pero el body trae además `id`, `bio` y `created_at`. `toEqual` exige igualdad exacta; para "tiene por lo menos estas propiedades" va `toMatchObject`.
  - Usé `toContain` sobre `response.body`, que es un objeto. El texto del error está en `response.body.error`. También comparé ese texto con un objeto `{ error: ... }`: un string nunca es igual a un objeto.
  - Escribí `toHaveProperty(id)` sin comillas, y JavaScript buscaba una variable `id`. El nombre de la propiedad se pasa como texto.
  - Busqué partes de mensajes demasiado generales (`"not found"`), que también coinciden con el 404 de una ruta inexistente. El texto buscado tiene que distinguir ese caso de los demás.
  - Aprendí que los tests que crean registros tienen que poder correrse varias veces: por eso el email lleva `Date.now()`, para no chocar con el `UNIQUE` en la segunda corrida.

## Fase 6: Documentación OpenAPI

- **Decisión: escribir el `openapi.yaml` a mano** en lugar de generarlo con herramientas automáticas, porque esas herramientas detectan las rutas pero no las validaciones, los mensajes ni los códigos de respuesta.
- La IA me explicó la estructura de OpenAPI (`info`, `servers`, `paths`, `components`), qué es un `schema`, los tipos de datos y cómo se reutilizan schemas con `$ref`. Me guió endpoint por endpoint y revisó cada uno. Cuando la indentación del YAML me trabó, me pasó el archivo reorganizado con mi contenido, y también el schema de la respuesta 200 de `/posts/author/{id}` (un objeto con `author` y `posts`), que me explicó parte por parte.
- Errores conceptuales que encontré con la revisión:
  - Repetí secciones enteras (`paths`, `components`, `/authors`) para agregar cosas nuevas. Cada sección aparece una sola vez: lo nuevo se agrega adentro de la que ya existe.
  - Usé el schema `Author` en el `requestBody` del POST, pero el cliente no manda `id` ni `created_at`. Separé lo que se recibe (`AuthorInput`, `PostInput`) de lo que se devuelve (`Author`, `Post`). Los `...Input` van solo en `requestBody`.
  - Escribí `type: [string, null]` sin comillas: en YAML, `null` sin comillas es el valor vacío, no el nombre del tipo. Y en `published` escribí `type: [boolean, false]`, mezclando el tipo con el valor por defecto, que va aparte con `default: false`.
  - Puse `tags` y `parameters` adentro de una respuesta. Describen el endpoint, así que van al nivel del método, junto a `summary` y `responses`.
  - En el 400 del PUT de posts confundí el `id` de la URL con el `author_id` del body: son dos datos distintos, validados por middlewares distintos.

## Fase 7: Deploy en Railway

- La IA me guió paso a paso: crear el Postgres, habilitar su acceso público para correr `setup.sql` y `seed.sql` desde mi computadora con `psql`, agregar el repositorio y cargar las variables como referencias a las del Postgres (`${{Postgres.PGHOST}}`), sin cambiar el código.
- Aprendí la diferencia entre la URL interna (`postgres.railway.internal`, que usa la API dentro de Railway) y la pública (`DATABASE_PUBLIC_URL`, para conectarse desde afuera, que no se comparte porque incluye la contraseña).
- Error que encontré: creé el servicio de la API desde el botón *New* de la pantalla principal, y Railway lo puso en un proyecto separado del de la base. La red privada funciona solo dentro de un mismo proyecto, así que la API no podía conectarse. Borré ese proyecto y agregué el repositorio adentro del proyecto de la base, con *+ Add*.

## Fase 9: Extra credit (comentarios)

- **Decisiones de diseño, mías:**
  - Las dos claves foráneas de `comments` (`post_id` y `author_id`) son `NOT NULL` y llevan `ON DELETE CASCADE`. Para `author_id` evalué `SET NULL`, pero lo descarté: un comentario sin autor pierde contexto, y una crítica anónima no tiene el mismo peso que una firmada.
  - Elegí rutas anidadas (`/posts/:id/comments`) en lugar de un recurso `/comments` aparte, porque un comentario siempre pertenece a un post. El `GET` devuelve `{ post, comments }`, igual que `/posts/author/:id`.
- La IA me pasó los datos de prueba de los comentarios para `seed.sql`. La tabla, el service, el middleware y las rutas los escribí yo, y la IA los revisó.
- Errores conceptuales que encontré con la revisión:
  - En `getCommentsByPost` filtré por `id` (el del comentario) en lugar de `post_id`, y devolví `rows[0]` en lugar de `rows`.
  - En `validateComment` validé un `post_id` que no viene en el body (con rutas anidadas viaja en la URL y ya lo valida `validateId`), y después lo busqué en `req.params.post_id`, cuando el nombre del parámetro sale de la ruta (`:id`).
  - En Swagger describí la respuesta del `GET` como un array de comentarios, cuando la API devuelve un objeto con `post` y `comments`.
- En producción volví a correr `setup.sql` y `seed.sql` para crear la tabla ya que solo estamos trabajando con datos de prueba.
