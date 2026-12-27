SET client_encoding = 'UTF8';

INSERT INTO authors (name, email, bio) VALUES
    ('Ana García',   'ana@example.com',   'Escribe sobre tecnología'),
    ('Bruno López',  'bruno@example.com', 'Fan del café y del código'),
    ('Carla Méndez', 'carla@example.com', NULL);

INSERT INTO posts (author_id, title, content, published) VALUES
    (1, 'Mi primer post',       'Hola mundo desde el MiniBlog', true),
    (1, 'Aprendiendo SQL',      'Hoy vimos constraints y FKs',  true),
    (2, 'El mejor café',        'Un ranking muy subjetivo',     false),
    (3, 'Borrador',             'Todavía no lo termino',        false),
    (3, 'Postgres vs pgAdmin',  'SQL Shell alcanza y sobra',    true);

INSERT INTO comments (post_id, author_id, content) VALUES
    (1, 2, '¡Bienvenida al MiniBlog, Ana!'),
    (1, 3, 'Muy buen comienzo'),
    (2, 3, 'Las FKs me costaron al principio'),
    (2, 1, 'Gracias, Carla. ¡A mí también!'),
    (3, 1, 'Me tenés que pasar ese ranking'),
    (5, 2, 'Coincido, SQL Shell alcanza');