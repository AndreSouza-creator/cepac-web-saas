import type { CSSProperties } from "react";

export const maxRadius = 64;
export type Theme = "light" | "dark" | "system";
export type Appearance = {
  theme: Theme | null;
  accent: string | null;
  button: string | null;
  radius: number | null;
};
export const original: Appearance = {
  theme: null,
  accent: null,
  button: null,
  radius: null,
};
export function validAppearance(value: unknown): value is Appearance {
  if (!value || typeof value !== "object") return false;
  const { theme, accent, button, radius } = value as Appearance;
  return (
    (theme === null ||
      theme === "system" ||
      theme === "light" ||
      theme === "dark") &&
    [accent, button].every(
      (c) => c === null || (typeof c === "string" && /^#[a-f0-9]{6}$/i.test(c)),
    ) &&
    (radius === null ||
      (Number.isInteger(radius) && radius >= 0 && radius <= maxRadius))
  );
}
export function resolveAppearance(
  defaults: Appearance,
  personal: Appearance,
): Appearance {
  return {
    theme: personal.theme ?? defaults.theme,
    accent: personal.accent ?? defaults.accent,
    button: personal.button ?? defaults.button,
    radius: personal.radius ?? defaults.radius,
  };
}

function luminance(color: string) {
  const channels = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
// Conserve o matiz e ajuste a luminosidade de links em cada tema.
function contrastColor(hex: string, dark: boolean) {
  for (let i = 0; i <= 20; i++) {
    const color =
      "#" +
      [1, 3, 5]
        .map((offset) =>
          Math.round(
            parseInt(hex.slice(offset, offset + 2), 16) * (1 - i / 20) +
              ((dark ? 255 : 0) * i) / 20,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (dark ? luminance(color) >= 0.255 : luminance(color) <= 0.16)
      return color;
  }
  return dark ? "#ffffff" : "#000000";
}
export function appearanceStyle({ radius, button, accent }: Appearance) {
  const lightButton = button && luminance(button) > 0.179;
  return {
    "--site-radius": radius === null ? "initial" : radius + "px",
    "--brand-red": button ?? "#bd302d",
    "--on-brand": lightButton ? "#000" : "#fff",
    "--brand-red-hover": button
      ? "color-mix(in srgb, var(--brand-red) 86%, " +
        (lightButton ? "white" : "black") +
        ")"
      : "#98221f",
    "--accent-light": accent ? contrastColor(accent, false) : "#bd302d",
    "--accent-dark": accent ? contrastColor(accent, true) : "#ff8983",
  } as CSSProperties;
}
