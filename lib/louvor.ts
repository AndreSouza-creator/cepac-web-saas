export const permissions = {
  scales: "Ver escalas e roteiros",
  respond: "Responder às próprias escalas",
  plan: "Editar escalas, participantes e faltas",
  songs: "Ver repertório",
  music: "Cadastrar, importar e editar músicas",
  chat: "Ver mensagens e comentários",
  post: "Enviar mensagens e comentários",
  directory: "Ver membros e funções",
  invite: "Gerar convites",
  profile: "Editar meu perfil e indisponibilidades",
  reports: "Ver meus relatórios",
  settings: "Configurar ministério, equipes, funções, módulos e modelos",
  trash: "Ver lixeira e restaurar com permissão de edição",
  integrations: "Gerenciar tokens e enviar ao Holyrics",
  access: "Administrar perfis e membros",
};
export type Permission = keyof typeof permissions;
export type Member = {
  name: string;
  photo?: string;
  birthday?: string;
  whatsapp?: string;
  away: string[];
  role: string;
  team?: string;
  jobs: string[];
};
export type Song = {
  title: string;
  artist?: string;
  category?: string;
  key?: string;
  lyrics?: string;
  chords?: string;
  audio?: string;
  video?: string;
  photo?: string;
  deleted?: boolean;
};
export type Scale = {
  title: string;
  date: string;
  time: string;
  details: string;
  published?: "yes" | "no";
  confirmation?: "yes" | "no";
  palette?: string;
  people: Record<string, string>;
  answers: Record<string, string>;
  absent: string[];
  songs: string[];
  script: string;
  deleted?: boolean;
};
export type Group = { id: string; name: string };
export type MinistryData = Group & {
  version: number;

  uid: string;
  me: Member;
  cover: string;
  rights: Permission[];
  members?: Record<string, Member>;
  roles?: Record<string, { name: string; rights: Permission[] }>;
  scales?: Record<string, Scale>;
  songs?: Record<string, Song>;
  templates?: Record<
    string,
    { title: string; script: string; deleted?: boolean }
  >;
  chat?: Record<
    string,
    { text: string; author: string; created: string; scale?: string }
  >;
  tokens?: Record<string, { name: string; created: string }>;
  settings: {
    jobs: string[];
    teams: string[];
    categories: string[];
    disabled: string[];
  };
};
export function safeLink(value?: string) {
  try {
    const url = new URL(value || "");
    if (url.protocol === "https:") return url.href;
  } catch {}
}
export function parseSongs(input: string) {
  const rows = input
    .trim()
    .split(/\r?\n/)
    .filter((x) => x.trim())
    .map((row) => row.split(/[;\t]/).map((x) => x.trim()));
  if (/^t[ií]tulo$/i.test(rows[0]?.[0])) rows.shift();
  if (
    !rows.length ||
    rows.length > 200 ||
    rows.some((x) => !x[0] || x.length > 5)
  )
    return null;
  return rows.map(([title, artist, key, video, category]) => ({
    title,
    artist,
    key,
    video,
    category,
  }));
}
export function monthDays(date: string) {
  const [y, m] = date.split("-").map(Number);
  return {
    offset: new Date(y, m - 1, 1).getDay(),
    days: Array.from(
      { length: new Date(y, m, 0).getDate() },
      (_, i) => date.slice(0, 8) + String(i + 1).padStart(2, "0"),
    ),
  };
}
export function report(scales: Scale[], uid: string) {
  const mine = scales.filter((x) => !x.deleted && Object.hasOwn(x.people, uid));
  return {
    total: mine.length,
    confirmed: mine.length
      ? Math.round(
          (100 * mine.filter((x) => x.answers[uid] === "Confirmado").length) /
            mine.length,
        )
      : 0,
    absent: mine.filter((x) => x.absent.includes(uid)).length,
  };
}

export function calendarFile(
  events: {
    id: string;
    title: string;
    date: string;
    time: string;
    job: string;
  }[],
) {
  const escape = (s: string) =>
    s
      .replace(/\\/g, "\\\\")
      .replace(/[\r\n]+/g, "\\n")
      .replace(/[,;]/g, (x) => "\\" + x);
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CEPAC//Escalas//PT-BR",
    ...events.flatMap((e) => [
      "BEGIN:VEVENT",
      "UID:" + escape(e.id) + "@cepac",
      "DTSTAMP:" + stamp,
      "DTSTART;TZID=America/Sao_Paulo:" +
        e.date.replaceAll("-", "") +
        "T" +
        e.time.replace(":", "") +
        "00",
      "DURATION:PT1H",
      "SUMMARY:" + escape(e.title + " · " + e.job),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map((line) => {
      let out = "",
        bytes = 0;
      for (const c of line) {
        const n = new TextEncoder().encode(c).length;
        if (bytes + n > 75) {
          out += "\r\n ";
          bytes = 1;
        }
        out += c;
        bytes += n;
      }
      return out;
    })
    .join("\r\n");
}

export function suggestScale(data: MinistryData, date: string) {
  const past = Object.values(data.scales ?? {})
    .filter((s) => !s.deleted && s.date < date && s.published !== "no")
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const weekday = (day: string) => new Date(day + "T12:00").getDay();
  const source = past.find((s) => weekday(s.date) === weekday(date)) ?? past[0];
  if (!source) return;
  const people = Object.fromEntries(
    Object.entries(source.people).filter(
      ([id]) =>
        data.members?.[id] &&
        !data.members[id].away?.includes(date) &&
        !source.absent.includes(id) &&
        source.answers[id] !== "Recusado",
    ),
  );
  const songs = source.songs.filter(
    (id) => data.songs?.[id] && !data.songs[id].deleted,
  );
  return { people, songs, source: source.date };
}
