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

- La IA me pasó `setup.sql` y `seed.sql` y me explicó las constraints (PK, FK, NOT NULL, UNIQUE), el `ON DELETE CASCADE` y para qué sirve el índice en `posts(author_id)`.
- Ejecuté los scripts en SQL Shell y probé el CRUD a mano. Provoqué a propósito los errores de email duplicado (UNIQUE), autor inexistente (FK) y título nulo (NOT NULL), y probé el CASCADE borrando un autor.
- Consultas por problemas:
  - **Seed corrido dos veces:** fallaba el INSERT de autores por email duplicado, pero se duplicaban los posts. Aprendí que siempre se corre setup y después seed.
  - **Caracteres rotos en la consola de Windows:** la IA me explicó qué es `client_encoding`. Lo resolví con `chcp 1252` en `runpsql.bat` y con los mensajes de error de Postgres en inglés (`lc_messages`).

## Fase 2: Express con datos en memoria

La IA me pasó el primer endpoint (`GET /authors`) y su función en el service (`getAllAuthors`) como modelo. A partir de ese patrón escribí yo los demás endpoints y funciones, y la IA revisó mi código y me marcó los bugs.

**`PUT /authors/:id`**
- En la ruta llamaba a `authorsService(...)` en lugar de `authorsService.updateAuthor(...)`.
- En la validación del body usé `name || name.trim() !== ""` en lugar de `&&`. Con `||`, un nombre de solo espacios pasaba como válido, y si no mandaban `name` la app se rompía al llamar `.trim()` sobre `undefined`.

**`DELETE /authors/:id`**
- En el service (`deleteAuthor`) no frenaba el caso de un autor inexistente: `findIndex` devolvía `-1` y `splice(-1, 1)` borraba el **último** autor del array. Agregué la comprobación antes del `splice`.
- Intenté detectar el "no encontrado" con `!indexAuthor`, pero no sirve: `-1` es *truthy* y el índice `0` es *falsy*.
- En la validación del id de la ruta usé `!Number.isInteger(id) && id < 0` en lugar de `|| id <= 0`. Con `&&` no se frenaban ni `abc` ni `-5`, y con `< 0` pasaba el `0`.

**`GET /posts` y `GET /posts/:id`**
- En la validación del id de la ruta faltaba el `!` antes de `Number.isInteger`, y por eso todos los ids válidos respondían 400.
- La ruta no era `async` y llamaba al service sin `await`, así que respondía una Promise vacía (`{}`).
- Para el 404 comparaba `id === "undefined"`: la variable era la equivocada (tenía que ser `post`) y era el texto `"undefined"` en lugar del valor `undefined`.
