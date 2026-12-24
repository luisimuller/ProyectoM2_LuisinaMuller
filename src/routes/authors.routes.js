const express = require("express");
const authorsService = require("../services/authors.service");
const validateId = require("../middlewares/validateId");
const validateAuthor = require("../middlewares/validateAuthor");

const router = express.Router();

// GET /authors → listar autores
router.get("/", async (req, res, next) => {
  try {
    const authors = await authorsService.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", validateId, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const author = await authorsService.getAuthorById(id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.status(200).json(author);
  } catch (err) {
    next(err);
  }
});

router.post("/", validateAuthor, async (req, res, next) => {
  try {
    const { name, email, bio } = req.body;
    const newAuthor = await authorsService.createAuthor({ name, email, bio });
    res.status(201).json(newAuthor);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", validateId, validateAuthor, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, email, bio } = req.body;
    const updatedAuthor = await authorsService.updateAuthor(id, {
      name,
      email,
      bio,
    });
    if (!updatedAuthor) {
      return res.status(404).json({ error: "Author not found" });
    }
    return res.status(200).json(updatedAuthor);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", validateId, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const deletedAuthor = await authorsService.deleteAuthor(id);
    if (!deletedAuthor) {
      return res.status(404).json({ error: "Author not found" });
    }
    return res.status(200).json(deletedAuthor);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
