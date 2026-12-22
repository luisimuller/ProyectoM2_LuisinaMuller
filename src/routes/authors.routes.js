const express = require("express");
const authorsService = require("../services/authors.service");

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

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const validId = Number.isInteger(id) && id > 0;
    if (!validId) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    const author = await authorsService.getAuthorById(id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.status(200).json(author);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, email, bio } = req.body;
    const validName = name && name.trim() !== "";
    const validEmail = email && email.trim() !== "";

    if (!validName || !validEmail) {
      return res.status(400).json({ error: "name and email are required" });
    }

    const newAuthor = await authorsService.createAuthor({ name, email, bio });
    res.status(201).json(newAuthor);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    const { name, email, bio } = req.body;
    const validName = name && name.trim() !== "";
    const validEmail = email && email.trim() !== "";
    if (!validName || !validEmail) {
      return res.status(400).json({ error: "name and email are required" });
    }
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

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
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
