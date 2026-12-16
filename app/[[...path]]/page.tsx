import { notFound } from "next/navigation";
import c from "../../lib/content.json";
import { read } from "../../lib/store";
import { Internal, EventPage } from "../internal";
import Home from "../home";
import { Failure } from "../ui";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
const pages: Record<
  string,
  { title: string; description: string; body: string[] }
> = c.pages;
const recurring = "/agenda/tarde-da-vitoria";
async function lookup({ params }: Props) {
  const path = "/" + ((await params).path || []).join("/");
  const data = await read();
  const event = data.events.find((e) => path === "/agenda/" + e.slug);
  const page = path === "/agenda/{evento}" ? undefined : pages[path];
  return { path, page, event, data };
}
export async function generateMetadata(props: Props) {
  const { path, page, event } = await lookup(props);
  if (page) return { title: page.title, description: page.description };
  const title = path === recurring ? "Tarde da Vitória" : event?.title;
  return {
    title: (title || "Página não encontrada") + " | CEPAC Church",
    description: event?.description || c.event[2],
  };
}
export default async function Page(props: Props) {
  const { path, page, event, data } = await lookup(props);
  if (path === "/") return <Home data={data} />;
  if (page) return <Internal path={path} body={page.body} data={data} />;
  if (path === recurring) {
    const w = data.week.find((x) => x.id === "tarde-da-vitoria");
    if (w) {
      const body = c.event.slice(1, 9);
      body[5] =
        (w.change ? w.day + ", " + w.change : "Segundas-feiras") +
        ", às " +
        w.time;
      return <Internal path={path} body={body} data={data} photo="oracao" />;
    }
  }
  if (event) return <EventPage event={event} />;
  if (data.failed && path.startsWith("/agenda/"))
    return (
      <div className="wrap block">
        <h1>Agenda</h1>
        <Failure />
      </div>
    );
  notFound();
}
