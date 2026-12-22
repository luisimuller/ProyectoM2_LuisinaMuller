let posts = [
  {
    id: 1,
    author_id: 1,
    title: "Mi primer post",
    content: "Hola mundo desde el MiniBlog",
    published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    author_id: 1,
    title: "Aprendiendo SQL",
    content: "Hoy vimos constraints y FKs",
    published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    author_id: 2,
    title: "El mejor café",
    content: "Un ranking muy subjetivo",
    published: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 4,
    author_id: 3,
    title: "Borrador",
    content: "Todavía no lo termino",
    published: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 5,
    author_id: 3,
    title: "Postgres vs pgAdmin",
    content: "SQL Shell alcanza y sobra",
    published: true,
    created_at: new Date().toISOString(),
  },
];
let nextPostId = 6;

async function getAllPosts() {
  return posts;
}

async function getPostById(id) {
  return posts.find((post) => post.id === Number(id));
}

async function createPost({ title, content, author_id, published }) {
  const newPost = {
    id: nextPostId++,
    title,
    content,
    author_id,
    published: published ?? false,
    created_at: new Date().toISOString(),
  };
  posts.push(newPost);
  return newPost;
}
async function updatePost(id, { title, content, author_id, published }) {
  const post = posts.find((post) => post.id === id);
  if (!post) {
    return undefined;
  }
  post.title = title;
  post.content = content;
  post.author_id = author_id;
  post.published = published ?? false;
  return post;
}

async function deletePost(id) {
  const indexPost = posts.findIndex((post) => post.id === id);
  if (indexPost < 0) {
    return undefined;
  }
  const postDeleted = posts[indexPost];
  posts.splice(indexPost, 1);
  return postDeleted;
}

async function getPostsByAuthor(authorId){
  const postsAuthor = posts.filter((post)=>post.author_id===authorId);
  return postsAuthor;
}

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost,getPostsByAuthor };
