const express = require("express");
const postsService = require("../services/posts.service");
const authorsService = require("../services/authors.service");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const posts = await postsService.getAllPosts();
    return res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    const post = await postsService.getPostById(id);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    return res.status(200).json(post);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, content, author_id, published } = req.body;
    const id_author = Number(author_id);
    const validId = Number.isInteger(id_author) && id_author > 0;
    const validTitle = title && title.trim() !== "";
    const validContent = content && content.trim() !== "";

    if (!validId) {
      return res
        .status(400)
        .json({ error: "author_id must be a positive integer" });
    }
    if (!validTitle || !validContent) {
      return res.status(400).json({ error: "title and content are required" });
    }
    const author = await authorsService.getAuthorById(id_author);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    const newPost = await postsService.createPost({
      title,
      content,
      author_id: id_author,
      published,
    });

    return res.status(201).json(newPost);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, content, author_id, published } = req.body;
    const id_author = Number(author_id);
    const validId = Number.isInteger(id) && id > 0;
    const validId_Author = Number.isInteger(id_author) && id_author > 0;
    const validTitle = title && title.trim() !== "";
    const validContent = content && content.trim() !== "";

    if (!validId) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    if (!validId_Author) {
      return res
        .status(400)
        .json({ error: "author_id must be a positive integer" });
    }
    if (!validTitle || !validContent) {
      return res.status(400).json({ error: "title and content are required" });
    }
    const author = await authorsService.getAuthorById(id_author);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    const updatedPost = await postsService.updatePost(id, {
      title,
      content,
      author_id: id_author,
      published,
    });
    if (updatedPost === undefined) {
      return res.status(404).json({ error: "Post not found" });
    }
    return res.status(200).json(updatedPost);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const validId = Number.isInteger(id) && id > 0;
    if (!validId) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    const postDeleted = await postsService.deletePost(id);
    if (postDeleted === undefined) {
      return res.status(404).json({ error: "Post not found" });
    }
    return res.status(200).json(postDeleted);
  } catch (err) {
    next(err);
  }
});

router.get("/author/:authorId", async (req, res, next) => {
  try {
    const authorId = Number(req.params.authorId);
    const validAuthorId = Number.isInteger(authorId) && authorId > 0;
    if (!validAuthorId) {
      return res
        .status(400)
        .json({ error: "authorId must be a positive integer" });
    }
    const author = await authorsService.getAuthorById(authorId);
    if (!author) {
      return res.status(404).json({error:"Author not found"});
    }
    const posts = await postsService.getPostsByAuthor(authorId);
    return res.status(200).json({author,posts})

  } catch (err) {
    next(err);
  }
});

module.exports = router;
