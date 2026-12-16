export type SlideState = { index: number; paused: boolean };
type Command = "pause" | "resume" | "next" | "previous" | "timer" | number;
export function advance(
  state: SlideState,
  command: Command,
  count: number,
): SlideState {
  if (command === "pause" || command === "resume")
    return { ...state, paused: command === "pause" };
  if (command === "timer" && state.paused) return state;
  const index =
    typeof command === "number"
      ? command
      : state.index + (command === "previous" ? -1 : 1);
  return { index: (index + count) % count, paused: command !== "timer" };
}
export function keyCommand(key: string) {
  if (key === "ArrowLeft") return "previous";
  if (key === "ArrowRight") return "next";
}
