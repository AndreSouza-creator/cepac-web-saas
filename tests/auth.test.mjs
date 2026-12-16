import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const { login, logout } = require("../.test-build/app/login/actions.js");
const Account = require("../.test-build/app/conta/page.js").default;
const { sessionClient } = require("../.test-build/lib/session.js");
const account = () => Account({ searchParams: Promise.resolve({}) });
const redirects = (path) => (error) => error.digest?.includes(";" + path + ";");

test("conta protegida, login, renovação e saída com Supabase simulado", async (t) => {
  process.env.SUPABASE_URL = "https://test.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test";
  const jar = new Map();
  t.mock.method(require("next/headers"), "cookies", async () => ({
    getAll: () => Array.from(jar.values()),
    set(name, value, options) {
      if (value) jar.set(name, { name, value, options });
      else jar.delete(name);
    },
  }));

  const user = { id: "123", email: "teste@example.invalid" };
  let renewed = false;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const path = new URL(url).pathname;
    if (path === "/auth/v1/user") return Response.json(user);
    if (path === "/auth/v1/logout") return new Response(null, { status: 204 });
    assert.equal(path, "/auth/v1/token");
    const body = JSON.parse(init.body);
    if (body.refresh_token) renewed = true;
    else if (body.password !== "senha de teste")
      return Response.json({ message: "invalid credentials" }, { status: 400 });
    return Response.json({
      user,
      access_token: renewed ? "updated" : "original",
      refresh_token: "refresh",
      token_type: "bearer",
      expires_in: 3600,
    });
  });

  await assert.rejects(account(), redirects("/login"));
  const form = new FormData();
  form.set("email", user.email);
  form.set("password", "errada");
  assert.match(await login("", form), /Confira/);
  assert.equal(jar.size, 0);
  form.set("password", "senha de teste");
  await assert.rejects(login("", form), redirects("/conta"));
  assert.equal([...jar.values()][0].options.httpOnly, true);
  assert.ok(renderToStaticMarkup(await account()).includes(user.email));
  const client = await sessionClient(true);
  const { data } = await client.auth.refreshSession();
  assert.equal(data.session?.access_token, "updated");
  await assert.rejects(logout(), redirects("/login"));
  assert.equal(jar.size, 0);
  await assert.rejects(account(), redirects("/login"));
});
