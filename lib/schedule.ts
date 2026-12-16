export const zone = "America/Sao_Paulo";
export const localDate = (date: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(date);
export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("pt-BR", {
    timeZone: zone,
    day: "numeric",
    month: "long",
  });
export const hour = (date: string) =>
  new Date(date)
    .toLocaleTimeString("pt-BR", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(":", "h")
    .replace(/h00$/, "h");
export type Special = {
  slug: string;
  title: string;
  start: string;
  end?: string;
  description: string;
  photo: string;
  location?: string;
  map?: string;
  registration?: string;
  status?: "closed" | "cancelled" | "rescheduled";
};
export type Exception = { id: string; date: string; time: string };
export function schedule<
  T extends { weekday: number; id: string; time: string },
>(weekly: T[], exceptions: Exception[], now = new Date()) {
  const today = new Date(localDate(now) + "T12:00:00Z");
  return weekly.map((item) => {
    const date = new Date(today);
    date.setUTCDate(
      today.getUTCDate() + ((item.weekday - today.getUTCDay() + 7) % 7),
    );
    const change = exceptions.find(
      (x) => x.id === item.id && x.date === localDate(date),
    );
    return {
      ...item,
      time: change?.time ?? item.time,
      change: change ? dateLabel(date.toISOString()) : "",
    };
  });
}
export function upcoming(events: Special[], now = Date.now()) {
  return events
    .filter((e) => e.status !== "cancelled" && Date.parse(e.start) > now)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
