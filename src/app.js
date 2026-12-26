require("dotenv").config();
const express = require("express");
const authorsRouter = require("./routes/authors.routes");
const postsRouter = require("./routes/posts.routes");
const errorHandler = require("./middlewares/errorHandler");
const notFound = require("./middlewares/notFound");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");

const swaggerDocument = YAML.load("./openapi.yaml");
const app = express();

app.use(express.json());


app.get("/", (req, res) => {
  res.json({ message: "API MiniBlog funcionando" });
});

app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.use(notFound);
app.use(errorHandler);



module.exports = app; 
