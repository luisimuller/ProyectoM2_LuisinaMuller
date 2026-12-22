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

module.exports = { getAllPosts, getPostById, createPost };
