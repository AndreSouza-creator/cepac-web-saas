import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const {
  report,
  monthDays,
  parseSongs,
  safeLink,
} = require("../.test-build/lib/louvor.js");
test("calendário começa no domingo e cobre fevereiro bissexto", () => {
  assert.equal(monthDays("2026-12-16").offset, 2);
  assert.equal(monthDays("2024-02-01").days.at(-1), "2024-02-29");
});
test("importação e links do repertório", () => {
  assert.deepEqual(
    parseSongs("Título;Artista;Tom;Vídeo;Categoria\r\n A ; B ; E ; ; Louvor"),
    [{ title: "A", artist: "B", key: "E", video: "", category: "Louvor" }],
  );
  assert.equal(parseSongs(";sem título"), null);
  assert.equal(safeLink("javascript:alert(1)"), undefined);
  assert.equal(safeLink("https://youtu.be/abc"), "https://youtu.be/abc");
});
test("relatório separa pessoas, faltas e registros na lixeira", () => {
  const x = {
    people: { a: "Vocal" },
    absent: [],
    answers: { a: "Confirmado" },
  };
  assert.deepEqual(
    report(
      [
        x,
        { ...x, deleted: true },
        { ...x, people: { b: "Teclado" } },
        { ...x, answers: {}, absent: ["a"] },
      ],
      "a",
    ),
    { total: 2, confirmed: 50, absent: 1 },
  );
});

test("agenda privada escapa quebras de linha e limita os bytes de cada linha", () => {
  const { calendarFile } = require("../.test-build/lib/louvor.js");
  const file = calendarFile([
    {
      id: "a",
      date: "2026-12-16",
      time: "20:00",
      title: "Culto\r\nEND:VEVENT",
      job: "á".repeat(90),
    },
  ]);
  assert.equal(file.split("\r\nEND:VEVENT").length, 2);
  assert.ok(file.split("\r\n").every((x) => Buffer.byteLength(x) <= 75));
  assert.match(file, /20261216T200000/);
});

test("telas respeitam as permissões de leitura e gestão", () => {
  const { createElement: h } = require("react");
  const { renderToStaticMarkup: render } = require("react-dom/server");
  const { Context } = require("../.test-build/app/conta/louvor/shared.js");
  const { Schedules } = require("../.test-build/app/conta/louvor/schedules.js");
  const { Settings } = require("../.test-build/app/conta/louvor/settings.js");
  const { Repertoire } = require("../.test-build/app/conta/louvor/songs.js");
  const today = "2026-12-16";
  const me = {
    name: "Integrante",
    role: "member",
    jobs: ["Teclado"],
    away: [],
  };
  const d = {
    name: "Teste",
    me,
    uid: "a",
    members: { a: me },
    settings: { teams: [], jobs: [], categories: [], disabled: [] },
    roles: { member: { name: "Membro", rights: ["scales"] } },
    scales: {
      s: {
        title: "Culto de quarta",
        date: today,
        time: "20:00",
        people: { a: "Teclado" },
        songs: [],
        answers: { a: "Confirmado" },
      },
    },
  };
  function page(component, admin) {
    return render(
      h(
        Context.Provider,
        { value: { d, can: (x) => admin || ["scales", "songs"].includes(x) } },
        h(component, { today }),
      ),
    );
  }
  assert.match(page(Schedules, false), /Culto de quarta/);
  assert.match(page(Schedules, false), /Confirmado/);
  for (const [component, pattern] of [
    [Schedules, /＋ Escala/],
    [Settings, /Perfis e permissões/],
    [Repertoire, /Adicionar música/],
  ]) {
    assert.doesNotMatch(page(component, false), pattern);
    assert.match(page(component, true), pattern);
  }
});
