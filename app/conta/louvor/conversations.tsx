import { useState, useRef, useEffect, Fragment } from "react";
import {
  FiSend,
  FiChevronDown,
  FiCheck,
  FiPlus,
  FiX,
  FiSearch,
  FiChevronRight,
} from "react-icons/fi";
import { Avatar, useMinistry, localDate } from "./shared";
import { Month } from "./month";

const zone = "America/Sao_Paulo";
const stamp = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
const clock = new Intl.DateTimeFormat("pt-BR", {
  timeZone: zone,
  hour: "2-digit",
  minute: "2-digit",
});
export function Messages({ scale }: { scale?: string }) {
  const { d, can, run } = useMinistry();
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const list = Object.entries(d.chat ?? {})
    .filter(([, m]) => (scale ? m.scale === scale : !m.scale))
    .sort((a, b) => Date.parse(a[1].created) - Date.parse(b[1].created));
  const last = list.at(-1)?.[0];
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [last]);
  return (
    <div className={scale ? "conversation comments" : "conversation"}>
      {scale && <h2>Comentários</h2>}
      <div
        ref={log}
        className="thread"
        role="log"
        aria-label={scale ? "Comentários" : "Mensagens"}
      >
        {!list.length && <p>Nenhuma mensagem ainda.</p>}
        {list.map(([id, m], i) => {
          const prev = list[i - 1]?.[1],
            date = new Date(m.created),
            newDay =
              !prev ||
              stamp.format(date) !== stamp.format(new Date(prev.created)),
            first = newDay || prev.author !== m.author;
          const own = m.author === d.uid,
            person = own ? d.me : d.members?.[m.author];
          return (
            <Fragment key={id}>
              {newDay && (
                <div className="chat-date">
                  {date.toLocaleDateString("pt-BR", {
                    timeZone: zone,
                    dateStyle: "long",
                  })}
                </div>
              )}
              <div
                className={[
                  "message",
                  own ? "own" : "",
                  first ? "first" : "",
                ].join(" ")}
              >
                {!own && first && <Avatar person={person} />}
                <div className="bubble">
                  {first && !own && (
                    <strong>{person?.name || "Ex-membro"}</strong>
                  )}
                  {m.text}
                  <time dateTime={m.created}>{clock.format(date)}</time>
                </div>
              </div>
            </Fragment>
          );
        })}
      </div>
      {can("post") && (
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim())
              run("post", { scale, text: text.trim() }, () => setText(""));
          }}
        >
          <textarea
            rows={1}
            aria-label="Mensagem"
            placeholder="Digite aqui..."
            value={text}
            required
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button className="primary" disabled={!text.trim()}>
            <FiSend />
            Enviar
          </button>
        </form>
      )}
    </div>
  );
}

export function Availability({ today }: { today: string }) {
  const { d, run, can } = useMinistry();
  const [day, setDay] = useState(today),
    [filter, setFilter] = useState(""),
    [term, search] = useState(""),
    [open, toggle] = useState(false);
  const members = Object.entries({ ...d.members, [d.uid]: d.me })
    .filter(([, m]) => Array.isArray(m.away))
    .sort((a, b) => a[1].name.localeCompare(b[1].name, "pt-BR"));
  const visible = members.filter(([id]) => !filter || id === filter);
  const away = (date: string) =>
    visible.filter(([, m]) => m.away.includes(date));
  const list = away(day),
    marked = d.me.away.includes(day);
  function select(id: string) {
    setFilter(id);
    toggle(false);
    search("");
  }
  function update() {
    const { name, photo, birthday, whatsapp, away } = d.me;
    run(
      "profile",
      {
        name,
        photo,
        birthday,
        whatsapp,
        away: marked ? away.filter((x) => x !== day) : [...away, day].sort(),
      },
      () => select(d.uid),
    );
  }
  return (
    <div className={"availability" + (open ? " choosing" : "")}>
      <div className="actions">
        {members.length > 1 && (
          <button aria-pressed={!filter} onClick={() => select("")}>
            {!filter && <FiCheck />} Todos
          </button>
        )}
        <button
          aria-pressed={filter === d.uid || members.length === 1}
          onClick={() => select(d.uid)}
        >
          Só eu
        </button>
        {members.length > 1 && (
          <button aria-expanded={open} onClick={() => toggle(!open)}>
            {filter && filter !== d.uid ? d.members?.[filter]?.name : "Membro"}{" "}
            <FiChevronDown />
          </button>
        )}
      </div>
      <Month
        day={day}
        today={today}
        setDay={setDay}
        count={(date) => away(date).length}
        people
      />
      <h2>
        {localDate(day).replace("-feira", "")}{" "}
        <span>
          {list.length} {list.length === 1 ? "pessoa" : "pessoas"}
        </span>
      </h2>
      {list.map(([id, m]) => (
        <button className="menu-row" key={id} onClick={() => select(id)}>
          <Avatar person={m} />
          <span>
            {m.name}
            <small>Dia inteiro</small>
          </span>
          <FiChevronRight />
        </button>
      ))}
      {!list.length && <p>Nenhuma indisponibilidade neste dia.</p>}
      {can("profile") && (
        <button
          className="primary float-action"
          aria-label={
            marked
              ? "Remover minha indisponibilidade"
              : "Adicionar minha indisponibilidade"
          }
          onClick={update}
        >
          {marked ? (
            <>
              <FiX /> Remover a minha
            </>
          ) : (
            <>
              <FiPlus /> Adicionar
            </>
          )}
        </button>
      )}
      {open && (
        <aside className="member-panel">
          <div className="row">
            <h2>Membros</h2>
            <button aria-label="Fechar membros" onClick={() => toggle(false)}>
              <FiX />
            </button>
          </div>
          <button className="primary" onClick={() => select("")}>
            Selecionar todos
          </button>
          <div className="search-line">
            <FiSearch />
            <input
              type="search"
              aria-label="Pesquisar membro"
              placeholder="Pesquisar"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          {members
            .filter(([, m]) =>
              m.name.toLowerCase().includes(term.toLowerCase()),
            )
            .map(([id, m]) => (
              <button key={id} className="menu-row" onClick={() => select(id)}>
                <Avatar person={m} />
                <span>{m.name}</span>
                <FiChevronRight />
              </button>
            ))}
        </aside>
      )}
    </div>
  );
}
