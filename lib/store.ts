import { cache } from "react";
import local from "./data.json";
import { schedule, upcoming, type Exception, type Special } from "./schedule";
export type Highlight = (typeof local.highlights)[number] & {
  hrefs?: string[];
  interval?: number;
};
type Catalog = Omit<typeof local, "events" | "exceptions" | "highlights"> & {
  events: Special[];
  exceptions: Exception[];
  highlights: Highlight[];
};
export const read = cache(async () => {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let data: Catalog = local,
    failed = false;
  if (url || key) {
    try {
      if (!url || !key) throw Error("Configuração incompleta");
      const res = await fetch(
        url +
          "/rest/v1/cepac?select=kind,payload&published=eq.true&order=position.asc",
        {
          headers: { apikey: key },
          cache: "no-store",
          signal: AbortSignal.timeout(4500),
        },
      );
      if (!res.ok) throw Error("Consulta indisponível");
      const rows: { kind: keyof Catalog; payload: unknown }[] =
        await res.json();
      data = Object.fromEntries(
        Object.keys(local).map((k) => [
          k,
          rows.filter((r) => r.kind === k).map((r) => r.payload),
        ]),
      ) as Catalog;
    } catch {
      failed = true;
    }
  }
  return {
    ...data,
    failed,
    week: schedule(data.weekly, data.exceptions),
    future: upcoming(data.events),
  };
});
export type Store = Awaited<ReturnType<typeof read>>;
