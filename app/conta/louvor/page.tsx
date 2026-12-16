import { redirect } from "next/navigation";
import { sessionClient } from "../../../lib/session";
import Ministry from "./ministry";
import "./louvor.css";
export const metadata = { title: "Escalas e ministérios | CEPAC Church" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const client = await sessionClient();
  const user = (await client?.auth.getUser())?.data.user;
  if (!client || !user) redirect("/login");
  const { data: groups, error } = await client.rpc("louvor", {
    g: null,
    rev: null,
    op: "list",
    p: {},
  });
  const { id } = await searchParams;
  const g = id ?? groups?.[0]?.id;
  const state = g
    ? (await client.rpc("louvor", { g, rev: null, op: "read", p: {} })).data
    : null;
  if (error || (g && !state))
    return (
      <div className="account">
        <h1>Ministério indisponível</h1>
        <p>Confira seu acesso e tente novamente.</p>
        <a href="/conta/louvor">Voltar aos ministérios</a>
      </div>
    );
  return (
    <Ministry
      key={g || "new"}
      groups={groups}
      data={state}
      email={user.email || ""}
      providers={user.identities?.map((x) => x.provider) ?? []}
      today={new Date().toLocaleDateString("sv-SE", {
        timeZone: "America/Sao_Paulo",
      })}
    />
  );
}
