import {
  FiCalendar,
  FiGrid,
  FiList,
  FiColumns,
  FiPlus,
  FiInfo,
  FiClock,
  FiUsers,
  FiEdit,
  FiZap,
  FiEye,
  FiRepeat,
  FiType,
  FiAlignLeft,
  FiArrowLeft,
  FiCheck,
  FiChevronRight,
  FiThumbsUp,
  FiMusic,
  FiMessageSquare,
} from "react-icons/fi";
import { useState, useRef } from "react";
import { suggestScale, safeLink, type Scale } from "../../../lib/louvor";
import { Avatar, Delete, localDate, useMinistry } from "./shared";
import { SongRow } from "./songs";
import { Messages } from "./conversations";
import { Participants } from "./participants";
import { Month } from "./month";
export function Schedules({
  today,
  mine = false,
  seeAll,
  panorama,
}: {
  today: string;
  mine?: boolean;
  panorama?: () => void;
  seeAll?: () => void;
}) {
  const { d, can } = useMinistry();
  const [day, setDay] = useState(today);
  const [view, setView] = useState<"Por dia" | "Lista" | "Calendário">(
    mine ? "Lista" : "Por dia",
  );
  const [past, setPast] = useState(false);
  const calendar = view === "Calendário";
  const [id, select] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [automatic, generate] = useState(false);
  const [editing, edit] = useState(false);
  const scale = d.scales?.[id];
  const events = Object.entries(d.scales || {})
    .filter(([, s]) => !s.deleted && (!mine || Object.hasOwn(s.people, d.uid)))
    .sort((a, b) =>
      (a[1].date + a[1].time).localeCompare(b[1].date + b[1].time),
    );

  const visible = events.filter(([, s]) =>
    calendar ? s.date === day : past ? s.date < today : s.date >= today,
  );
  if (!calendar && past) visible.reverse();
  const grouped = new Map<string, typeof events>();
  for (const event of events) {
    const date = event[1].date;
    if (!grouped.has(date)) grouped.set(date, []);
    grouped.get(date)!.push(event);
  }
  if (editing && can("plan"))
    return (
      <Editor
        today={today}
        automatic={automatic && !id}
        day={calendar ? day : today}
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
            {view === "Lista" && label + " · "}
            {s.time}
          </span>
          {view === "Lista" && <span className="relative-day">{relative}</span>}
        </span>
        <span className="event-name">
          {s.published === "no" && "Rascunho · "}
          {s.title}
        </span>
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
            {s.confirmation === "no" ? (
              <span>
                <FiUsers /> {ids.length}
              </span>
            ) : (
              <span title="Confirmados">
                <FiThumbsUp />{" "}
                {ids.filter((uid) => s.answers[uid] === "Confirmado").length}/
                {ids.length}
              </span>
            )}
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
          {ids.includes(d.uid) &&
            s.confirmation !== "no" &&
            s.published !== "no" && (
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
    <div className="schedule-browser">
      {can("plan") && (
        <dialog
          className="scale-sheet"
          aria-label="Criar escala"
          ref={dialog}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div>
            {(
              [
                ["Nova escala", "Montar a escala manualmente", FiEdit],
                [
                  "Gerar escala automática",
                  "Sugerir membros e músicas com base no histórico",
                  FiZap,
                ],
              ] as const
            ).map(([title, hint, Icon], i) => (
              <button
                key={title}
                className="menu-row"
                onClick={() => {
                  dialog.current?.close();
                  generate(i === 1);
                  select("");
                  edit(true);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon />
                <span>
                  {title}
                  <small>{hint}</small>
                </span>
              </button>
            ))}
          </div>
        </dialog>
      )}
      <div className="schedule-controls">
        <div
          className="schedule-switch"
          role="group"
          aria-label="Visualização das escalas"
        >
          {(
            [
              ["Por dia", FiGrid],
              ["Lista", FiList],
              ["Calendário", FiCalendar],
            ] as const
          ).map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </div>
        {calendar ? (
          <button onClick={() => setDay(today)}>Hoje</button>
        ) : (
          <div className="schedule-switch" role="group" aria-label="Período">
            <button aria-pressed={!past} onClick={() => setPast(false)}>
              Próximas
            </button>
            <button aria-pressed={past} onClick={() => setPast(true)}>
              Anteriores
            </button>
          </div>
        )}
        {panorama && (
          <button onClick={panorama}>
            <FiColumns />
            Panorama
          </button>
        )}
        {!mine && can("plan") && (
          <button
            className="primary add-scale"
            aria-label="Criar escala"
            onClick={() => {
              dialog.current?.showModal();
            }}
          >
            <FiPlus />
            Escala
          </button>
        )}
      </div>
      {calendar && (
        <>
          <Month
            day={day}
            today={today}
            setDay={setDay}
            count={(x) => grouped.get(x)?.length ?? 0}
          />
          <h2 className="selected-day">
            {localDate(day)}
            <small>{dateLabel(day, today).relative}</small>
          </h2>
        </>
      )}
      {!visible.length && (
        <p role="status">
          {calendar
            ? "Nenhuma escala neste dia."
            : "Nenhuma escala neste período."}
        </p>
      )}
      {view === "Por dia" ? (
        Array.from(new Set(visible.map(([, s]) => s.date)), (date) => {
          const { weekday, month, relative } = dateLabel(date, today);
          return (
            <section key={date}>
              <h2 className="schedule-date">
                <time dateTime={date}>{date.slice(-2)}</time>
                <span>
                  {weekday}
                  <small>
                    {month} · {relative}
                  </small>
                </span>
              </h2>
              <div className="upcoming">
                {grouped.get(date)?.map(renderEvent)}
              </div>
            </section>
          );
        })
      ) : (
        <div className="schedule-list">{visible.map(renderEvent)}</div>
      )}
    </div>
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
  today,
  automatic,
  id,
  day,
  scale: s,
  close,
  saved,
}: {
  id: string;
  day: string;
  today: string;
  automatic: boolean;
  scale?: Scale;
  close: () => void;
  saved: (id: string) => void;
}) {
  const { d, run, can } = useMinistry();
  const [date, setDate] = useState(s?.date || day);
  const [page, show] = useState(0);
  const [spacing, repeat] = useState(0);
  const [details, describe] = useState(s?.details || "");
  const [published, publish] = useState(s?.published !== "no");
  const [confirmation, ask] = useState(s?.confirmation !== "no");
  const [script, setScript] = useState(s?.script || "");
  const [initial] = useState(() =>
    automatic ? suggestScale(d, day) : undefined,
  );
  const [songs, setSongs] = useState(s?.songs ?? initial?.songs ?? []);
  const [team, assign] = useState(s?.people ?? initial?.people ?? {});
  const [source, setSource] = useState(initial?.source);
  function suggest(next: string) {
    const suggestion = suggestScale(d, next);
    setSongs(suggestion?.songs ?? []);
    assign(suggestion?.people ?? {});
    setSource(suggestion?.source);
  }
  const moments = script.split("\n").filter((x) => x.trim()).length;
  return (
    <div className="scale-editor compact">
      <div className="page-heading">
        <button aria-label="Cancelar" onClick={close}>
          <FiArrowLeft />
        </button>
        <h2>{s ? "Editar escala" : "Nova escala"}</h2>
      </div>
      <div className="segments">
        {(
          [
            ["Detalhes", FiInfo, null],
            [
              "Participantes",
              FiUsers,
              Object.values(team).filter(Boolean).length,
            ],
            ["Músicas", FiMusic, songs.length],
            ["Roteiro", FiClock, moments],
          ] as const
        ).map(
          ([name, Icon, count], i) =>
            (i !== 2 || can("songs")) && (
              <button
                key={name}
                aria-pressed={page === i}
                onClick={() => show(i)}
              >
                <span>
                  <Icon /> {count}
                </span>
                {name}
              </button>
            ),
        )}
      </div>
      {automatic && (
        <small role="status">
          {source
            ? "Sugestões de " + localDate(source) + ". Revise antes de salvar."
            : "Sem histórico anterior. Selecione a equipe e as músicas."}
        </small>
      )}
      <form
        onInvalidCapture={(e) => {
          if (page !== 0) {
            e.preventDefault();
            show(0);
            const form = e.currentTarget;
            requestAnimationFrame(() => form.reportValidity());
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const f = new FormData(event.currentTarget);
          const v = Object.fromEntries(f) as Record<string, string>;
          if (!v.title.trim()) {
            show(0);
            return;
          }
          const people = Object.fromEntries(
            Object.keys(d.members || {})
              .filter((uid) => team[uid])
              .map((uid) => [uid, team[uid]]),
          );
          run(
            spacing || !published || !confirmation ? "schedule" : "save",
            {
              kind: "scales",
              copies: spacing ? Number(v.copies) : 1,
              spacing: spacing || 7,
              ...(id ? { id } : {}),
              body: {
                title: v.title,
                time: v.time,
                date,
                details,
                palette: v.palette,
                published: published ? "yes" : "no",
                confirmation: confirmation ? "yes" : "no",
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
        <div hidden={page !== 0}>
          <label className="outlined">
            <FiType />
            <input
              aria-label="Título da escala"
              name="title"
              required
              maxLength={140}
              pattern=".*\S.*"
              placeholder="Título da escala"
              defaultValue={s?.title}
            />
          </label>
          <div className="date-time">
            <label className="outlined">
              <FiCalendar />
              <span>Data</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => {
                  const next = e.target.value;
                  setDate(next);
                  if (automatic && next) suggest(next);
                }}
              />
            </label>
            <label className="outlined">
              <FiClock />
              <span>Hora</span>
              <input
                type="time"
                name="time"
                required
                defaultValue={s?.time || "20:00"}
              />
            </label>
          </div>
          {s ? (
            <small>Alterar data ou horário reinicia as confirmações.</small>
          ) : (
            <>
              <label className="outlined">
                <FiRepeat />
                <span>Repetir</span>
                <select
                  value={spacing}
                  onChange={(e) => repeat(Number(e.target.value))}
                >
                  <option value={0}>Não se repete</option>
                  <option value={7}>Semanalmente</option>
                  <option value={14}>A cada duas semanas</option>
                </select>
              </label>
              {!!spacing && (
                <label>
                  Total de escalas, incluindo a primeira
                  <input
                    name="copies"
                    type="number"
                    min="2"
                    max="12"
                    defaultValue="4"
                    required
                  />
                  <small>
                    A mesma equipe e repertório serão usados em todas as datas.
                  </small>
                </label>
              )}
            </>
          )}
          <label className="outlined">
            <FiAlignLeft />
            <textarea
              rows={1}
              placeholder="Observações"
              aria-label="Observações"
              maxLength={Math.max(500, s?.details.length ?? 0)}
              value={details}
              onChange={(e) => describe(e.target.value)}
            />
          </label>
          <small className="counter">{details.length}/500</small>
          <div className="option-group">
            <label className="menu-row">
              <FiEye />
              <span>
                Publicar escala
                <small>
                  {published
                    ? "Visível para todos os membros"
                    : "Rascunho visível para quem gerencia escalas"}
                </small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={published}
                onChange={(e) => publish(e.target.checked)}
              />
            </label>
            <label className="menu-row">
              <FiThumbsUp />
              <span>
                Pedir confirmação<small>Participantes confirmam presença</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={confirmation}
                onChange={(e) => ask(e.target.checked)}
              />
            </label>
          </div>
          <div className="option-group">
            <label className="menu-row">
              <FiGrid />
              <span>Paleta de cores</span>
              <input
                list="palette-options"
                name="palette"
                placeholder="Nenhuma"
                defaultValue={s?.palette}
                maxLength={100}
              />
              <datalist id="palette-options">
                {[
                  "Preto e branco",
                  "Azul e branco",
                  "Tons terrosos",
                  "Tons pastel",
                ].map((color) => (
                  <option key={color}>{color}</option>
                ))}
              </datalist>
            </label>
            <button className="menu-row" type="button" onClick={() => show(3)}>
              <FiClock />
              <span>Roteiro</span>
              <small>{moments} itens</small>
              <FiChevronRight />
            </button>
          </div>
        </div>
        <div hidden={page !== 1}>
          <Participants
            team={team}
            assign={assign}
            scale={s}
            today={today}
            date={date}
          />
        </div>
        {can("songs") && (
          <div hidden={page !== 2}>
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
          </div>
        )}
        <div hidden={page !== 3}>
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
        </div>
        <button className="primary float-action">
          <FiCheck />
          Salvar
        </button>
      </form>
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
      <h2>
        {s.published === "no" && "Rascunho · "}
        {s.title}
      </h2>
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
            {s.palette && <p>Paleta de cores · {s.palette}</p>}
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
                  {s.people[d.uid]} ·{" "}
                  {s.confirmation === "no"
                    ? "Sem confirmação"
                    : s.answers[d.uid] || "Pendente"}
                </h3>
                {can("respond") &&
                  s.published !== "no" &&
                  s.confirmation !== "no" && (
                    <div className="actions">
                      {["Confirmado", "Recusado", "Pendente"].map(
                        (answer, i) => (
                          <button
                            key={answer}
                            onClick={() => run("respond", { id, answer })}
                          >
                            {["Confirmar", "Recusar", "Deixar pendente"][i]}
                          </button>
                        ),
                      )}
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
                    : s.confirmation === "no"
                      ? "Sem confirmação"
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
