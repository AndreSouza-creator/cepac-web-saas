import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
const require = createRequire(import.meta.url);
const {
  default: Page,
  generateMetadata,
} = require("../.test-build/app/[[...path]]/page.js");
const { Internal, EventPage } = require("../.test-build/app/internal.js");
const { schedule, upcoming } = require("../.test-build/lib/schedule.js");
const c = require("../lib/content.json");
const local = require("../lib/data.json");
const props = (path) => ({
  params: Promise.resolve({ path: path.split("/").slice(1) }),
});
const render = async (path) => renderToStaticMarkup(await Page(props(path)));
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_PUBLISHABLE_KEY;
test("rotas, metadados, imagens e conteúdo público", async () => {
  for (const [path, meta] of Object.entries(c.pages)) {
    if (path.includes("{")) continue;
    const html = await render(path);
    assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    assert.equal((await generateMetadata(props(path))).title, meta.title);
    assert.doesNotMatch(
      html,
      /\*\*|###|\{[^}]+\}|<form|undefined|Área de Obreiros/,
    );
    for (const [, src] of html.matchAll(/(\/fotos\/\w+\.webp)/g))
      assert.ok(existsSync("public" + src), src);
  }
  for (const route of [
    "/privacidade",
    "/obreiros",
    "/agenda/inexistente",
    "/desconhecido",
  ])
    await assert.rejects(render(route), /404/);
});
test("a página inicial incorpora o perfil oficial e mantém o link direto", async () => {
  const home = await render("/");
  const frame = home
    .match(/<iframe[^>]*>/g)
    ?.find((tag) => tag.includes(`src="${c.links.Instagram}embed/"`));
  assert.ok(frame);
  assert.match(frame, /loading="lazy"/);
  assert.ok(home.includes(`href="${c.links.Instagram}"`));
});
test("caminhos de visita, mapa, oração presencial e contato", async () => {
  const home = await render("/");
  for (const url of [
    "/visita",
    "/agenda#semana",
    "/ministerios",
    "/oracao",
    "/a-igreja#nossa-historia",
  ])
    assert.ok(home.includes('href="' + url + '"'));
  const visit = await render("/visita");
  assert.equal(visit.split("<details>").length - 1, 4);
  for (const path of [
    "/visita",
    "/contato",
    "/agenda",
    "/agenda/tarde-da-vitoria",
  ])
    assert.ok(
      (await render(path)).includes(
        c.links["Como chegar"].replace("&", "&amp;"),
      ),
      path,
    );
  assert.match(visit, /Copiar endereço/);
  assert.match(await render("/oracao"), /Para orar pessoalmente/);
  assert.match(await render("/contato"), /instagram.com\/cepacchurch/);
});
test("inventário e navegação dos sete temas", async () => {
  const html = await render("/ministerios");
  const source = readFileSync("ministerios-cepac.html", "utf8");
  assert.equal(local.ministries.length, 37);
  assert.deepEqual(
    local.ministries.map((m) => m.name),
    [...source.matchAll(/<h3>(.*?)<\/h3>/g)].map((m) => m[1]),
  );
  assert.equal(html.split("Voltar aos temas").length - 1, 7);
  for (const m of local.ministries) assert.ok(html.includes(m.description));
});
test("exceção de domingo expira à meia-noite em São Paulo", () => {
  const change = [{ id: "celebracao", date: "2026-12-20", time: "10h" }];
  const week = schedule(local.weekly, change, new Date("2026-12-21T02:59:00Z"));
  assert.equal(week[1].time, "10h");
  assert.equal(week[0].time, "9h");
  assert.equal(
    schedule(local.weekly, change, new Date("2026-12-21T03:00:00Z"))[1].time,
    "10h15",
  );
  for (const path of ["/visita", "/agenda"]) {
    const html = renderToStaticMarkup(
      h(Internal, {
        path,
        body: c.pages[path].body,
        data: { ...local, week, future: [] },
      }),
    );
    assert.doesNotMatch(html, /10h15/);
    assert.match(html, /20 de dezembro/);
  }
});
test("agenda vazia, falha de conexão e recuperação", async (t) => {
  assert.match(await render("/"), /Nesta semana na CEPAC/);
  assert.match(await render("/agenda"), /Não há encontros especiais/);
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test";
  t.after(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_PUBLISHABLE_KEY;
  });
  const mock = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  const html = await render("/agenda");
  assert.match(html, /Tentar novamente/);
  assert.doesNotMatch(html, /Não há encontros especiais/);
  mock.mock.mockImplementation(async () => Response.json([]));
  assert.match(await render("/agenda"), /Não há encontros especiais/);
});
test("eventos futuros e ações condicionadas à situação", () => {
  const e = {
    title: "Teste",
    start: "2099-01-01T10:00:00-03:00",
    photo: "culto",
    registration: "https://example.invalid",
  };
  const next = { ...e, start: "2099-01-02T10:00:00-03:00" };
  const cancelled = { ...e, status: "cancelled" };
  assert.deepEqual(upcoming([next, cancelled, e, { start: "2020-01-01" }]), [
    e,
    next,
  ]);
  const show = (event) => renderToStaticMarkup(h(EventPage, { event }));
  assert.doesNotMatch(
    show(cancelled),
    /Fazer inscrição|Adicionar ao calendário|Abrir rota/,
  );
  assert.doesNotMatch(show({ ...e, status: "closed" }), /Fazer inscrição/);
  assert.match(show(e), /Fazer inscrição/);
});
test("pausa, retomada, teclado e ciclo dos destaques", () => {
  const { advance, keyCommand } = require("../.test-build/lib/carousel.js");
  let state = { index: 0, paused: false };
  function send(command) {
    state = advance(state, command, 3);
  }
  send("pause");
  send("timer");
  assert.deepEqual(state, { index: 0, paused: true });
  send("resume");
  send("timer");
  assert.deepEqual(state, { index: 1, paused: false });
  send(keyCommand("ArrowLeft"));
  send(keyCommand("ArrowLeft"));
  assert.deepEqual(state, { index: 2, paused: true });
  send(keyCommand("ArrowRight"));
  assert.deepEqual(state, { index: 0, paused: true });
  send(2);
  assert.equal(state.index, 2);
  assert.equal(keyCommand("Tab"), undefined);
});
test("três reflexões editoriais e vídeos oficiais", async () => {
  const html = await render("/mensagens");
  for (const key of ["Santidade", "Serviço", "Papel profético"])
    assert.ok(html.includes(c.links[key]));
  assert.match(html, /equipe editorial/);
});
