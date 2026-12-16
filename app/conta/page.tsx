import { redirect } from "next/navigation";
import { sessionClient } from "../../lib/session";
import { logout } from "../login/actions";

export const metadata = { title: "Minha conta | CEPAC Church" };

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const client = await sessionClient();
  const user = (await client?.auth.getUser())?.data.user;
  if (!user) redirect("/login");

  return (
    <section className="account">
      <h1>Minha conta</h1>
      <p>{user.email}</p>
      <a className="btn" href="/conta/louvor">
        Escalas e ministérios →
      </a>
      <form action={logout}>
        {(await searchParams).erro === "sair" && (
          <p role="alert">Não foi possível sair. Tente novamente.</p>
        )}
        <button className="btn outline">Sair desta conta</button>
      </form>
    </section>
  );
}
