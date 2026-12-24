const errorHandler = (err, req, res, next) => {
  console.error(`${req.method} ${req.path}`,err);
  if (err.code === "23505") {
    return res.status(400).json({ error: "email is duplicated" });
  }
  if (err.code === "23503") {
    return res.status(400).json({ error: "author_id does not exist" });
  }
  return res.status(500).json({error:"internal server error" })
};

module.exports = errorHandler;
