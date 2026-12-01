import { describe, it, expect, vi, beforeEach } from "vitest";
import { createRequire } from "module";
import request from "supertest";
import {
  validAdminCredentials,
  wrongPasswordCredentials,
  adminDbRecord,
} from "../fixtures/users.js";

const require = createRequire(import.meta.url);
const app = require("../../server");
const adminModel = require("../../models/adminModel");

describe("Integration: Auth Admin (/api/admin)", () => {
  beforeEach(() => {
    vi.spyOn(adminModel, "getByUsername").mockImplementation(async (username) =>
      username === adminDbRecord.username ? adminDbRecord : null
    );
  });

  it("berhasil login, menyimpan sesi (/me), lalu logout", async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post("/api/admin/login")
      .send(validAdminCredentials);

    expect(loginRes.status).toBe(200);
    expect(loginRes.body).toEqual({
      success: true,
      message: "Login berhasil",
      data: { id: 1, username: "admin" },
    });

    const meRes = await agent.get("/api/admin/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.data).toEqual({
      loggedIn: true,
      id: 1,
      username: "admin",
    });

    const logoutRes = await agent.post("/api/admin/logout");
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.message).toBe("Logout berhasil");

    const afterLogoutRes = await agent.get("/api/admin/me");
    expect(afterLogoutRes.body.data).toEqual({ loggedIn: false });
  });

  it("mengembalikan 400 jika username atau password kosong", async () => {
    const res = await request(app)
      .post("/api/admin/login")
      .send({ username: "", password: "" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Username dan password wajib diisi");
  });

  it("mengembalikan 401 jika password salah atau username tidak ditemukan", async () => {
    const resWrongPass = await request(app)
      .post("/api/admin/login")
      .send(wrongPasswordCredentials);

    expect(resWrongPass.status).toBe(401);
    expect(resWrongPass.body.message).toBe("Username atau password salah");

    const resUnknown = await request(app)
      .post("/api/admin/login")
      .send({ username: "tidakada", password: "Password123!" });

    expect(resUnknown.status).toBe(401);
    expect(resUnknown.body.message).toBe("Username atau password salah");
  });
});