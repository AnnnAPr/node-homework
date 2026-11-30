require("dotenv").config();
const request = require("supertest");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
const prisma = require("../db/prisma");
let agent;
let saveRes;
const { app, server } = require("../app");

beforeAll(async () => {
  // clear database
  await prisma.task.deleteMany(); // delete all tasks
  await prisma.user.deleteMany(); // delete all users
  agent = request.agent(app);
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

describe("register a user ", () => {
  let saveRes = null;
  it("46. it creates the user entry", async () => {
    const newUser = {
      name: "John Deere",
      email: "jdeere@example.com",
      password: "Pa$$word20",
    };
    saveRes = await agent.post("/api/users/register").send(newUser);
    expect(saveRes.status).toBe(201);
  });

  it("47. Registration returns an object with the expected name.", () => {
    expect(saveRes.body.user.name).toBe("John Deere");
  });

  it("48. returned object includes a csrfToken.", () => {
    expect(saveRes.body.csrfToken).toBeDefined();
  });

  let authToken = null;
  it("49. Can logon as the newly registered user.", async () => {
    const saveRes = await agent.post("/api/users/logon").send({
      email: "jdeere@example.com",
      password: "Pa$$word20",
    });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.email).toBe("jdeere@example.com");
    authToken = saveRes.body.csrfToken;
  });

  it("50.  Verify that you are logged in: /api/tasks should not return a 401", async () => {
    const saveRes = await agent.get("/api/tasks");
    expect(saveRes.status).not.toBe(401);
    expect(saveRes.status).toBe(200);
    expect(saveRes.body).toHaveProperty("tasks");
  });

  it("51. Verify that you can log out.", async () => {
    const res = await agent
      .post("/api/users/logoff")
      .set("X-CSRF-TOKEN", authToken);
    expect(res.status).toBe(200);

    const tasksRes = await agent.get("/api/tasks");
    expect(tasksRes.status).toBe(401);
  });
});
