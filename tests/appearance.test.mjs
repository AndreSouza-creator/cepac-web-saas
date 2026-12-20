import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { original, validAppearance, resolveAppearance, appearanceStyle } =
  createRequire(import.meta.url)("../.test-build/lib/appearance.js");

test("preferências pessoais herdam campo a campo, inclusive após mudança da plataforma", () => {
  const platform = {
    theme: "dark",
    accent: "#aaaaaa",
    button: "#ffffff",
    radius: 28,
  };
  const personal = { ...original, theme: "system", radius: 0 };
  assert.deepEqual(resolveAppearance(platform, personal), {
    ...platform,
    theme: "system",
    radius: 0,
  });
  assert.equal(
    resolveAppearance({ ...platform, accent: "#ffeeaa" }, personal).accent,
    "#ffeeaa",
  );
  assert.deepEqual(resolveAppearance(platform, original), platform);
  assert.equal(appearanceStyle(personal)["--site-radius"], "0px");
  assert.equal(appearanceStyle(platform)["--on-brand"], "#000");
  assert.equal(appearanceStyle(original)["--site-radius"], "initial");
});
test("aparência rejeita CSS arbitrário, temas inválidos e raios fora dos limites", () => {
  assert.ok(validAppearance(original));
  for (const patch of [
    { theme: "css" },
    { accent: "red" },
    { button: "#123456;color:red" },
    { radius: -1 },
    { radius: 1.5 },
    { radius: 65 },
    { radius: "20" },
  ])
    assert.equal(validAppearance({ ...original, ...patch }), false);
  assert.ok(
    validAppearance({
      ...original,
      theme: "light",
      accent: "#aAbBCC",
      radius: 64,
    }),
  );
});
