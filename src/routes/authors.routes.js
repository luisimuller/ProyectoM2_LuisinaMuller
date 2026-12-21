const express = require('express');
const authorsService = require('../services/authors.service');

const router = express.Router();

// GET /authors → listar autores
router.get('/', async (req, res, next) => {
  try {
    const authors = await authorsService.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    next(err); 
  }
});


router.get('/:id', async (req, res, next) => {
  try {
    const author = await authorsService.getAuthorById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Autor no encontrado' });
    }
    res.status(200).json(author);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, bio } = req.body;

    if (!name || name.trim() === '' || !email || email.trim() === '') {
      return res.status(400).json({ error: 'name y email son obligatorios' });
    }

    const newAuthor = await authorsService.createAuthor({ name, email, bio });
    res.status(201).json(newAuthor);
  } catch (err) {
    next(err);
  }
});

module.exports = router;