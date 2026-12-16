import c from "../lib/content.json";
import type { Store } from "../lib/store";
import { resolve } from "../lib/links";
import { FiArrowUpRight } from "react-icons/fi";
import { Photo } from "./photo";
import { Carousel } from "./controls";
import { Button, Actions, Card, Failure } from "./ui";
const h = c.home.map((x) => x.replace(/^#+ /, "").replaceAll("**", ""));
export default function Home({ data }: { data: Store }) {
  const { week, future, failed, highlights } = data;
  const slides = highlights.map((s) => ({
    ...s,
    hrefs: s.hrefs ?? s.actions.map(resolve),
  }));
  return (
    <>
      {slides.length ? (
        <Carousel slides={slides} interval={Number(process.env.CAROUSEL_MS)} />
      ) : (
        <h1 className="wrap">{h[1]}</h1>
      )}
      <section className="wrap about">
        <div className="pair">
          <Photo id="oracao" />
          <Photo id="casa" />
        </div>
        <div>
          <span className="label">{h[9]}</span>
          <h2>{h[10]}</h2>
          <p>{h[11]}</p>
          <Button name={h[12]} />
        </div>
      </section>
      <section className="dark">
        <div className="wrap times">
          <div>
            <span className="label">{h[13]}</span>
            <h2>{h[14]}</h2>
            <p>{h[19]}</p>
            <Actions line={h[20]} />
          </div>
          <div>
            {week.map((w) => (
              <div className="row" key={w.id}>
                <strong>{w.id === "quarta" ? "Culto" : w.name}</strong>
                <span>
                  {w.day}
                  {w.change ? ", " + w.change : ""} às {w.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap block">
        <span className="label">{h[21]}</span>
        <div className="heading">
          <h2>{h[future.length || failed ? 22 : 24]}</h2>
          {!failed && (
            <Button name={h[future.length ? 23 : 26]} style="outline" />
          )}
        </div>
        {failed ? (
          <Failure />
        ) : future.length ? (
          <div className="grid">
            {future.slice(0, 3).map((e) => (
              <Card event={e} key={e.slug} />
            ))}
          </div>
        ) : (
          <p>{h[25]}</p>
        )}
      </section>
      <section className="warm">
        <div className="wrap block">
          <span className="label">{h[27]}</span>
          <div className="heading">
            <h2>{h[28]}</h2>
            <Button name={h[30]} style="outline" />
          </div>
          <div className="feature">
            {h[29].split(" · ").map((name, i) => (
              <a href={resolve(name)} key={name}>
                <Photo id={["infantil", "louvor", "oracao"][i]} />
                <span>
                  {name}
                  <FiArrowUpRight />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap block social">
        <span className="label">{h[31]}</span>
        <div className="heading">
          <h2>{h[32]}</h2>
          <Button name={h[33]} style="red" />
        </div>
        <div
          className="gallery"
          role="region"
          aria-label="Fotos da comunidade"
          tabIndex={0}
        >
          {["casa", "culto", "templo", "casal", "comunidade", "infantil"].map(
            (id) => (
              <Photo id={id} key={id} sizes="(max-width:720px) 45vw, 16vw" />
            ),
          )}
        </div>
      </section>
    </>
  );
}
