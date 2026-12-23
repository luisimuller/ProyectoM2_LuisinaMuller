require("dotenv").config();
const express = require("express");
const authorsRouter = require("./routes/authors.routes");
const postsRouter = require("./routes/posts.routes");
const errorHandler = require("./middlewares/errorHandler");
const notFound = require("./middlewares/notFound")


const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API MiniBlog funcionando" });
});

app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);
app.use(notFound);
app.use(errorHandler);


module.exports = app; 
