const validateComment = (req, res, next) => {
  const { author_id, content } = req.body ?? {};
  const id_author = Number(author_id);
  const validate_id_author = Number.isInteger(id_author) && id_author > 0;
  const validateContent = typeof content === "string" && content.trim() !== "";

  if (!validate_id_author) {
    return res
      .status(400)
      .json({ error: "author_id must be a positive integer" });
  }

  if (!validateContent) {
    return res.status(400).json({ error: "content is required" });
  }

  next();
};

module.exports = validateComment;
