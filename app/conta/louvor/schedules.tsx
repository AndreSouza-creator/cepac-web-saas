import { FiThumbsUp, FiMusic, FiMessageSquare } from "react-icons/fi";
import { useState } from "react";
import { monthDays, safeLink, type Scale } from "../../../lib/louvor";
import { Avatar, Delete, Field, Form, localDate, useMinistry } from "./shared";
import { SongRow } from "./songs";
export function Messages({ scale }: { scale?: string }) {
  const { d, can, run } = useMinistry();
  const [text, setText] = useState("");
  const list = Object.entries(d.chat || {})
    .filter(([, x]) => x.scale === scale || (!scale && !x.scale))
    .sort((a, b) => a[1].created.localeCompare(b[1].created));
  return (
    <div className="card">
      <h2>{scale ? "Comentários" : "Mural do ministério"}</h2>
      {!list.length && <p>Nenhuma mensagem ainda.</p>}
      {list.map(([id, x]) => (
        <div key={id}>
          <strong>{d.members?.[x.author]?.name || "Ex-membro"}</strong>
          <small>
            {new Date(x.created).toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
          </small>
          <pre>{x.text}</pre>
        </div>
      ))}
      {can("post") && (
        <Form
          label="Enviar"
          save={() => run("post", { scale, text }, () => setText(""))}
        >
          <textarea
            aria-label="Mensagem"
            placeholder="Escreva uma mensagem"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            required
          />
        </Form>
      )}
    </div>
  );
}
export function Schedules({
  today,
  mine = false,
  seeAll,
}: {
  today: string;
  mine?: boolean;
  seeAll?: () => void;
}) {
  const { d, can } = useMinistry();
  const [day, setDay] = useState(today);
  const [list, setList] = useState(mine);
  const [id, select] = useState("");
  const [editing, edit] = useState(false);
  const scale = d.scales?.[id];
  const events = Object.entries(d.scales || {})
    .filter(([, s]) => !s.deleted && (!mine || Object.hasOwn(s.people, d.uid)))
    .sort((a, b) =>
      (a[1].date + a[1].time).localeCompare(b[1].date + b[1].time),
    );
  const { offset, days } = monthDays(day);
  const visible = events.filter(([, s]) =>
    list
      ? mine
        ? s.date >= today
        : s.date.startsWith(day.slice(0, 7))
      : s.date === day,
  );
  function move(delta: number) {
    const date = new Date(day + "T12:00");
    date.setDate(1);
    date.setMonth(date.getMonth() + delta);
    setDay(date.toLocaleDateString("sv-SE"));
  }
  if (editing && can("plan"))
    return (
      <Editor
        day={day}
        id={id}
        scale={scale}
        close={() => edit(false)}
        saved={(next) => {
          select(next);
          edit(false);
        }}
      />
    );
  if (scale && !scale.deleted)
    return (
      <Detail
        id={id}
        s={scale}
        back={() => select("")}
        edit={() => edit(true)}
      />
    );
  function renderEvent([key, s]: [string, Scale]) {
    const ids = Object.keys(s.people);
    const { weekday, month, relative } = dateLabel(s.date, today);
    const label = weekday + ", " + Number(s.date.slice(-2)) + " " + month;
    return (
      <button className="card event" key={key} onClick={() => select(key)}>
        <span className="event-line">
          <span>
            {list && label + " · "}
            {s.time}
          </span>
          {list && <span className="relative-day">{relative}</span>}
        </span>
        <span className="event-name">{s.title}</span>
        <span className="event-line">
          <span>
            {Object.hasOwn(s.people, d.uid)
              ? s.people[d.uid] || "Equipe"
              : "Você não participa"}
          </span>
          <span>
            {ids.slice(0, 5).map((uid) => (
              <Avatar key={uid} person={d.members?.[uid]} />
            ))}
            {ids.length > 5 && (
              <span className="avatar">+{ids.length - 5}</span>
            )}
          </span>
        </span>
        <span className="event-line">
          <span className="counts">
            <span title="Confirmados">
              <FiThumbsUp />{" "}
              {ids.filter((uid) => s.answers[uid] === "Confirmado").length}/
              {ids.length}
            </span>
            {can("songs") && (
              <span title="Músicas">
                <FiMusic /> {s.songs.length}
              </span>
            )}
            {can("chat") && (
              <span title="Comentários">
                <FiMessageSquare />{" "}
                {
                  Object.values(d.chat ?? {}).filter((m) => m.scale === key)
                    .length
                }
              </span>
            )}
          </span>
          {ids.includes(d.uid) && (
            <strong data-confirmed={s.answers[d.uid] === "Confirmado"}>
              {s.answers[d.uid] || "Pendente"}
            </strong>
          )}
        </span>
      </button>
    );
  }
  if (seeAll)
    return (
      <>
        <div className="dash-heading">
          <h2>
            Minhas escalas <span>{visible.length}</span>
          </h2>
          <button onClick={seeAll}>Ver todas</button>
        </div>
        <p className="subtitle">Próximas</p>
        {!visible.length && <p>Nenhuma escala neste período.</p>}
        <div className="upcoming">{visible.slice(0, 3).map(renderEvent)}</div>
      </>
    );
  return (
    <>
      {mine ? (
        <h2>Minhas próximas escalas</h2>
      ) : (
        <>
          <div className="row">
            <button
              onClick={() => {
                setDay(today);
                setList(false);
              }}
            >
              Hoje
            </button>
            <button onClick={() => setList(!list)}>
              {list ? "Calendário" : "Lista mensal"}
            </button>
            {can("plan") && (
              <button
                className="primary"
                onClick={() => {
                  select("");
                  edit(true);
                }}
              >
                ＋ Escala
              </button>
            )}
          </div>
          <div className="card">
            <div className="row">
              <button aria-label="Mês anterior" onClick={() => move(-1)}>
                ‹
              </button>
              <strong>
                {new Date(day + "T12:00").toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>
              <button aria-label="Próximo mês" onClick={() => move(1)}>
                ›
              </button>
            </div>
            {!list && (
              <div className="calendar">
                {["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((x) => (
                  <span key={x}>{x}</span>
                ))}
                {days.map((x, i) => {
                  const count = events.filter(([, s]) => s.date === x).length;
                  return (
                    <button
                      key={x}
                      aria-label={localDate(x) + ", " + count + " escalas"}
                      style={
                        i === 0 ? { gridColumnStart: offset + 1 } : undefined
                      }
                      aria-pressed={x === day}
                      onClick={() => setDay(x)}
                    >
                      {i + 1}
                      {count > 0 && <i />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {!list && (
            <h2>
              {localDate(day)}
              {day === today && <small>Hoje</small>}
            </h2>
          )}
        </>
      )}
      {!visible.length && <p>Nenhuma escala neste período.</p>}
      {visible.map(renderEvent)}
    </>
  );
}
function dateLabel(day: string, today: string) {
  const date = new Date(day + "T12:00");
  const delta = (Date.parse(day) - Date.parse(today)) / 86400000;
  return {
    weekday: date
      .toLocaleDateString("pt-BR", { weekday: "long" })
      .replace("-feira", ""),
    month: date
      .toLocaleDateString("pt-BR", {
        month: "short",
        year: day.slice(0, 4) !== today.slice(0, 4) ? "numeric" : undefined,
      })
      .replace(".", ""),
    relative: new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" }).format(
      delta,
      "day",
    ),
  };
}
function Editor({
  id,
  day,
  scale: s,
  close,
  saved,
}: {
  id: string;
  day: string;
  scale?: Scale;
  close: () => void;
  saved: (id: string) => void;
}) {
  const { d, run, can } = useMinistry();
  const [songs, setSongs] = useState(s?.songs || []);
  const [script, setScript] = useState(s?.script || "");
  const [date, setDate] = useState(s?.date || day);
  return (
    <div className="card">
      <button onClick={close}>← Cancelar</button>
      <h2>{s ? "Editar escala" : "Nova escala"}</h2>
      <Form
        save={(v, f) => {
          const people = Object.fromEntries(
            Object.keys(d.members || {})
              .filter((uid) => v[uid])
              .map((uid) => [uid, v[uid]]),
          );
          run(
            "save",
            {
              kind: "scales",
              id: id || undefined,
              body: {
                title: v.title,
                time: v.time,
                date,
                details: v.details,
                people,
                songs,
                script,
                absent: f
                  .getAll("absent")
                  .filter((x) => Object.hasOwn(people, String(x))),
              },
            },
            saved,
          );
        }}
      >
        <Field name="title" label="Encontro" value={s?.title} required />
        <div className="row">
          <label>
            Data
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <Field
            name="time"
            label="Horário"
            type="time"
            required
            value={s?.time || "20:00"}
          />
        </div>
        {s && <small>Alterar data ou horário reinicia as confirmações.</small>}
        <Field name="details" type="area" label="Detalhes" value={s?.details} />
        <h3>Participantes</h3>
        <p>Selecione a função de quem vai participar.</p>
        {Object.entries(d.members || {}).map(([uid, m]) => (
          <div key={uid}>
            <Field
              name={uid}
              label={
                m.name +
                (m.team ? " · " + m.team : "") +
                (m.away.includes(date) ? " · Indisponível" : "")
              }
              value={s?.people[uid]}
              options={[
                ...new Set([
                  ...m.jobs,
                  ...d.settings.jobs,
                  s?.people[uid] || "Participante",
                ]),
              ]}
            />
            {s && (
              <label>
                <input
                  type="checkbox"
                  name="absent"
                  value={uid}
                  defaultChecked={s.absent.includes(uid)}
                />{" "}
                Registrar falta
              </label>
            )}
          </div>
        ))}
        {can("songs") && (
          <>
            <h3>Músicas</h3>
            {songs.map((song, i) => (
              <div className="row" key={song}>
                {i + 1}. {d.songs?.[song]?.title || "Indisponível"}
                <button
                  type="button"
                  onClick={() => setSongs(songs.filter((x) => x !== song))}
                >
                  Retirar
                </button>
              </div>
            ))}
            <select
              aria-label="Adicionar ao final"
              value=""
              onChange={(e) => setSongs([...songs, e.target.value])}
            >
              <option value="" disabled>
                ＋ Adicionar ao final
              </option>
              {Object.entries(d.songs || {}).map(
                ([key, x]) =>
                  !x.deleted &&
                  !songs.includes(key) && (
                    <option key={key} value={key}>
                      {x.title}
                    </option>
                  ),
              )}
            </select>
          </>
        )}
        <h3>Roteiro</h3>
        <select
          aria-label="Aplicar modelo"
          value=""
          onChange={(e) => setScript(d.templates![e.target.value].script)}
        >
          <option value="" disabled>
            Usar modelo
          </option>
          {Object.entries(d.templates || {}).map(
            ([key, x]) =>
              !x.deleted && (
                <option key={key} value={key}>
                  {x.title}
                </option>
              ),
          )}
        </select>
        <textarea
          aria-label="Roteiro"
          rows={5}
          placeholder="Um momento por linha, com horário"
          value={script}
          onChange={(e) => setScript(e.target.value)}
        />
      </Form>
      {s && <Delete id={id} kind="scales" done={() => saved("")} />}
    </div>
  );
}
function Detail({
  id,
  s,
  back,
  edit,
}: {
  id: string;
  s: Scale;
  back: () => void;
  edit: () => void;
}) {
  const { d, can, run, notice } = useMinistry();
  const [tab, setTab] = useState(0);
  const people = Object.entries(s.people);
  const script = s.script.split("\n").filter(Boolean);
  const tracks = s.songs
    .map((key) => d.songs?.[key])
    .filter((x) => x && !x.deleted);
  const videos = tracks
    .map(
      (x) =>
        safeLink(x?.video)?.match(
          /(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/,
        )?.[1],
    )
    .filter(Boolean);
  const text =
    s.title + " · " + localDate(s.date) + " · " + s.time + "\n" + s.details;
  const start =
    s.date.replaceAll("-", "") + "T" + s.time.replace(":", "") + "00";
  const end = new Date(
    new Date(s.date + "T" + s.time + ":00Z").getTime() + 3600000,
  )
    .toISOString()
    .slice(0, 19)
    .replace(/[-:]/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: s.title,
    details: s.details,
    dates: start + "/" + end,
    ctz: "America/Sao_Paulo",
  });
  return (
    <>
      <div className="row">
        <button onClick={back}>← Escalas</button>
        <button
          onClick={async () => {
            try {
              if (navigator.share) await navigator.share({ text });
              else {
                await navigator.clipboard.writeText(text);
                notice("Escala copiada.");
              }
            } catch {
              notice("Compartilhamento cancelado.");
            }
          }}
        >
          Compartilhar
        </button>
        {can("plan") && <button onClick={edit}>Alterar</button>}
      </div>
      <small>
        {localDate(s.date)} · {s.time}
      </small>
      <h2>{s.title}</h2>
      <div className="actions">
        {[
          "Detalhes",
          "Músicas " + tracks.length,
          "Participantes " +
            people.filter(([key]) => s.answers[key] === "Confirmado").length +
            "/" +
            people.length,
          "Roteiro " + script.length,
        ].map(
          (x, i) =>
            (i !== 1 || can("songs")) && (
              <button
                key={i}
                aria-pressed={i === tab}
                onClick={() => setTab(i)}
              >
                {x}
              </button>
            ),
        )}
      </div>
      <div className="card">
        {tab === 0 && (
          <>
            <pre>{s.details || "Sem observações."}</pre>
            <div className="actions">
              <a
                href={"https://calendar.google.com/calendar/render?" + params}
                target="_blank"
                rel="noreferrer"
              >
                Google Agenda ↗
              </a>
              <a
                href={"https://wa.me/?text=" + encodeURIComponent(text)}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp ↗
              </a>
            </div>
            {s.people[d.uid] && (
              <>
                <h3>
                  {s.people[d.uid]} · {s.answers[d.uid] || "Pendente"}
                </h3>
                {can("respond") && (
                  <div className="actions">
                    {["Confirmado", "Recusado", "Pendente"].map((answer, i) => (
                      <button
                        key={answer}
                        onClick={() => run("respond", { id, answer })}
                      >
                        {["Confirmar", "Recusar", "Deixar pendente"][i]}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
        {tab === 1 && can("songs") && (
          <>
            {videos.length > 0 && (
              <a
                href={
                  "https://www.youtube.com/watch_videos?video_ids=" +
                  videos.join(",")
                }
                target="_blank"
                rel="noreferrer"
              >
                ▶ Ouvir no YouTube · {videos.length}
              </a>
            )}
            {tracks.map(
              (x, i) => x && <SongRow key={i} song={x} index={i + 1} />,
            )}
            {!tracks.length && "Nenhuma música disponível."}
          </>
        )}
        {tab === 2 &&
          (people.length
            ? people.map(([uid, job]) => (
                <div className="row" key={uid}>
                  <Avatar person={d.members?.[uid]} />
                  <span>
                    {d.members?.[uid]?.name || "Ex-membro"}
                    <small>{job}</small>
                  </span>
                  {s.absent.includes(uid)
                    ? "Falta"
                    : s.answers[uid] || "Pendente"}
                </div>
              ))
            : "Nenhum participante.")}
        {tab === 3 &&
          (script.length ? (
            <ol>
              {script.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ol>
          ) : (
            "Sem roteiro."
          ))}
      </div>
      {can("chat") && <Messages scale={id} />}
    </>
  );
}
