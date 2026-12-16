import { Fragment } from "react";
import type { Store } from "../lib/store";
import { localDate, dateLabel, hour, type Special } from "../lib/schedule";
import c from "../lib/content.json";
import { routes, maps } from "../lib/links";
import { Actions, Button, Card, Failure } from "./ui";
import { Photo } from "./photo";
import { Copy, Filters, MapView } from "./controls";

const images: Record<string, string> = {
  "/visita": "templo",
  "/a-igreja": "comunidade",
  "/ministerios": "louvor",
  "/ministerios/infantil": "infantil",
  "/ministerios/louvor": "louvor",
  "/ministerios/intercessao": "oracao",
  "/agenda": "culto",
  "/participar": "casa",
  "/mensagens": "casal",
  "/oracao": "intercessao",
  "/contato": "templo",
};
function Directory({ data }: { data: Store }) {
  const themes = Array.from(new Set(data.ministries.map((m) => m.theme)));
  return (
    <>
      <nav id="temas" aria-label="Temas">
        {themes.map((t, i) => (
          <a key={t} href={"#g" + i}>
            {t}
          </a>
        ))}
      </nav>
      {themes.map((t, i) => (
        <section className="topic" id={"g" + i} key={t}>
          <h2>{t}</h2>
          <div className="grid">
            {data.ministries
              .filter((m) => m.theme === t)
              .map((m) => (
                <article key={m.name}>
                  <h3>
                    {routes[m.name] ? (
                      <a className="textlink" href={routes[m.name]}>
                        {m.name} ↗
                      </a>
                    ) : (
                      m.name
                    )}
                  </h3>
                  <p>{m.description}</p>
                </article>
              ))}
          </div>
          <a className="textlink" href="#temas">
            Voltar aos temas ↑
          </a>
        </section>
      ))}
    </>
  );
}
function Week({ data }: { data: Store }) {
  return (
    <>
      <div className="week">
        {data.week.map((w) => (
          <article key={w.id}>
            <strong>
              {w.day}
              {w.change ? ", " + w.change : ""} · {w.time}
            </strong>
            <div>
              <h3>{w.name}</h3>
              <p>{w.description}</p>
              {w.id === "tarde-da-vitoria" && (
                <a className="textlink" href="/agenda/tarde-da-vitoria">
                  Ver detalhes
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <p>{c.address}</p>
      <Actions line={c.agenda[0]} />
      <h2>Encontros especiais</h2>
      {data.failed ? (
        <Failure />
      ) : (
        <Filters
          items={data.future.map((e) => ({
            month: localDate(new Date(e.start)).slice(0, 7),
            node: <Card key={e.slug} event={e} />,
          }))}
          empty={c.agenda[3]}
        />
      )}
    </>
  );
}
function adjust(line: string, week: Store["week"]) {
  for (const w of week) {
    const when = (w.change ? "Em " + w.change + ", às " : "Às ") + w.time;
    if (w.id === "ebd") line = line.replace("Às 9h começa", when + " começa");
    if (w.id === "celebracao")
      line = line.replace("Às 10h15 nos", when + " nos");
    if (w.id === "tarde-da-vitoria") {
      const day = w.change ? "em " + w.change : w.day.toLowerCase();
      line = line
        .replace("segunda-feira às 15h", day + " às " + w.time)
        .replace(
          "Às segundas-feiras, às 15h",
          (w.change ? "Em " + w.change : "Às segundas-feiras") +
            ", às " +
            w.time,
        );
    }
  }
  return line;
}
export function Internal({
  path,
  body,
  data,
  photo = images[path],
}: {
  path: string;
  body: string[];
  data: Store;
  photo?: string;
}) {
  const [title, intro, ...rest] = body;
  const action = rest[0]?.startsWith("**") ? rest.shift() : null;
  return (
    <div className="wrap inner">
      <div className="intro">
        <div>
          <span className="label">
            {path.startsWith("/ministerios/") ? (
              <a href="/ministerios">Ministérios</a>
            ) : path === "/agenda/tarde-da-vitoria" ? (
              data.week
                .filter((w) => w.id === "tarde-da-vitoria")
                .map((w) => w.day + " · " + w.time)
            ) : (
              "CEPAC Church"
            )}
          </span>
          <h1>{title.slice(2)}</h1>
          <p>{intro}</p>
          {action && <Actions line={action} />}
        </div>
        <Photo id={photo} priority />
      </div>
      {path === "/ministerios" && <Directory data={data} />}
      <div className="story">
        {rest.map((s, i) => {
          const text = adjust(s, data.week);
          if (text.startsWith("**"))
            return (
              <Fragment key={i}>
                <Actions line={text} />
                {text.includes("Copiar endereço") && (
                  <MapView address={c.address} />
                )}
              </Fragment>
            );
          if (text.startsWith("#### ")) {
            if (path === "/visita")
              return (
                <details key={i}>
                  <summary>{text.slice(5)}</summary>
                  <p>{rest[i + 1]}</p>
                </details>
              );
            return <h3 key={i}>{text.slice(5)}</h3>;
          }
          if (path === "/visita" && rest[i - 1]?.startsWith("#### "))
            return null;
          if (text.startsWith("### ")) {
            const heading = text.slice(4);
            if (heading === "Nossa história")
              return (
                <div key={i} id="nossa-historia">
                  <Photo id="templo" />
                  <span className="label">{heading}</span>
                </div>
              );
            return (
              <Fragment key={i}>
                <h2 id={heading === "Toda semana" ? "semana" : undefined}>
                  {heading}
                </h2>
                {heading === "Toda semana" && <Week data={data} />}
                {heading === "Mensagens em destaque" && (
                  <>
                    <p>Perguntas para reflexão da equipe editorial da CEPAC.</p>
                    {data.messages.map((m) => (
                      <article key={m.url}>
                        <h3>{m.title}</h3>
                        <p>{m.question}</p>
                        <Button name={m.action} href={m.url} />
                      </article>
                    ))}
                  </>
                )}
              </Fragment>
            );
          }
          if (text.startsWith("# ")) return <h2 key={i}>{text.slice(2)}</h2>;
          return <p key={i}>{text}</p>;
        })}
      </div>
    </div>
  );
}
export function EventPage({ event: e }: { event: Special }) {
  const past = Date.parse(e.start) <= Date.now(),
    cancel = e.status === "cancelled",
    active = !past && !cancel;
  const day = dateLabel(e.start),
    time = hour(e.start);
  const status = cancel
    ? 12
    : past
      ? 13
      : e.status === "closed"
        ? 10
        : e.status === "rescheduled"
          ? 11
          : 0;
  const stamp = (t: number) =>
    new Date(t).toISOString().replaceAll(/[-:]/g, "").slice(0, 15) + "Z";
  const start = Date.parse(e.start),
    end = Date.parse(e.end || "");
  const calendar =
    end > start &&
    "https://calendar.google.com/calendar/render?" +
      new URLSearchParams({
        action: "TEMPLATE",
        text: e.title,
        dates: stamp(start) + "/" + stamp(end),
        location: e.location || c.address,
      });
  return (
    <div className="wrap inner">
      <div className="intro">
        <div>
          <span className="label">
            {day} às {time}
          </span>
          <h1>{e.title}</h1>
          <p>{e.description}</p>
          {!!status && (
            <p>
              <strong>
                {c.event[status]
                  .slice(2)
                  .replace("{data}", day)
                  .replace("{hora}", time)
                  .replace("{evento}", e.title)}
              </strong>
            </p>
          )}
          {active && <p>{e.location || c.address}</p>}
        </div>
        <Photo id={e.photo} priority />
      </div>
      <div className="actions">
        {active && (
          <>
            {(e.map || !e.location) && (
              <Button name="Abrir rota" href={e.map || maps} />
            )}
            {calendar && (
              <Button name="Adicionar ao calendário" href={calendar} />
            )}
            {e.registration && e.status !== "closed" && (
              <Button
                style="red"
                name="Fazer inscrição"
                href={e.registration}
              />
            )}
            <Copy />
          </>
        )}
        <Button style="outline" name="Voltar à agenda" />
      </div>
    </div>
  );
}
