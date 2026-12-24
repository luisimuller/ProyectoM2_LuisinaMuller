# Registro de uso de IA

**Autora:** Luisina Müller · **Herramienta:** Claude (Anthropic), usado como tutor

## Planificación

Al empezar, diagramamos juntos con la IA las fases del proyecto a partir de la consigna y la rúbrica, para llegar a la entrega:

0. Preparación: repo, dependencias y estructura de carpetas
1. Base de datos: scripts `setup.sql` y `seed.sql`
2. Express con datos en memoria: los 11 endpoints
3. Conexión a PostgreSQL con `pg`
4. Validaciones y middleware de errores
5. Tests con Jest y supertest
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
