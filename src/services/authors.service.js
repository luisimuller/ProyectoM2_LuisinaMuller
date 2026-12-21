let authors = [
  { id: 1, name: 'Ana García', email: 'ana@example.com', bio: 'Escribe sobre tecnología', created_at: new Date().toISOString() },
  { id: 2, name: 'Bruno López', email: 'bruno@example.com', bio: 'Fan del café y del código', created_at: new Date().toISOString() },
  { id: 3, name: 'Carla Méndez', email: 'carla@example.com', bio: null, created_at: new Date().toISOString() },
];

let nextId = 4; // simula el SERIAL de Postgres

async function getAllAuthors() {
  return authors;
}

async function getAuthorById(id) {
  return authors.find((author) => author.id === Number(id));
}
async function createAuthor({ name, email, bio }) {
  const newAuthor = {
    id: nextId++,                       
    name,
    email,
    bio: bio ?? null,                   
    created_at: new Date().toISOString(),
  };
  authors.push(newAuthor);
  return newAuthor;
}

module.exports = { getAllAuthors, getAuthorById,createAuthor  };