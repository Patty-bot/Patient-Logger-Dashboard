import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { InMemoryPatientRepository } from "../src/repositories/inMemoryPatientRepository.js";

describe("patient routes", () => {
  it("creates patient and returns 201", async () => {
    const repo = new InMemoryPatientRepository();
    const app = createApp(repo);

    const response = await request(app).post("/patients").send({
      name: "Jane",
      age: 33,
      sex: "FEMALE",
      contactInfo: "jane@example.com"
    });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Jane");
  });

  it("returns 404 when patient does not exist for symptom logging", async () => {
    const repo = new InMemoryPatientRepository();
    const app = createApp(repo);

    const response = await request(app).post("/patients/does-not-exist/symptoms").send({
      type: "BREAST_PAIN",
      severity: 2,
      occurredAt: "2026-02-21T00:00:00.000Z"
    });

    expect(response.status).toBe(404);
  });
});
