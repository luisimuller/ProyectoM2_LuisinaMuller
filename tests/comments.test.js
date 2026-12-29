import request from "supertest";
import app from "../src/app.js";
describe("POST /posts/:id/comments", () => {
  test("Crea el comentario y responde 201", async () => {
    const newComment = {
      author_id: 1,
      content: "este es un comentario de prueba",
    };
    const response = await request(app)
      .post("/posts/1/comments")
      .send(newComment);

    expect(response.statusCode).toBe(201);
    expect(response.body).toMatchObject(newComment);
    expect(response.body).toHaveProperty("id");
  });
  test("Devuelve 404 si no encuentra el post", async () => {
    const newComment = {
      author_id: 1,
      content: "este es un comentario de prueba",
    };
    const response = await request(app)
      .post("/posts/999999/comments")
      .send(newComment);

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toContain("Post not found");
  });

  test.each([
    ["el content está vacío", { author_id: 1, content: "" }],
    ["el content solo contiene espacios", { author_id: 1, content: "  " }],
    ["falta el content", { author_id: 1 }],
  ])("Devuelve 400 si %s", async (motivo, body) => {
    const response = await request(app).post("/posts/1/comments").send(body);

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain("content is required");
  });

  test("devuelve 404 si no encuentra el autor", async () => {
    const newComment = {
      author_id: 99999,
      content: "Este es un comentario de prueba",
    };
    const response = await request(app)
      .post("/posts/1/comments")
      .send(newComment);

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toContain("Author not found");
  });
});

describe("GET /posts/:id/comments", () => {
  test("Responde 200 con el post encontrado y sus comentarios", async () => {
    const response = await request(app).get("/posts/1/comments");

    expect(response.statusCode).toBe(200);
    expect(response.body.post.id).toBe(1);
    expect(response.body.comments.length).toBeGreaterThan(0);
    expect(response.body.comments.every((c) => c.post_id === 1)).toBe(true);
  });

  test("Responde 404 si no encontró el post", async () => {
    const response = await request(app).get("/posts/99999/comments");

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toContain("Post not found");
  });

  test("Responde 200 con una lista vacía si el post no tiene comentarios", async () => {
    const response = await request(app).get("/posts/4/comments");

    expect(response.statusCode).toBe(200);
    expect(response.body.comments).toEqual([]);
  });
});
