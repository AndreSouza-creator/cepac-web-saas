import { readFileSync, writeFileSync } from "node:fs";
const sections = readFileSync("copywriting-cepac.md", "utf8").split(
  /^## \d+ · /m,
);
const links = Object.fromEntries(
  [...sections[18].matchAll(/^- (.+) → (https:.+)$/gm)].map(([, k, v]) => [
    k,
    v,
  ]),
);
const pages = {};
const blocks = {};
for (let n = 1; n <= 17; n++) {
  const raw = sections[n];
  const meta = raw.match(
    /> Rota (\S+) · Título(?: do navegador)? “(.+?)”\.(?: Descrição “(.+?)”)?/,
  );
  const lines = (blocks[n] = raw
    .split("\n")
    .slice(1)
    .filter((l) => l && !l.startsWith(">")));
  if (meta)
    pages[meta[1]] = { title: meta[2], description: meta[3] || lines[1] };
}
const [nav, , brand, name, address, , about, more, near, stay] = blocks[1];
const home = blocks[2];
const actions = (s) => s.replaceAll("**", "").split(" · ");
const highlights = ["culto", "casa", "intercessao"].map((photo, i) => ({
  photo,
  label: home[i * 3].slice(4),
  title: home[i * 3 + 1].slice(2),
  actions: actions(home[i * 3 + 2]),
}));
const ministries = [];
let theme;
for (const line of blocks[5].slice(2, -3)) {
  if (line.startsWith("### ")) theme = line.slice(4);
  else if (line.startsWith("#### "))
    ministries.push({ theme, name: line.slice(5) });
  else ministries.at(-1).description = line;
}
const weekly = ["ebd", "celebracao", "tarde-da-vitoria", "quarta"].map(
  (id, i) => {
    const [day, time] = blocks[10][3 + i * 3].slice(5).split(" · ");
    return {
      id,
      day,
      time,
      weekday: [0, 0, 1, 3][i],
      name: blocks[10][4 + i * 3],
      description: blocks[10][5 + i * 3],
    };
  },
);
const messages = ["Santidade", "Serviço", "Papel profético"].map((key, i) => ({
  title: blocks[12][3 + 3 * i].slice(5),
  question: blocks[12][4 + 3 * i],
  action: actions(blocks[12][5 + 3 * i])[0],
  url: links[key],
}));
const data = {
  highlights,
  weekly,
  exceptions: [],
  events: [],
  ministries,
  messages,
};
const content = {
  nav: nav.split(" · "),
  name,
  address,
  more: more.split(" · ").slice(0, -1),
  stay: stay.split(" · "),
  links,
  pages,
  home,
  support: blocks[17],
  event: blocks[11].slice(0, 14),
  agenda: blocks[10].slice(15),
};
for (const [n, path] of Object.keys(pages).entries()) {
  const b = blocks[n + 2];
  pages[path].body =
    {
      2: [],
      5: [...b.slice(0, 2), ...b.slice(-3)],
      10: b.slice(0, 3),
      11: [],
      12: [...b.slice(0, 3), ...b.slice(12)],
      13: b.slice(0, 5),
      14: [...b.slice(0, 7), b.find((x) => x.startsWith("Para marcar"))],
    }[n + 2] || b;
}
for (const [file, obj] of Object.entries({ content, data }))
  writeFileSync("lib/" + file + ".json", JSON.stringify(obj, null, 2) + "\n");
const rows = Object.entries(data).flatMap(([kind, items]) =>
  items.map(
    (item, i) =>
      "('" +
      kind +
      "'," +
      i +
      ",'" +
      JSON.stringify(item).replaceAll("'", "''") +
      "',true)",
  ),
);
writeFileSync(
  "supabase/seed.sql",
  "insert into public.cepac (kind, position, payload, published) values\n" +
    rows.join(",\n") +
    "\non conflict (kind, position) do nothing;\n",
);
