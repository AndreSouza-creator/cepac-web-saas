import { redirect } from "next/navigation";
import { userSession, isSuperadmin } from "../../../lib/site-settings";
import { logout } from "../../login/actions";
import Ministry from "./ministry";
export const metadata = { title: "Escalas e ministérios | CEPAC Church" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; erro?: string }>;
}) {
  const session = await userSession();
  if (!session) redirect("/login");
  const { client, user } = session;
  const { data: groups, error } = await client.rpc("louvor", {
    g: null,
    rev: null,
    op: "list",
    p: {},
  });
  const { id, erro } = await searchParams;
  const accountActions = (
    <form className="account-actions" action={logout}>
      <a href="/conta/aparencia">Minha aparência →</a>
      {(await isSuperadmin()) && (
        <a href="/conta/aparencia?escopo=plataforma">Padrões da plataforma →</a>
      )}
      <button type="submit" className="btn outline">Sair desta conta</button>
    </form>
  );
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
        {accountActions}
      </div>
    );
  return (
    <Ministry
      key={g || "new"}
      groups={groups}
      accountActions={accountActions}
      logoutError={erro === "sair"}
      data={state}
      email={user.email || ""}
      providers={user.identities?.map((x) => x.provider) ?? []}
      today={new Date().toLocaleDateString("sv-SE", {
        timeZone: "America/Sao_Paulo",
      })}
    />
  );
}
