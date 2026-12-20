"use client";
import "./ministry.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  FiCalendar,
  FiCheck,
  FiCopy,
  FiHome,
  FiMessageCircle,
  FiMusic,
  FiUsers,
  FiRefreshCw,
  FiArrowLeft,
  FiChevronRight,
  FiChevronDown,
  FiSettings,
  FiBell,
  FiX,
  FiMoreVertical,
  FiBarChart2,
  FiGrid,
  FiUserMinus,
} from "react-icons/fi";
import { MdOutlineCake, MdOutlineCampaign } from "react-icons/md";
import { Logo } from "../../logo";
import { ThemeToggle } from "../../controls";
import { Dashboard, GroupImage } from "./dashboard";
import type { Group, MinistryData, Permission } from "../../../lib/louvor";
import { change } from "./actions";
import { Avatar, Context, Field, Form, type Run } from "./shared";
import { Messages, Availability } from "./conversations";
import { Schedules } from "./schedules";
import { Repertoire } from "./songs";
import { Settings, Profile } from "./settings";
const tabs = [
  ["Início", FiHome],
  ["Escalas", FiCalendar],
  ["Repertório", FiMusic],
  ["Mensagens", FiMessageCircle],
  ["Ministério", FiUsers],
] as const;
type GeneratedCode = { kind: "invite" | "token"; value: string };

function CodeDialog({
  code,
  dismiss,
}: {
  code: GeneratedCode;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const invite = code.kind === "invite";

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code.value);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <dialog
      className="code-dialog"
      ref={dialog}
      onClose={dismiss}
      aria-labelledby="code-title"
      aria-describedby="code-validity"
    >
      <div className="code-heading">
        <h2 id="code-title">
          {invite ? "Convite criado" : "Token de leitura criado"}
        </h2>
        <button
          aria-label="Fechar aviso"
          onClick={() => dialog.current?.close()}
        >
          <FiX />
        </button>
      </div>
      <p id="code-validity">
        {invite ? "Uso único · Válido por 7 dias" : "Válido por 90 dias"}
      </p>
      <code tabIndex={0}>{code.value}</code>
      <button className="primary" onClick={copyCode}>
        {copy === "done" ? <FiCheck /> : <FiCopy />}
        <span role="status">
          {copy === "done" ? "Código copiado" : "Copiar código"}
        </span>
      </button>
      {copy === "failed" && (
        <p role="alert">Selecione o código acima e copie manualmente.</p>
      )}
    </dialog>
  );
}

export default function Ministry({
  groups,
  accountActions,
  logoutError,
  data: d,
  email,
  providers,
  today,
}: {
  groups: Group[];
  accountActions: React.ReactNode;
  logoutError: boolean;
  data: MinistryData | null;
  email: string;
  providers: string[];
  today: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState("Início");
  const [menu, showMenu] = useState(false);
  const [message, notice] = useState(
    logoutError ? "Não foi possível sair. Tente novamente." : "",
  );
  const [secret, setSecret] = useState<GeneratedCode | null>(null);
  const can = (p: Permission) => !!d?.rights.includes(p);
  const run: Run = async (op, payload, done) => {
    notice("");
    setSecret(null);
    start(async () => {
      try {
        const result = await change(
          d?.id ?? null,
          d?.version ?? null,
          op,
          payload,
        );
        if (result.error || !result.value) {
          notice(result.error || "Não foi possível salvar.");
          return;
        }
        if (op === "join" || op === "create") {
          router.push("/conta/louvor?id=" + result.value);
          return;
        }
        if (op === "token" || op === "invite")
          setSecret({ kind: op, value: result.value });
        else notice("Alterações salvas.");
        done?.(result.value);
        router.refresh();
      } catch {
        notice("Falha de conexão. Atualize a página e tente novamente.");
      }
    });
  };
  const switchTab = (name: string) => {
    showMenu(false);
    setTab(name);
    notice("");
    setSecret(null);
    window.scrollTo(0, 0);
  };
  const extras = [
    ["Visão geral", FiGrid, "Início", true],
    ["Avisos", MdOutlineCampaign, "Mensagens", can("chat")],
    [
      "Indisponibilidades",
      FiUserMinus,
      "Indisponibilidades",
      can("profile") || can("plan") || can("access"),
    ],
    ["Panorama de escalas", FiBarChart2, "Panorama de escalas", can("scales")],
    ["Aniversariantes", MdOutlineCake, "Aniversariantes", can("directory")],
  ] as const;
  return (
    <div className={d ? "louvor workspace" : "louvor"}>
      {d && (
        <aside className={menu ? "rail expanded" : "rail"}>
          <Logo />
          <button className="identity" onClick={() => switchTab("Perfil")}>
            <Avatar person={d.me} />
            <span>
              {d.me.name}
              <small>{email}</small>
            </span>
          </button>
          <nav className="dock" aria-label="Ministério">
            {tabs.map(([name, Icon], n) => {
              const permission = (
                [null, "scales", "songs", "chat", null] as const
              )[n];
              return (
                (!permission || can(permission)) && (
                  <button
                    key={name}
                    aria-pressed={tab === name}
                    onClick={() => switchTab(name)}
                  >
                    <Icon />
                    {name}
                    <FiChevronRight />
                  </button>
                )
              );
            })}
          </nav>
          <nav className="extras" aria-label="Atalhos">
            {extras.map(
              ([label, Icon, target, allowed]) =>
                allowed && (
                  <button
                    key={label}
                    aria-current={
                      tab === target && label === target ? "page" : undefined
                    }
                    onClick={() => switchTab(target)}
                  >
                    <Icon />
                    {label}
                  </button>
                ),
            )}
            <a href="/">
              <FiArrowLeft />
              Site da CEPAC
            </a>
            <button onClick={() => router.refresh()}>
              <FiRefreshCw />
              Atualizar
            </button>
          </nav>
          <div className="preferences">
            <button onClick={() => switchTab("Configurações")}>
              <FiSettings />
              Configurações
            </button>
            <ThemeToggle />
          </div>
        </aside>
      )}
      <div className="studio">
        {d ? (
          <div className="topbar">
            <button
              className="mobile-profile"
              aria-label="Menu pessoal"
              aria-expanded={menu}
              onClick={() => showMenu(!menu)}
            >
              <Avatar person={d.me} />
            </button>
            {tab === "Indisponibilidades" && (
              <button
                className="close-away"
                aria-label="Fechar indisponibilidades"
                onClick={() => switchTab("Início")}
              >
                <FiX />
              </button>
            )}
            <div className="module-title">
              <span className="label">Louvor</span>
              <h1>{tab}</h1>
            </div>
            <div className="tools">
              <div className="group-select">
                <GroupImage group={d} />
                <span>{d.name}</span>
                <FiChevronDown />
                <select
                  aria-label="Ministério ativo"
                  value={d.id}
                  onChange={(e) =>
                    router.push("/conta/louvor?id=" + e.target.value)
                  }
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                  <option value="">+ Criar ou entrar</option>
                </select>
              </div>
              {tab === "Ministério" && (
                <button
                  aria-label="Atualizar ministério"
                  onClick={() => router.refresh()}
                >
                  <FiRefreshCw />
                </button>
              )}
              {tab === "Ministério" || tab === "Mensagens" ? (
                <details className="more-menu">
                  <summary aria-label="Mais opções">
                    <FiMoreVertical />
                  </summary>
                  <div>
                    <button onClick={() => router.refresh()}>Atualizar</button>
                    <button onClick={() => switchTab("Perfil")}>
                      Meu perfil
                    </button>
                    <button onClick={() => switchTab("Configurações")}>
                      Configurações
                    </button>
                  </div>
                </details>
              ) : (
                tab !== "Indisponibilidades" &&
                can("chat") && (
                  <button
                    aria-label="Avisos"
                    onClick={() => switchTab("Mensagens")}
                  >
                    <FiBell />
                  </button>
                )
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="row">
              <a href="/">
                <FiArrowLeft /> Site da CEPAC
              </a>
              <ThemeToggle />
            </div>
            <Logo />
            <span className="label">Louvor</span>
            <h1>Ministérios</h1>
          </>
        )}
        <div className={tab === "Início" && d ? "home" : "content"}>
          {secret && !pending && (
            <CodeDialog code={secret} dismiss={() => setSecret(null)} />
          )}
          {(pending || message) && (
            <div className="notice" role="status">
              {pending ? "Salvando…" : message}
              {!pending && (
                <button aria-label="Fechar aviso" onClick={() => notice("")}>
                  ×
                </button>
              )}
            </div>
          )}
          <fieldset disabled={pending}>
            {!d ? (
              <>
                {groups.length > 0 && (
                  <a href="/conta/louvor">← Meus ministérios</a>
                )}
                <div className="card">
                  <h2>Entrar com convite</h2>
                  <Form
                    label="Participar"
                    save={(v) => run("join", { ...v, code: v.code.trim() })}
                  >
                    <Field name="name" label="Seu nome" required />
                    <Field name="code" label="Código do convite" required />
                  </Form>
                </div>
                <div className="card">
                  <h2>Criar ministério</h2>
                  <p>Você será administrador deste novo ministério.</p>
                  <Form label="Criar" save={(v) => run("create", v)}>
                    <Field name="name" label="Seu nome" required />
                    <Field name="group" label="Nome do ministério" required />
                  </Form>
                </div>
                <div className="card">{accountActions}</div>
              </>
            ) : (
              <Context.Provider value={{ d, can, run, notice }}>
                {tab === "Escalas" && can("scales") && (
                  <Schedules
                    today={today}
                    panorama={() => switchTab("Panorama de escalas")}
                  />
                )}
                {[
                  "Início",
                  "Aniversariantes",
                  "Panorama de escalas",
                  "Mais tocadas",
                  "Retrospectiva",
                  "Minhas escalas",
                ].includes(tab) && (
                  <Dashboard
                    key={tab}
                    groups={groups}
                    today={today}
                    tab={tab}
                    go={switchTab}
                  />
                )}
                {tab === "Repertório" && can("songs") && <Repertoire />}
                {tab === "Mensagens" && can("chat") && <Messages />}
                {tab === "Ministério" && <Settings groups={groups} />}
                {tab === "Indisponibilidades" &&
                  (can("profile") || can("plan") || can("access")) && (
                    <Availability today={today} />
                  )}
                {["Perfil", "Configurações"].includes(tab) && (
                  <Profile
                    key={tab}
                    edit={false}
                    email={email}
                    providers={providers}
                    accountActions={accountActions}
                  />
                )}
              </Context.Provider>
            )}
          </fieldset>
        </div>
      </div>
    </div>
  );
}
