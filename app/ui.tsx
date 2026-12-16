import { FiArrowUpRight } from "react-icons/fi";
import { resolve, ig } from "../lib/links";
import c from "../lib/content.json";
import { Copy } from "./controls";
import { Photo } from "./photo";
import { dateLabel, hour, type Special } from "../lib/schedule";
export function Button({
  name,
  style = "",
  href,
}: {
  name: string;
  style?: string;
  href?: string;
}) {
  const url = href || resolve(name);
  return (
    <a
      className={"btn " + style}
      href={url}
      {...(url.startsWith("https://")
        ? {
            target: "_blank",
            rel: "noopener noreferrer",
            title: "Abrir em nova aba.",
          }
        : {})}
    >
      {name.replace(" ↗", "")}
      <FiArrowUpRight />
    </a>
  );
}
export function Actions({ line }: { line: string }) {
  return (
    <div className="actions">
      {line
        .replaceAll("**", "")
        .split(" · ")
        .map((name, i) =>
          name === "Copiar endereço" ? (
            <Copy key={name} address={c.address} />
          ) : name === "Compartilhar encontro" ? (
            <Copy key={name} />
          ) : (
            <Button key={name} name={name} style={i ? "outline" : "red"} />
          ),
        )}
    </div>
  );
}
export function Failure() {
  return (
    <>
      <p>{c.agenda[5]}</p>
      <div className="actions">
        <Button name="Tentar novamente" href="/agenda" />
        <Button name="Ver avisos no Instagram" href={ig} style="outline" />
      </div>
    </>
  );
}
export function Card({ event: e }: { event: Special }) {
  return (
    <a className="card" href={"/agenda/" + e.slug}>
      <Photo id={e.photo} />
      <strong>
        {dateLabel(e.start)} às {hour(e.start)}
      </strong>
      <h3>{e.title}</h3>Ver detalhes <FiArrowUpRight />
    </a>
  );
}
