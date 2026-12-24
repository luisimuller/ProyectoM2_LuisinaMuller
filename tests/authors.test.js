import request from "supertest";
import app from "../src/app.js";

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
});
