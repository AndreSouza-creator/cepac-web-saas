import { useEffect, useRef, useState } from "react";
import {
  FiCheck,
  FiPlus,
  FiSearch,
  FiUserMinus,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { MdAutoAwesome, MdDoneAll, MdSort } from "react-icons/md";
import { suggestScale, type Scale } from "../../../lib/louvor";
import { Avatar, useMinistry } from "./shared";

type Team = Scale["people"];
type Mode = "Membros" | "Equipes" | "Indisponibilidades";
type Props = {
  team: Team;
  assign: (team: Team) => void;
  date: string;
  today: string;
  scale?: Scale;
};

export function Participants({ team, assign, date, today, scale }: Props) {
  const { d } = useMinistry();
  const [mode, open] = useState<Mode>();
  const [note, setNote] = useState("");
  const members = Object.entries(d.members ?? {}).sort(([, a], [, b]) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
  const away = members.filter(([, m]) => m.away?.includes(date));
  const selected = members.filter(([id]) => team[id]);
  function update(next: Team) {
    assign(next);
    setNote("");
  }
  function fill() {
    const suggestion = date && suggestScale(d, date);
    if (!suggestion || !Object.keys(suggestion.people).length) {
      setNote(
        "Nenhum participante disponível na escala de referência. Adicione membros manualmente.",
      );
      return;
    }
    update({ ...suggestion.people, ...team });
    setNote(
      "Sugestão de " +
        suggestion.source.split("-").reverse().join("/") +
        ". Confira as funções antes de salvar.",
    );
  }
  return (
    <>
      <div className="participant-actions">
        <button type="button" onClick={() => open("Membros")}>
          <FiPlus />
          Adicionar
        </button>
        <button type="button" onClick={() => open("Equipes")}>
          <FiUsers />
          Equipes
        </button>
        <button type="button" onClick={fill} disabled={!date}>
          <MdAutoAwesome />
          Preencher auto
        </button>
      </div>
      {away.length > 0 && (
        <button
          type="button"
          className="away-count"
          onClick={() => open("Indisponibilidades")}
        >
          <FiUserMinus />
          {away.length}{" "}
          {away.length === 1 ? "indisponibilidade" : "indisponibilidades"}
        </button>
      )}
      {note && <p role="status">{note}</p>}
      {!selected.length && (
        <div className="participant-empty">
          <div>
            <FiUsers />
            <FiPlus />
          </div>
          <strong>Nenhum participante na escala</strong>
          <small>Toque em “Adicionar” para escolher os membros.</small>
        </div>
      )}
      {selected.map(([id, m]) => (
        <div className="assigned-person" key={id}>
          <Avatar person={m} />
          <div>
            <strong>{m.name}</strong>
            {m.away?.includes(date) && <small>Indisponível nesta data</small>}
            <select
              aria-label={"Função de " + m.name}
              value={team[id]}
              onChange={(e) => update({ ...team, [id]: e.target.value })}
            >
              {[
                ...new Set([
                  ...m.jobs,
                  ...d.settings.jobs,
                  team[id],
                  "Participante",
                ]),
              ].map((job) => (
                <option key={job}>{job}</option>
              ))}
            </select>
            {scale && (
              <label>
                <input
                  type="checkbox"
                  name="absent"
                  value={id}
                  defaultChecked={scale.absent.includes(id)}
                />
                Registrar falta
              </label>
            )}
          </div>
          <button
            type="button"
            aria-label={"Remover " + m.name}
            onClick={() => {
              const next = { ...team };
              delete next[id];
              update(next);
            }}
          >
            <FiX />
          </button>
        </div>
      ))}
      {mode && (
        <MemberPicker
          mode={mode}
          members={members}
          team={team}
          date={date}
          today={today}
          assign={update}
          close={() => open(undefined)}
        />
      )}
    </>
  );
}

const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

function MemberPicker({
  mode,
  members,
  team,
  date,
  today,
  assign,
  close,
}: Props & {
  mode: Mode;
  members: [string, import("../../../lib/louvor").Member][];
  close: () => void;
}) {
  const { d } = useMinistry();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(team);
  const [query, search] = useState("");
  const [tab, changeTab] = useState("Todos");
  const [job, filter] = useState("");
  const [oldest, sort] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const last = new Map<string, string>();
  for (const s of Object.values(d.scales ?? {})) {
    if (s.deleted || s.published === "no" || s.date > today) continue;
    for (const id of Object.keys(s.people)) {
      if (
        s.date > (last.get(id) ?? "") &&
        s.answers[id] !== "Recusado" &&
        !s.absent.includes(id)
      )
        last.set(id, s.date);
    }
  }
  const relative = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  function history(id: string) {
    const day = last.get(id);
    if (!day) return "Sem escalas anteriores";
    const days = (Date.parse(day) - Date.parse(today)) / 86400000;
    return (
      "Última escala · " +
      (days < -30
        ? day.split("-").reverse().join("/")
        : relative.format(days, "day"))
    );
  }
  const awayOnly = mode === "Indisponibilidades";
  const byTeam = mode === "Equipes";
  const list = members.filter(([, m]) => !awayOnly || m.away?.includes(date));
  if (oldest)
    list.sort(([a], [b]) =>
      (last.get(a) ?? "").localeCompare(last.get(b) ?? ""),
    );
  const groups = [
    ...new Set(
      list.flatMap(([, m]) => (byTeam ? (m.team ? [m.team] : []) : m.jobs)),
    ),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const visible = list.filter(
    ([id, m]) =>
      (tab !== "Selecionados" || draft[id]) &&
      (!job || (byTeam ? m.team === job : m.jobs.includes(job))) &&
      normalize([m.name, m.team, ...m.jobs].join(" ")).includes(
        normalize(query),
      ),
  );
  const size = Object.keys(draft).length;
  function toggle(ids: string[], add: boolean) {
    const next = { ...draft };
    for (const id of ids) {
      const m = d.members![id];
      if (!add) delete next[id];
      else next[id] ??= (!byTeam && job) || m.jobs[0] || "Participante";
    }
    setDraft(next);
  }
  return (
    <dialog
      ref={ref}
      className="member-picker"
      aria-label={mode}
      onClose={close}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement)
          e.preventDefault();
      }}
    >
      <div className="picker-heading">
        <button
          type="button"
          aria-label="Cancelar seleção"
          onClick={() => ref.current?.close()}
        >
          <FiX />
        </button>
        <h2>{mode}</h2>
        <button
          type="button"
          aria-label="Ordenar pela escala mais antiga"
          aria-pressed={oldest}
          onClick={() => sort(!oldest)}
        >
          <MdSort />
        </button>
      </div>
      <div className="picker-body">
        <label className="search-line">
          <FiSearch />
          <input
            type="search"
            aria-label="Buscar por nome ou função"
            placeholder="Buscar por nome ou função"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {!awayOnly && (
          <>
            {byTeam && (
              <label>
                Equipe
                <select value={job} onChange={(e) => filter(e.target.value)}>
                  <option value="">Todas as equipes</option>
                  {groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="picker-tools">
              <button
                type="button"
                onClick={() =>
                  toggle(
                    visible
                      .filter(([, m]) => !m.away?.includes(date))
                      .map(([id]) => id),
                    true,
                  )
                }
              >
                <MdDoneAll />
                Selecionar todos
              </button>
              <button
                type="button"
                onClick={() =>
                  toggle(
                    visible.map(([id]) => id),
                    false,
                  )
                }
              >
                <FiX />
                Limpar
              </button>
            </div>
            <div className="segments">
              {["Todos", "Selecionados", ...(byTeam ? [] : ["Funções"])].map(
                (name, i) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={tab === name}
                    onClick={() => {
                      changeTab(name);
                      if (!byTeam) filter("");
                    }}
                  >
                    {name} {[list.length, size, groups.length][i]}
                  </button>
                ),
              )}
            </div>
            {tab === "Funções" && (
              <label>
                Função
                <select value={job} onChange={(e) => filter(e.target.value)}>
                  <option value="">Todas as funções</option>
                  {groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
            )}
          </>
        )}
        {!visible.length && (
          <p>
            {tab === "Selecionados" && !size
              ? "Nenhum participante selecionado."
              : "Nenhum membro encontrado."}
          </p>
        )}
        {visible.map(([id, m]) => (
          <label key={id} className="picker-person">
            <Avatar person={m} />
            <span>
              <strong>{m.name}</strong>
              <small>
                {[m.team, ...m.jobs].filter(Boolean).join(" · ") ||
                  "Sem função cadastrada"}
              </small>
              <small>{history(id)}</small>
              {m.away?.includes(date) && (
                <small className="away-label">Indisponível nesta data</small>
              )}
            </span>
            {!awayOnly && (
              <input
                type="checkbox"
                role="switch"
                aria-label={m.name}
                checked={!!draft[id]}
                onChange={(e) => toggle([id], e.target.checked)}
              />
            )}
          </label>
        ))}
      </div>
      {!awayOnly && (
        <div className="picker-footer">
          <div>
            <span>
              <b>{size}</b> {size === 1 ? "participante" : "participantes"}
            </span>
            <button
              className="primary"
              type="button"
              onClick={() => {
                assign(draft);
                ref.current?.close();
              }}
            >
              <FiCheck />
              Salvar
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
