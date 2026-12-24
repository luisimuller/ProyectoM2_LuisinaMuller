const validateAuthor = (req, res, next) => {
  const { name,email } = req.body??{};
  const validateName = typeof name === "string" && name.trim() !== "";
  const validateEmail = typeof email === "string" && email.trim() !== "";
  if (!validateName || !validateEmail) {
    return res.status(400).json({ error: "name and email are required" });
  }
  next();
};


module.exports=validateAuthor;
