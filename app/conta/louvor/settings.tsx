import {
  FiCamera,
  FiUserPlus,
  FiChevronRight,
  FiUsers,
  FiBriefcase,
  FiGrid,
  FiShield,
  FiLayers,
  FiList,
  FiTrash2,
  FiLink,
  FiLock,
} from "react-icons/fi";
import { useState } from "react";
import {
  calendarFile,
  permissions,
  report,
  type Group,
  type Permission,
} from "../../../lib/louvor";
import {
  ImageField,
  imageSource,
  Avatar,
  Delete,
  Field,
  Form,
  lines,
  useMinistry,
} from "./shared";

import { Jobs } from "./jobs";
import { connect } from "./actions";
export function Profile({
  edit,
  email,
  providers,
  accountActions,
}: {
  edit: boolean;
  email: string;
  providers: string[];
  accountActions: React.ReactNode;
}) {
  const { d, can, run, notice } = useMinistry();
  const m = d.me;
  const list = Object.values(d.scales || {})
    .filter((s) => !s.deleted && Object.hasOwn(s.people, d.uid))
    .sort((a, b) => b.date.localeCompare(a.date));
  const stats = report(list, d.uid);
  const [away, setAway] = useState(m.away);
  return (
    <>
      <div className="card">
        <Avatar person={m} />
        <h2>{m.name}</h2>
        <p>
          {email} · {m.birthday}
        </p>
        <p>{m.jobs.join(", ")}</p>
        {accountActions}
        {can("profile") && (
          <details open={edit}>
            <summary>Editar perfil e indisponibilidade</summary>
            <Form save={(v) => run("profile", { ...v, away })}>
              <Field name="name" label="Nome" required value={m.name} />
              <ImageField name="photo" label="Foto" value={m.photo} />
              <Field
                name="birthday"
                label="Aniversário (dia/mês)"
                value={m.birthday}
              />
              <Field
                name="whatsapp"
                label="WhatsApp com DDI e DDD"
                type="tel"
                value={m.whatsapp}
              />
              <label>
                Adicionar indisponibilidade
                <input
                  type="date"
                  value=""
                  onChange={(e) => {
                    if (e.target.value)
                      setAway([...new Set([...away, e.target.value])].sort());
                  }}
                />
              </label>
              {away.map((x) => (
                <button
                  type="button"
                  key={x}
                  onClick={() => setAway(away.filter((y) => y !== x))}
                >
                  {x} ×
                </button>
              ))}
            </Form>
          </details>
        )}
      </div>
      <div className="card">
        <h2>Integrações e conta</h2>
        {(["google", "apple"] as const).map((provider) => (
          <div className="row" key={provider}>
            Login {provider === "google" ? "Google" : "Apple"}
            {providers.includes(provider) ? (
              "Vinculado"
            ) : (
              <button onClick={async () => notice(await connect(provider))}>
                Vincular
              </button>
            )}
          </div>
        ))}
        {can("scales") && can("profile") && <PersonalCalendar />}
        <p>WhatsApp · {m.whatsapp || "Sem número"}</p>
        <p>
          Abra uma escala para compartilhar pelo WhatsApp ou adicionar ao Google
          Agenda.
        </p>
      </div>
      {can("reports") && can("scales") && (
        <div className="card">
          <h2>{d.name}</h2>
          <div className="row">
            <span>
              {stats.total}
              <small>Escalas</small>
            </span>
            <span>
              {stats.confirmed}%<small>Confirmação</small>
            </span>
            <span>
              {stats.absent}
              <small>Faltas</small>
            </span>
            <span>
              {m.away.length}
              <small>Indisp.</small>
            </span>
          </div>
          <details>
            <summary>Meus relatórios</summary>
            {list.map((s, i) => (
              <p key={i}>
                {s.date} · {s.title} · {s.people[d.uid]} ·{" "}
                {s.absent.includes(d.uid)
                  ? "Falta"
                  : s.answers[d.uid] || "Pendente"}
              </p>
            ))}
          </details>
        </div>
      )}
    </>
  );
}
function Role({ id }: { id?: string }) {
  const { d, run } = useMinistry();
  const role = id ? d.roles?.[id] : undefined;
  return (
    <details>
      <summary>{role?.name || "＋ Novo perfil"}</summary>
      <Form
        save={(v, f) => {
          const rights = new Set(f.getAll("rights"));
          for (const [child, parent] of Object.entries({
            respond: "scales",
            plan: "scales",
            reports: "scales",
            music: "songs",
            post: "chat",
            settings: "directory",
          }))
            if (rights.has(child)) rights.add(parent);
          run("role", { id, name: v.name, rights: [...rights] });
        }}
      >
        <Field name="name" label="Nome do perfil" value={role?.name} required />
        {(Object.keys(permissions) as Permission[])
          .filter((x) => x !== "access")
          .map((x) => (
            <label key={x}>
              <input
                type="checkbox"
                name="rights"
                value={x}
                defaultChecked={role?.rights.includes(x)}
              />
              {permissions[x]}
            </label>
          ))}
      </Form>
    </details>
  );
}
export function Settings({ groups = [] }: { groups?: Group[] }) {
  const [jobs, showJobs] = useState(false);
  const { d, can, run } = useMinistry();
  const [members, show] = useState(false);
  const [coverOpen, toggleCover] = useState(false);
  const cfg = d.settings;
  const entries = Object.entries(d.members || {});
  const manage = can("access") || can("settings");
  const cover = imageSource(d.cover);
  if (jobs && can("settings"))
    return <Jobs groups={groups} close={() => showJobs(false)} />;
  return (
    <div className="group-page">
      {(can("directory") || can("access")) && (
        <div className="segments">
          <button aria-pressed={!members} onClick={() => show(false)}>
            Informações
          </button>
          <button aria-pressed={members} onClick={() => show(true)}>
            Membros · {entries.length}
          </button>
        </div>
      )}
      {members ? (
        entries.map(([id, m]) => (
          <div className="card" key={id}>
            <div className="row">
              <Avatar person={m} />
              <span>
                {m.name}
                <small>{[m.team, ...m.jobs].filter(Boolean).join(" · ")}</small>
              </span>
              {m.role === "admin" && <b>Admin</b>}
            </div>
            {m.whatsapp && (
              <a
                href={"https://wa.me/" + m.whatsapp.replace(/\D/g, "")}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp ↗
              </a>
            )}
            {manage && (
              <details>
                <summary>Funções e perfil</summary>
                <Form
                  save={(v, f) =>
                    run("member", {
                      id,
                      team: v.team,
                      jobs: f.getAll("jobs"),
                      role: v.role || m.role,
                    })
                  }
                >
                  {can("access") && id !== d.uid && (
                    <label>
                      Perfil
                      <select name="role" defaultValue={m.role}>
                        <option value="admin">Administrador</option>
                        {Object.entries(d.roles || {}).map(([key, r]) => (
                          <option key={key} value={key}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <Field
                    name="team"
                    label="Equipe"
                    options={cfg.teams}
                    value={m.team}
                  />
                  {cfg.jobs.map((x) => (
                    <label key={x}>
                      <input
                        type="checkbox"
                        name="jobs"
                        value={x}
                        defaultChecked={m.jobs.includes(x)}
                      />
                      {x}
                    </label>
                  ))}
                </Form>
                {can("access") && id !== d.uid && (
                  <button
                    onClick={() => {
                      if (confirm("Remover este membro?"))
                        run("remove", { id });
                    }}
                  >
                    Remover membro
                  </button>
                )}
              </details>
            )}
          </div>
        ))
      ) : (
        <>
          <div className="group-cover">
            <img
              className="cover"
              src={cover || "/fotos/louvor800.webp"}
              referrerPolicy="no-referrer"
              alt=""
            />
            {can("settings") && (
              <button
                aria-label="Editar capa e nome"
                aria-expanded={coverOpen}
                onClick={() => toggleCover(!coverOpen)}
              >
                <FiCamera />
              </button>
            )}
            <h2>{d.name}</h2>
          </div>
          {can("settings") && coverOpen && (
            <Form
              save={(v) =>
                run(
                  "settings",
                  { name: v.name, cover: v.cover, body: cfg },
                  () => toggleCover(false),
                )
              }
            >
              <Field name="name" label="Ministério" required value={d.name} />
              <ImageField name="cover" label="Capa" value={d.cover} />
            </Form>
          )}
          {can("invite") && (
            <button
              className="menu-row invite"
              onClick={() => run("invite", {})}
            >
              <FiUserPlus />
              <span>
                Convidar membros
                <small>Gerar convite de uso único por 7 dias</small>
              </span>
              <FiChevronRight />
            </button>
          )}
          <div className="management">
            {can("settings") &&
              (
                [
                  ["teams", "Equipes", FiUsers],
                  ["jobs", "Funções", FiBriefcase],
                  ["categories", "Classificações", FiGrid],
                ] as const
              ).map(([key, label, Icon]) =>
                key === "jobs" ? (
                  <button
                    key={key}
                    className="menu-row jobs-link"
                    onClick={() => showJobs(true)}
                  >
                    <Icon />
                    {label}
                    <FiChevronRight />
                  </button>
                ) : (
                  <details key={key}>
                    <summary>
                      <Icon />
                      {label}
                      <FiChevronRight />
                    </summary>
                    <Form
                      save={(v) =>
                        run("settings", {
                          name: d.name,
                          cover: d.cover,
                          body: { ...cfg, [key]: lines(v[key]) },
                        })
                      }
                    >
                      <Field
                        name={key}
                        label="Um item por linha"
                        type="area"
                        value={cfg[key].join("\n")}
                      />
                    </Form>
                  </details>
                ),
              )}
            {can("access") && (
              <>
                <details className="card">
                  <summary>
                    <FiShield />
                    Administradores
                    <FiChevronRight />
                  </summary>
                  <p>
                    Administradores gerenciam todos os perfis. Para trocar de
                    perfil, use a aba Membros.
                  </p>
                  {entries.map(([id, m]) => (
                    <label key={id}>
                      <input
                        type="checkbox"
                        role="switch"
                        checked={m.role === "admin"}
                        disabled={id === d.uid}
                        onChange={(e) => {
                          if (
                            confirm(
                              e.target.checked
                                ? "Conceder acesso total a " + m.name + "?"
                                : "Voltar ao perfil de membro?",
                            )
                          )
                            run("member", {
                              id,
                              role: e.target.checked ? "admin" : "member",
                              team: m.team,
                              jobs: m.jobs,
                            });
                        }}
                      />
                      {m.name} · {m.jobs.join(", ")}
                    </label>
                  ))}
                </details>
                <details className="card">
                  <summary>
                    <FiLock />
                    Perfis e permissões
                    <FiChevronRight />
                  </summary>
                  <p>
                    Novos convites usam o perfil {d.roles?.member.name}. Editar
                    inclui visualizar o módulo correspondente.
                  </p>
                  {Object.keys(d.roles || {}).map((id) => (
                    <Role key={id} id={id} />
                  ))}
                  <Role />
                </details>
              </>
            )}
            {can("settings") && (
              <details>
                <summary>
                  <FiLayers />
                  Módulos
                  <FiChevronRight />
                </summary>
                <Form
                  save={(_, f) =>
                    run("settings", {
                      name: d.name,
                      cover: d.cover,
                      body: { ...cfg, disabled: f.getAll("disabled") },
                    })
                  }
                >
                  <p>Desativar módulos para todos</p>
                  {["scales", "songs", "chat"].map((x, i) => (
                    <label key={x}>
                      <input
                        name="disabled"
                        type="checkbox"
                        value={x}
                        defaultChecked={cfg.disabled.includes(x)}
                      />
                      {["Escalas", "Repertório", "Mensagens"][i]}
                    </label>
                  ))}
                </Form>
              </details>
            )}
            {can("settings") && (
              <details className="card">
                <summary>
                  <FiList />
                  Modelos de roteiro
                  <FiChevronRight />
                </summary>
                {[
                  ...Object.entries(d.templates || {}).filter(
                    ([, x]) => !x.deleted,
                  ),
                  ["", undefined] as const,
                ].map(([id, t]) => (
                  <details key={id}>
                    <summary>{t?.title || "＋ Criar modelo"}</summary>
                    <Form
                      save={(body) =>
                        run("save", {
                          kind: "templates",
                          id: id || undefined,
                          body,
                        })
                      }
                    >
                      <Field
                        name="title"
                        label="Nome"
                        value={t?.title}
                        required
                      />
                      <Field
                        name="script"
                        type="area"
                        label="Momentos"
                        value={t?.script}
                        required
                      />
                    </Form>
                    {id && <Delete id={id} kind="templates" />}
                  </details>
                ))}
              </details>
            )}
            {can("trash") && (
              <details className="card">
                <summary>
                  <FiTrash2 />
                  Lixeira
                  <FiChevronRight />
                </summary>
                {(["scales", "songs", "templates"] as const).map(
                  (kind, i) =>
                    can((["plan", "music", "settings"] as const)[i]) &&
                    Object.entries(d[kind] || {}).map(
                      ([id, x]) =>
                        x.deleted && (
                          <div className="row" key={id}>
                            {x.title}
                            <button
                              onClick={() => run("restore", { kind, id })}
                            >
                              Restaurar
                            </button>
                          </div>
                        ),
                    ),
                )}
              </details>
            )}
          </div>
          {can("integrations") && (
            <details className="card integrations">
              <summary>
                <FiLink />
                Holyrics e tokens de API
                <FiChevronRight />
              </summary>
              <p>
                Ative o API Server do Holyrics na porta 8091 deste computador.
                No repertório, abra uma música com letra e escolha Enviar ao
                Holyrics.
              </p>
              <p>GET /api/louvor · Authorization: Bearer TOKEN</p>
              <p>
                Acesso de leitura a músicas e roteiros por 90 dias. Copie o
                código ao gerar.
              </p>
              {can("songs") && can("scales") && (
                <Form label="Gerar token" save={(v) => run("token", v)}>
                  <Field name="name" label="Nome da integração" required />
                </Form>
              )}
              {Object.entries(d.tokens || {}).map(([id, t]) => (
                <div className="row" key={id}>
                  {t.name} · {t.created.slice(0, 10)}
                  <button onClick={() => run("revoke", { id })}>Revogar</button>
                </div>
              ))}
            </details>
          )}
        </>
      )}
    </div>
  );
}

function PersonalCalendar() {
  const { d } = useMinistry();
  const events = Object.entries(d.scales || {})
    .filter(
      ([, s]) =>
        !s.deleted &&
        Object.hasOwn(s.people, d.uid) &&
        s.answers[d.uid] !== "Recusado",
    )
    .map(([id, s]) => ({
      id,
      title: s.title,
      date: s.date,
      time: s.time,
      job: s.people[d.uid],
    }));
  function download() {
    const url = URL.createObjectURL(
      new Blob([calendarFile(events)], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "minhas-escalas.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <details>
      <summary>Google Agenda · Exportar escalas</summary>
      <p>
        Importe o arquivo na sua agenda. Inclui escalas pendentes e confirmadas
        com duração de uma hora. Mudanças posteriores exigem nova importação.
      </p>
      {events.length ? (
        <button onClick={download}>Baixar minhas escalas (.ics)</button>
      ) : (
        <p>Sem escalas para exportar.</p>
      )}
    </details>
  );
}
