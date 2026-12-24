const validatePost = (req, res, next) => {
  const { title, content, author_id } = req.body??{};
  const id_author = Number(author_id);
  const validId = Number.isInteger(id_author) && id_author > 0;
  const validTitle = typeof title === "string" && title.trim() !== "";
  const validContent = typeof content === "string" && content.trim() !== "";
  if (!validId) {
    return res
      .status(400)
      .json({ error: "author_id must be a positive integer" });
  }
  if (!validTitle || !validContent) {
    return res.status(400).json({ error: "title and content are required" });
  }
  next();
};

module.exports = validatePost;
