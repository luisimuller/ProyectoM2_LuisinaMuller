const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  const validId = Number.isInteger(id) && id > 0;
  if (!validId) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }
  next();
};

module.exports = validateId;
