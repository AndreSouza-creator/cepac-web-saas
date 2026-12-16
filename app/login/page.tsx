import { redirect } from "next/navigation";
import { sessionClient } from "../../lib/session";
import LoginForm from "./form";

export const metadata = { title: "Entrar | CEPAC Church" };

export default async function Login() {
  const client = await sessionClient();
  if ((await client?.auth.getUser())?.data.user) redirect("/conta");

  return (
    <section className="account">
      <h1>Entrar</h1>
      {client ? (
        <>
          <p>Use o e-mail e a senha da sua conta CEPAC.</p>
          <LoginForm />
        </>
      ) : (
        <p>O acesso à conta está indisponível no momento.</p>
      )}
    </section>
  );
}
