import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/server";

describe("Express Server - API Routes", () => {
  it("GET / should return web UI HTML", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/html/);
    expect(response.text).toContain('<h1>Excel Viewer</h1>');
  });

  it("GET /health should return ok status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(response.body.timestamp).toBeDefined();
  });

  it("POST /api/upload should reject invalid request body", async () => {
    const response = await request(app)
      .post("/api/upload")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_REQUEST");
  });

  it("POST /api/upload should reject file over 10MB", async () => {
    const response = await request(app)
      .post("/api/upload")
      .send({
        file: {
          name: "large.xlsx",
          size: 1024 * 1024 * 11, // 11MB
          buffer: Buffer.from([]),
        },
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("FILE_TOO_LARGE");
  });

  it("POST /api/upload should reject non-Excel files", async () => {
    const response = await request(app)
      .post("/api/upload")
      .send({
        file: {
          name: "test.txt",
          size: 1024,
          buffer: Buffer.from([]),
        },
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_EXCEL");
  });

  it("POST /api/upload should accept valid Excel file", async () => {
    const response = await request(app)
      .post("/api/upload")
      .send({
        file: {
          name: "test.xlsx",
          size: 1024 * 100,
          buffer: Buffer.from([]),
        },
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
  });

  it("GET /undefined-route should return 404", async () => {
    const response = await request(app).get("/undefined-route");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});
