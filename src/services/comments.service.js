const pool = require("../db/pool");

async function getCommentsByPost(postId) {
  const result = await pool.query(
    "SELECT*FROM comments WHERE post_id=$1 ORDER BY id",
    [postId],
  );
  return result.rows;
}

async function createComment({ author_id, post_id, content }) {
  const result = await pool.query(
    "INSERT INTO comments(author_id,post_id,content) VALUES ($1,$2,$3) RETURNING*",
    [author_id, post_id, content],
  );
  return result.rows[0];
}

module.exports = { getCommentsByPost, createComment };
