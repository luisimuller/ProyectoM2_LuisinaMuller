const express = require("express");
const postsService = require("../services/posts.service");
const authorsService = require("../services/authors.service");
const commentsService = require("../services/comments.service");
const validateId = require("../middlewares/validateId");
const validatePost = require("../middlewares/validatePost");
const validateComment = require("../middlewares/validateComment");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const posts = await postsService.getAllPosts();
    return res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", validateId, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const post = await postsService.getPostById(id);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    return res.status(200).json(post);
  } catch (err) {
    next(err);
  }
});

router.post("/", validatePost, async (req, res, next) => {
  try {
    const { title, content, author_id, published } = req.body;
    const id_author = Number(author_id);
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

router.put("/:id", validateId, validatePost, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, content, author_id, published } = req.body;
    const id_author = Number(author_id);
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

router.delete("/:id", validateId, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const postDeleted = await postsService.deletePost(id);
    if (postDeleted === undefined) {
      return res.status(404).json({ error: "Post not found" });
    }
    return res.status(200).json(postDeleted);
  } catch (err) {
    next(err);
  }
});

router.get("/author/:id", validateId, async (req, res, next) => {
  try {
    const authorId = Number(req.params.id);
    const author = await authorsService.getAuthorById(authorId);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    const posts = await postsService.getPostsByAuthor(authorId);
    return res.status(200).json({ author, posts });
  } catch (err) {
    next(err);
  }
});

router.get("/:id/comments", validateId, async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const post = await postsService.getPostById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    const comments = await commentsService.getCommentsByPost(postId);
    return res.status(200).json({ post, comments });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/:id/comments",
  validateId,
  validateComment,
  async (req, res, next) => {
    try {
      const postId = Number(req.params.id);
      const { author_id, content } = req.body;
      const id_author = Number(author_id);
      const author = await authorsService.getAuthorById(id_author);
      const post = await postsService.getPostById(postId);

      if (!author) {
        return res.status(404).json({ error: "Author not found" });
      }
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      const comment = await commentsService.createComment({
        author_id: id_author,
        post_id: postId,
        content,
      });
      return res.status(201).json(comment);
    } catch (err) {
      next(err);
    }
  },
);

module.exports = router;
