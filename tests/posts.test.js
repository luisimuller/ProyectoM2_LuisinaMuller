import request from "supertest";
import app from "../src/app.js";
import { expect } from "vitest";

describe("POST /posts", () => {
  test("responde 404 si el autor no existe", async () => {
    const response = (await request(app).post("/posts")).send({
      title: "Mi primer post",
      content: "Contenido de prueba",
      author_id: 99999,
    });

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toContain("does not exist");
  });
});
