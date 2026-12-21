const express = require('express');
const authorsRouter = require('./routes/authors.routes');

const app = express();

app.use(express.json()); // middleware: convierte el body JSON de la request en req.body

app.get('/', (req, res) => {
  res.json({ message: 'API MiniBlog funcionando' });
});

app.use('/authors', authorsRouter); // todo lo que empiece con /authors lo maneja este router

module.exports = app; // exportamos la app SIN el listen