import request from "supertest";
import app from "../src/app.js";
import { expect } from "vitest";

describe("GET /authors/:id", () => {
  test.each([
    ["abc", "no es un número"],
    ["0", "es cero"],
    ["-8", "es negativo"],
    ["1.5", "no es entero"],
  ])("Responde 400 si el id %s (%s)", async (id, motivo) => {
    const response = await request(app).get(`/authors/${id}`);

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain("positive integer");
  });

  test("el id es valido pero el autor no existe", async () => {
    const response = await request(app).get("/authors/99999");

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({ error: "Author not found" });
  });
});

describe("POST /authors", () => {
  test("el autor fue creado correctamente", async () => {
    const email_aleatorio = Date.now();
    const response = await request(app)
      .post("/authors")
      .send({ name: "Sofía", email: `${email_aleatorio}@mail.com` });

    expect(response.statusCode).toBe(201);
    expect(response.body).toMatchObject({
      name: "Sofía",
      email: `${email_aleatorio}@mail.com`,
    });
    expect(response.body).toHaveProperty("id");
  });

  test.each([
    ["falta el name", { email: "marcos@mail.com" }],
    ["falta el email", { name: "Marcos" }],
    ["email está vacío", { name: "Estela", email: "" }],
    ["name está vacío", { name: "", email: "sol@mail.com" }],
    ["name no es un string", { name: 5, email: "cinco@mail.com" }],
    [
      "name es un string solo con espacios",
      { name: "  ", email: "cinco@mail.com" },
    ],
  ])("responde 400 si %s", async (motivo, body) => {
    const response = await request(app).post("/authors").send(body);

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain("are required");
  });

  test.each([
    ["el email no contiene @", { name: "Alba", email: "albamail.com" }],
    ["el email no tiene extensión", { name: "Alba", email: "alba@mail" }],
    [
      "el email no tiene nada adelante del @",
      { name: "Alba", email: "@mail.com" },
    ],
    ["el email finaliza en el punto", { name: "Alba", email: "alba@mail." }],
    [
      "el email no tiene nada entre el @ y el .",
      { name: "Alba", email: "alba@.com" },
    ],
    ["el email tiene un espacio", { name: "Alba", email: "alba @mail.com" }],
  ])("responde 400 si %s", async (motivo, body) => {
    const response = await request(app).post("/authors").send(body);

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain("format is invalid");
  });
  test("responde 400 si el email está duplicado", async () => {
    const email_constante = Date.now();
    const response1 = await request(app)
      .post("/authors")
      .send({ name: "alba", email: `${email_constante}@mail.com` });
    const response2 = await request(app)
      .post("/authors")
      .send({ name: "alba", email: `${email_constante}@mail.com` });

    expect(response1.statusCode).toBe(201);
    expect(response1.body).toMatchObject({
      name: "alba",
      email: `${email_constante}@mail.com`,
    });

    expect(response2.statusCode).toBe(400);
    expect(response2.body.error).toContain("is duplicated");
  });
});
