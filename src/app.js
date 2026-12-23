require("dotenv").config();
const express = require("express");
const authorsRouter = require("./routes/authors.routes");
const postsRouter = require("./routes/posts.routes");


const app = express();

app.use(express.json()); // middleware: convierte el body JSON de la request en req.body

app.get("/", (req, res) => {
  res.json({ message: "API MiniBlog funcionando" });
});

app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);

module.exports = app; // exportamos la app SIN el listen
