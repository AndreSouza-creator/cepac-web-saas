import { useState } from "react";
import {
  FiX,
  FiPlus,
  FiChevronDown,
  FiChevronUp,
  FiTrash2,
  FiEdit2,
  FiCheck,
} from "react-icons/fi";
import { MdSwapVert } from "react-icons/md";
import type { Group } from "../../../lib/louvor";
import { useMinistry } from "./shared";

// Nomes iniciais definidos na criação do ministério em supabase/louvor.sql.
const defaults = new Map([
  ["Vocalista", "🎤"],
  ["Violão", "🎸"],
  ["Guitarra", "🎸"],
  ["Baixo", "🎸"],
  ["Bateria", "🥁"],
  ["Teclado", "🎹"],
  ["Mesa de som", "🎛️"],
  ["Projeção", "📽️"],
]);
function icon(name: string) {
  const key = name.toLowerCase();
  if (key.includes("ministro")) return "📖";
  if (key.includes("líder")) return "🧑‍💼";
  if (key.includes("coral")) return "👥";
  if (/soprano|contralto|tenor|barítono|voz|vocal/.test(key)) return "🎤";
  if (/câmera|vídeo/.test(key)) return "🎥";
  if (/som|áudio/.test(key)) return "🎚️";
  return "🎵";
}
export function Jobs({
  groups,
  close,
}: {
  groups: Group[];
  close: () => void;
}) {
  const { d, run } = useMinistry();
  const jobs = d.settings.jobs;
  const [order, reorder] = useState<string[]>();
  const [editing, edit] = useState<string>();
  const [name, setName] = useState("");
  const list = order ?? jobs;
  const value = name.trim();
  const duplicate = jobs.some(
    (job) =>
      job !== editing &&
      job.localeCompare(value, "pt-BR", { sensitivity: "accent" }) === 0,
  );
  function start(job: string) {
    edit(job);
    setName(job);
  }
  function save(next: string[]) {
    run(
      "settings",
      { name: d.name, cover: d.cover, body: { ...d.settings, jobs: next } },
      () => {
        edit(undefined);
        reorder(undefined);
      },
    );
  }
  function move(i: number, delta: number) {
    const next = [...list];
    next.splice(i + delta, 0, ...next.splice(i, 1));
    reorder(next);
  }
  function editor() {
    return (
      <form
        className="job-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!value || duplicate) return;
          save(
            editing
              ? jobs.map((j) => (j === editing ? value : j))
              : [...jobs, value],
          );
        }}
      >
        <label>
          {editing ? "Editar função" : "Nova função"}
          <input
            autoFocus
            required
            value={name}
            maxLength={80}
            placeholder="Nome da função"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {duplicate && <small role="alert">Essa função já existe.</small>}
        {editing && (
          <small>
            A alteração vale para a lista de funções. Os membros e as escalas
            mantêm os nomes já atribuídos.
          </small>
        )}
        <div>
          <button type="button" onClick={() => edit(undefined)}>
            Cancelar
          </button>
          <button
            className="primary"
            disabled={!value || duplicate || value === editing}
          >
            Salvar
          </button>
        </div>
      </form>
    );
  }
  return (
    <section className="compact jobs-page">
      <div className="jobs-heading">
        <button
          aria-label={order ? "Cancelar ordenação" : "Voltar ao ministério"}
          onClick={() => (order ? reorder(undefined) : close())}
        >
          <FiX />
        </button>
        <div>
          <h1>Funções</h1>
          <div className="jobs-ministry">
            {d.name}
            {groups.length > 1 && (
              <>
                <FiChevronDown />
                <select
                  aria-label="Trocar ministério"
                  value={d.id}
                  onChange={(e) =>
                    window.location.assign(
                      "/conta/louvor?id=" + encodeURIComponent(e.target.value),
                    )
                  }
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>
        {order ? (
          <button aria-label="Salvar ordem" onClick={() => save(order)}>
            <FiCheck />
          </button>
        ) : (
          <button
            aria-label="Reordenar funções"
            disabled={jobs.length < 2 || editing !== undefined}
            onClick={() => reorder(jobs)}
          >
            <MdSwapVert />
          </button>
        )}
      </div>
      {editing === "" && editor()}
      {!jobs.length && editing === undefined && (
        <p>Nenhuma função cadastrada.</p>
      )}
      <ul>
        {list.map((job, i) => (
          <li key={job}>
            <div className="job-row">
              <span aria-hidden="true">{defaults.get(job) ?? icon(job)}</span>
              <div>
                {job}
                {defaults.has(job) && <small>Padrão do sistema</small>}
              </div>
              {order ? (
                <>
                  <button
                    aria-label={"Mover " + job + " para cima"}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <FiChevronUp />
                  </button>
                  <button
                    aria-label={"Mover " + job + " para baixo"}
                    disabled={i === list.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <FiChevronDown />
                  </button>
                </>
              ) : (
                <>
                  {!defaults.has(job) && (
                    <button
                      aria-label={"Editar " + job}
                      disabled={editing !== undefined}
                      onClick={() => start(job)}
                    >
                      <FiEdit2 />
                    </button>
                  )}
                  <button
                    aria-label={"Excluir " + job}
                    disabled={editing !== undefined}
                    onClick={() => {
                      if (
                        confirm(
                          "Excluir “" +
                            job +
                            "” da lista de funções? Os membros e as escalas mantêm as atribuições existentes.",
                        )
                      )
                        save(jobs.filter((j) => j !== job));
                    }}
                  >
                    <FiTrash2 />
                  </button>
                </>
              )}
            </div>
            {editing === job && editor()}
          </li>
        ))}
      </ul>
      {!order && editing === undefined && (
        <button
          className="primary float-action"
          onClick={() => {
            start("");
            window.scrollTo(0, 0);
          }}
        >
          <FiPlus />
          Nova função
        </button>
      )}
    </section>
  );
}
