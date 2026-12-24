import request from "supertest";
import app from "../src/app.js";

describe("GET /authors/:id", () => {
  test("Responde 400 si id no es un número", async () => {
    const response = await request(app).get("/authors/abc");

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toContain("positive integer");
  });
});


