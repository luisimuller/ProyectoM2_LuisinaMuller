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

  test("el id es valido pero el autor no existe", async ()=>{
    const response = await request(app).get("/authors/99999");

    expect(response.statusCode).toBe(404);
    expect (response.body).toEqual({error:"Author not found"});
  });
});

describe("POST /authors",()=>{
    test("el autor fue creado correctamente", async()=>{
      const email_aleatorio= Date.now();
        const response =await request(app).post("/authors").send({name: "Sofía", email: `${email_aleatorio}@mail.com`});

        expect(response.statusCode).toBe(201);
        expect(response.body).toMatchObject({name: "Sofía", email: `${email_aleatorio}@mail.com`});
        expect(response.body).toHaveProperty("id");
    })
});