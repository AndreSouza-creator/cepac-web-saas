"use client";
import { changeTheme } from "./conta/aparencia/actions";
import { advance, keyCommand, type SlideState } from "../lib/carousel";
import { useReducer, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUpRight,
  FiMenu,
  FiMoon,
  FiSun,
  FiX,
} from "react-icons/fi";
import { FaPause, FaPlay } from "react-icons/fa6";
import type { Highlight } from "../lib/store";
import { Photo } from "./photo";

export function ThemeToggle() {
  const [saving, setSaving] = useState(false);
  async function toggle() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    const theme = current === "dark" ? "light" : "dark";
    if (root.dataset.profile) {
      setSaving(true);
      try {
        if (!(await changeTheme(theme))) throw Error();
        root.dataset.theme = theme;
      } catch {
        window.alert("Não foi possível salvar o tema. Tente novamente.");
      } finally {
        setSaving(false);
      }
      return;
    }
    root.dataset.theme = theme;
    try {
      localStorage.setItem("cepac-theme", theme);
    } catch {
      // A escolha ainda vale nesta página se o navegador bloquear o armazenamento.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      disabled={saving}
      onClick={toggle}
    >
      <span className="to-dark" aria-label="Ativar tema escuro" role="img">
        <FiMoon aria-hidden="true" />
      </span>
      <span className="to-light" aria-label="Ativar tema claro" role="img">
        <FiSun aria-hidden="true" />
      </span>
    </button>
  );
}

export function Menu({ links }: { links: [string, string][] }) {
  const path = usePathname(),
    [open, set] = useState(false),
    toggle = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <div
      ref={menu}
      className="menu"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-controls="nav"
        aria-expanded={open}
        onClick={() => set((current) => !current)}
      >
        {open ? <FiX /> : <FiMenu />}
      </button>
      <nav id="nav" className={open ? "open" : ""} aria-label="Principal">
        {links.map(([name, url]) => (
          <a
            key={name}
            onClick={() => set(false)}
            href={url}
            aria-current={
              path === url
                ? "page"
                : url !== "/" && path.startsWith(url + "/")
                  ? "location"
                  : undefined
            }
          >
            {name}
          </a>
        ))}
        <a
          className="btn member-link"
          href="/conta/louvor"
          onClick={() => set(false)}
          aria-current={path === "/conta/louvor" ? "page" : undefined}
        >
          Área do membro
        </a>
      </nav>
    </div>
  );
}

export function Carousel({
  slides,
  interval,
}: {
  slides: Highlight[];
  interval: number;
}) {
  const [{ index: i, paused }, send] = useReducer(
    (state: SlideState, command: Parameters<typeof advance>[1]) =>
      advance(state, command, slides.length),
    { index: 0, paused: false },
  );
  const [hidden, hide] = useState(false);
  const box = useRef<HTMLElement>(null);
  const current = slides[i];
  const duration = Math.max(5000, current.interval || interval || 10000);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function reduce() {
      if (media.matches) send("pause");
    }
    reduce();
    let visible = true;
    const visibility = () => hide(!visible || document.hidden);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visibility();
    });
    observer.observe(box.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", reduce);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const stop = paused || hidden || slides.length === 1;
  useEffect(() => {
    if (stop) return;
    const timer = setTimeout(() => send("timer"), duration);
    return () => clearTimeout(timer);
  }, [i, stop, slides.length, duration]);

  const number = (n: number) => String(n).padStart(2, "0");
  return (
    <section
      className="hero"
      ref={box}
      aria-label="Destaques"
      aria-roledescription="carrossel"
      onFocus={(e) => {
        if (!e.target.closest(".play") || e.target.matches(":focus-visible"))
          send("pause");
      }}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest(".play")) send("pause");
      }}
      onKeyDown={(e) => {
        const command = keyCommand(e.key);
        if (command) {
          e.preventDefault();
          send(command);
        }
      }}
    >
      <Photo key={current.photo} id={current.photo} hero priority />
      <div className="wrap stage">
        <div aria-live={stop ? "polite" : "off"}>
          {slides.map((s, n) => {
            const Heading = n === 0 ? "h1" : "h2";
            return (
              <div key={n} hidden={n !== i} className="slide">
                <span className="label">{s.label}</span>
                <Heading>{s.title}</Heading>
                <div className="actions">
                  {s.actions.map((a, j) => (
                    <a
                      className={"btn " + (j ? "outline" : "red")}
                      key={a}
                      href={s.hrefs?.[j]}
                    >
                      {a}
                      <FiArrowUpRight />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {slides.length > 1 && (
          <div className="controls">
            <div className="progress">
              {number(i + 1)}
              <div className="bars">
                {slides.map((s, n) => (
                  <button
                    key={n}
                    aria-label={"Mostrar destaque " + (n + 1)}
                    aria-pressed={i === n}
                    onClick={() => send(n)}
                  >
                    <span>
                      {n === i && (
                        <i
                          key={String(stop)}
                          style={{
                            animationDuration: duration + "ms",
                            animationPlayState: stop ? "paused" : "running",
                          }}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              {number(slides.length)}
              <button
                className="play"
                onClick={() => send(paused ? "resume" : "pause")}
                aria-label={paused ? "Retomar destaques" : "Pausar destaques"}
              >
                {paused ? <FaPlay /> : <FaPause />}
              </button>
            </div>
            <div className="arrows">
              <button
                aria-label="Destaque anterior"
                onClick={() => send("previous")}
              >
                <FiArrowLeft />
              </button>
              <button
                aria-label="Próximo destaque"
                onClick={() => send("next")}
              >
                <FiArrowRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export function Copy({ address }: { address?: string }) {
  const [notice, set] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(address || location.href);
      set(address ? "Endereço copiado." : "Link do encontro copiado.");
    } catch {
      set(
        address
          ? "Não foi possível copiar. Selecione o endereço acima e copie manualmente."
          : "Não foi possível copiar. Copie o link na barra do navegador.",
      );
    }
  }
  return (
    <>
      <button className="btn outline" onClick={copy}>
        {address ? "Copiar endereço" : "Compartilhar encontro"}
      </button>
      <span role="status">
        {notice && (
          <span className="notice">
            {notice}
            <button aria-label="Fechar aviso" onClick={() => set("")}>
              <FiX />
            </button>
          </span>
        )}
      </span>
    </>
  );
}
export function Filters({
  items,
  empty,
}: {
  items: { month: string; node: ReactNode }[];
  empty: string;
}) {
  const [month, set] = useState("");
  return (
    <>
      <div className="actions filters">
        <button
          className={"btn " + (month ? "outline" : "")}
          onClick={() => set("")}
        >
          Todos os encontros
        </button>
        <label>
          Escolher mês{" "}
          <input
            type="month"
            value={month}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        {month && <button onClick={() => set("")}>Limpar filtros</button>}
      </div>
      <div aria-live="polite">
        {items.some((x) => !month || x.month === month) ? (
          <div className="grid">
            {items
              .filter((x) => !month || x.month === month)
              .map((x) => x.node)}
          </div>
        ) : (
          <>
            <p>{empty}</p>
            {month && (
              <button className="textlink" onClick={() => set("")}>
                Ver todos os encontros
              </button>
            )}{" "}
            <a className="textlink" href="#semana">
              Ver horários
            </a>
          </>
        )}
      </div>
    </>
  );
}
export function MapView({ address }: { address: string }) {
  const [visible, set] = useState(false);
  return (
    <div className="map">
      <button
        className="textlink"
        aria-expanded={visible}
        onClick={() => set(!visible)}
      >
        {visible ? "Fechar mapa" : "Mostrar mapa do Google aqui"}
      </button>
      {visible && (
        <iframe
          title="Mapa da CEPAC Church na Rua Itata"
          referrerPolicy="no-referrer"
          loading="lazy"
          src={
            "https://www.google.com/maps?output=embed&q=" +
            encodeURIComponent(address.replaceAll(" · ", ", "))
          }
        />
      )}
    </div>
  );
}
