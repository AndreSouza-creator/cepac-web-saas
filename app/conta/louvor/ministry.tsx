"use client";
import "./ministry.css";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  FiCalendar,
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
  FiBarChart2,
  FiGrid,
  FiUserMinus,
} from "react-icons/fi";
import { MdOutlineCake, MdOutlineCampaign } from "react-icons/md";
import { ThemeToggle } from "../../controls";
import { Dashboard, GroupImage } from "./dashboard";
import type { Group, MinistryData, Permission } from "../../../lib/louvor";
import { change } from "./actions";
import { Avatar, Context, Field, Form, type Run } from "./shared";
import { Schedules, Messages } from "./schedules";
import { Repertoire } from "./songs";
import { Settings, Profile } from "./settings";
const tabs = [
  ["Início", FiHome],
  ["Escalas", FiCalendar],
  ["Repertório", FiMusic],
  ["Mensagens", FiMessageCircle],
  ["Ministério", FiUsers],
] as const;
export default function Ministry({
  groups,
  data: d,
  email,
  providers,
  today,
}: {
  groups: Group[];
  data: MinistryData | null;
  email: string;
  providers: string[];
  today: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState("Início");
  const [menu, showMenu] = useState(false);
  const [message, notice] = useState("");
  const [secret, setSecret] = useState("");
  const can = (p: Permission) => !!d?.rights.includes(p);
  const run: Run = async (op, payload, done) => {
    notice("");
    setSecret("");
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
          setSecret(
            (op === "token"
              ? "Token de leitura · 90 dias"
              : "Convite de uso único · 7 dias") +
              "\n" +
              result.value,
          );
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
    setSecret("");
    window.scrollTo(0, 0);
  };
  const extras = [
    ["Visão geral", FiGrid, "Início", true],
    ["Avisos", MdOutlineCampaign, "Mensagens", can("chat")],
    ["Indisponibilidades", FiUserMinus, "Indisponibilidades", can("profile")],
    ["Panorama de escalas", FiBarChart2, "Panorama de escalas", can("scales")],
    ["Aniversariantes", MdOutlineCake, "Aniversariantes", can("directory")],
  ] as const;
  return (
    <div className={d ? "louvor workspace" : "louvor"}>
      {d && (
        <aside className={menu ? "rail expanded" : "rail"}>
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
                  <button key={label} onClick={() => switchTab(target)}>
                    <Icon />
                    {label}
                  </button>
                ),
            )}
            <a href="/conta">
              <FiArrowLeft />
              Minha conta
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
            <h1>{tab}</h1>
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
              {can("chat") && (
                <button
                  aria-label="Avisos"
                  onClick={() => switchTab("Mensagens")}
                >
                  <FiBell />
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="row">
              <a href="/conta">
                <FiArrowLeft /> Minha conta
              </a>
              <ThemeToggle />
            </div>
            <h1>Ministérios</h1>
          </>
        )}
        <div className={tab === "Início" && d ? "home" : "content"}>
          {(pending || message || secret) && (
            <div className="notice" role="status">
              {pending ? (
                "Salvando…"
              ) : secret ? (
                <>
                  <pre>{secret}</pre>
                  <button
                    onClick={() =>
                      navigator.clipboard.writeText(secret.split("\n")[1]).then(
                        () => notice("Copiado."),
                        () => notice("Selecione e copie o código."),
                      )
                    }
                  >
                    Copiar código
                  </button>{" "}
                  {message}
                </>
              ) : (
                message
              )}{" "}
              {!pending && (
                <button
                  aria-label="Fechar aviso"
                  onClick={() => {
                    notice("");
                    setSecret("");
                  }}
                >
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
              </>
            ) : (
              <Context.Provider value={{ d, can, run, notice }}>
                {tab === "Escalas" && can("scales") && (
                  <Schedules today={today} />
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
                {tab === "Ministério" && <Settings />}
                {["Perfil", "Configurações", "Indisponibilidades"].includes(
                  tab,
                ) && (
                  <Profile
                    key={tab}
                    edit={tab === "Indisponibilidades"}
                    email={email}
                    providers={providers}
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
