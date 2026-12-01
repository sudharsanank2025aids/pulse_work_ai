import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import app from "../src/app.js";
import { createTaskSchema, createUserSchema } from "../src/validation.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("health endpoint includes Helmet security headers", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "http://localhost:5173" },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-security-policy") !== null, true);
  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("CORS rejects origins outside the configured allowlist", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://untrusted.example" },
  });

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: "Origin not allowed" });
});

test("CRUD input schemas sanitize text and reject mass-assignment fields", () => {
  const user = createUserSchema.parse({
    name: "<b>Olivia Rhye</b>",
    email: "OLIVIA@example.com",
  });
  assert.equal(user.name, "Olivia Rhye");
  assert.equal(user.email, "olivia@example.com");
  assert.throws(() => createUserSchema.parse({
    name: "Olivia Rhye",
    email: "olivia@example.com",
    isAdmin: true,
  }), { name: "ZodError" });

  const task = createTaskSchema.parse({
    title: "  Ship the dashboard  ",
    project: "Product design",
    assignee: "507f1f77bcf86cd799439011",
    priority: "High",
    dueDate: "2026-12-01",
  });
  assert.equal(task.title, "Ship the dashboard");
  assert.throws(() => createTaskSchema.parse({
    ...task,
    dueDate: "2026-02-31",
  }), { name: "ZodError" });
});

test("invalid JSON requests receive a client error from global middleware", async () => {
  const response = await fetch(`${baseUrl}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid",
  });

  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "Invalid JSON request body");
});

test("unknown API routes use the global not-found handler", async () => {
  const response = await fetch(`${baseUrl}/api/missing`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Route not found" });
});
