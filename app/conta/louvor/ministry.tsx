"use client";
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
} from "react-icons/fi";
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
  const [tab, setTab] = useState(
    d?.rights.includes("scales") ? "Escalas" : "Início",
  );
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
    setTab(name);
    notice("");
    setSecret("");
    window.scrollTo(0, 0);
  };
  return (
    <div className="louvor">
      <div className="studio">
        <div className="row">
          <a href="/conta">
            <FiArrowLeft /> Minha conta
          </a>
          <button
            aria-label="Atualizar"
            onClick={() => {
              notice("");
              router.refresh();
            }}
          >
            <FiRefreshCw />
          </button>
        </div>
        <div className="row">
          <h1>{d ? tab : "Ministérios"}</h1>
          {d && (
            <button aria-label="Meu perfil" onClick={() => switchTab("Perfil")}>
              <Avatar person={d.me} />
            </button>
          )}
        </div>
        {d && (
          <select
            className="switcher"
            aria-label="Ministério ativo"
            value={d.id}
            onChange={(e) => router.push("/conta/louvor?id=" + e.target.value)}
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
            <option value="">+ Criar ou entrar</option>
          </select>
        )}
        {d && (
          <div className="dock">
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
                  </button>
                )
              );
            })}
          </div>
        )}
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
              {tab === "Início" && (
                <>
                  <h2>Olá, {d.me.name}</h2>
                  <p>
                    {d.name} · {d.me.jobs.join(" · ") || "Minha equipe"}
                  </p>
                  <button onClick={() => switchTab("Perfil")}>
                    Meu perfil e integrações →
                  </button>
                  {can("scales") && <Schedules today={today} mine />}
                </>
              )}
              {tab === "Repertório" && can("songs") && <Repertoire />}
              {tab === "Mensagens" && can("chat") && <Messages />}
              {tab === "Ministério" && <Settings />}
              {tab === "Perfil" && (
                <Profile email={email} providers={providers} />
              )}
            </Context.Provider>
          )}
        </fieldset>
      </div>
    </div>
  );
}
