"use client";
import styles from "./appearance.module.css";
import {
  FiMoon,
  FiSun,
  FiMonitor,
  FiRotateCcw,
  FiArrowUpRight,
} from "react-icons/fi";
import { useState } from "react";
import {
  appearanceStyle,
  resolveAppearance,
  maxRadius,
  original,
  type Appearance,
} from "../../../lib/appearance";
import { saveAppearance } from "./actions";

export function AppearanceEditor({
  platform,
  initial,
  defaults,
}: {
  platform: boolean;
  initial: Appearance;
  defaults: Appearance;
}) {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // O atalho do cabeçalho também salva o tema enquanto este editor está aberto.
  const [previousTheme, setPreviousTheme] = useState(initial.theme);
  if (previousTheme !== initial.theme) {
    setPreviousTheme(initial.theme);
    setSaved({ ...saved, theme: initial.theme });
    if (draft.theme === previousTheme)
      setDraft({ ...draft, theme: initial.theme });
  }
  const current = resolveAppearance(defaults, draft);
  const reset = platform ? "Original" : "Herdar";
  const changed = (Object.keys(original) as (keyof Appearance)[]).some(
    (k) => saved[k] !== draft[k],
  );
  function change(patch: Partial<Appearance>) {
    setMessage("");
    setDraft({ ...draft, ...patch });
  }
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || !changed) return;
        setBusy(true);
        setMessage("");
        try {
          if (
            !(await saveAppearance(platform ? "platform" : "personal", draft))
          )
            throw Error();
          setSaved(draft);
          setMessage(
            platform
              ? "Padrões da plataforma salvos."
              : "Preferências salvas no seu perfil.",
          );
        } catch {
          setMessage(
            "Não foi possível salvar. Confira seu acesso e tente novamente.",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={busy}>
        <legend className={styles.legend}>Tema</legend>
        <p>
          {platform
            ? "Esses padrões valem para visitantes e para quem não personalizou o perfil."
            : "Suas escolhas valem só para você. Use Herdar para acompanhar as mudanças da plataforma."}
        </p>
        <div className={styles.options} role="group" aria-label="Tema">
          {(
            [
              [null, reset, FiRotateCcw],
              ["system", "Sistema", FiMonitor],
              ["light", "Claro", FiSun],
              ["dark", "Escuro", FiMoon],
            ] as const
          ).map(([theme, name, Icon]) => (
            <button
              key={name}
              type="button"
              aria-pressed={draft.theme === theme}
              onClick={() => change({ theme })}
            >
              <Icon aria-hidden="true" /> {name}
            </button>
          ))}
        </div>
        <h2>Cores</h2>
        {(
          [
            ["accent", "Links e destaques"],
            ["button", "Botões principais"],
          ] as const
        ).map(([key, label]) => (
          <div className={styles.color} key={key}>
            <label>
              <input
                type="color"
                aria-label={label}
                value={current[key] ?? "#bd302d"}
                onChange={(e) => change({ [key]: e.target.value })}
              />
              {label}
            </label>
            <code>{(current[key] ?? "#bd302d").toUpperCase()}</code>
            <button
              className="textlink"
              type="button"
              aria-label={reset + " cor de " + label}
              disabled={draft[key] === null}
              onClick={() => change({ [key]: null })}
            >
              {reset}
            </button>
          </div>
        ))}
        <p>O contraste dos textos se adapta ao tema.</p>
        <h2>Bordas</h2>
        <label htmlFor="radius">
          Raio dos cantos{" "}
          <output htmlFor="radius">
            {current.radius === null ? "Original" : current.radius + " px"}
          </output>
        </label>
        <input
          id="radius"
          type="range"
          min={0}
          max={maxRadius}
          value={current.radius ?? 12}
          aria-valuetext={
            current.radius === null ? "Original" : current.radius + " pixels"
          }
          onChange={(e) => change({ radius: e.target.valueAsNumber })}
        />
        <div
          className={styles.options}
          role="group"
          aria-label="Arredondamento"
        >
          {[null, 0, 8, 12, 16, 24, 32, 64].map((n) => (
            <button
              key={n ?? reset}
              type="button"
              aria-pressed={draft.radius === n}
              onClick={() => change({ radius: n })}
            >
              {n === null ? reset : n + " px"}
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="btn red" disabled={!changed}>
            {busy
              ? "Salvando…"
              : platform
                ? "Salvar padrões"
                : "Salvar alterações"}
          </button>
          <button
            type="button"
            className="textlink"
            onClick={() => change(original)}
          >
            {platform ? "Restaurar originais" : "Usar padrões da plataforma"}
          </button>
        </div>
        <p role="status">{message}</p>
      </fieldset>
      <div
        className={`radius-preview ${styles.preview}`}
        style={appearanceStyle(current)}
        data-theme={current.theme ?? "system"}
      >
        <div className="label">Prévia</div>
        <div className={styles.sample}>
          <img
            src="/fotos/louvor400.webp"
            srcSet="/fotos/louvor400.webp 1x, /fotos/louvor800.webp 2x"
            width="320"
            height="144"
            alt=""
          />
          <h3>Agenda da igreja</h3>
          <span className="btn red">
            Ver programação <FiArrowUpRight aria-hidden="true" />
          </span>
        </div>
      </div>
    </form>
  );
}
