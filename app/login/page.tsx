import { redirect } from "next/navigation";
import { sessionClient } from "../../lib/session";
import { socialLogin } from "./actions";
import LoginForm from "./form";

export const metadata = { title: "Entrar | CEPAC Church" };

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const client = await sessionClient();
  if ((await client?.auth.getUser())?.data.user) redirect("/conta/louvor");

  return (
    <section className="account">
      <h1>Entrar</h1>
      {client ? (
        <>
          <p>Use o e-mail e a senha da sua conta CEPAC.</p>
          <LoginForm />
          {(await searchParams).erro === "provedor" && (
            <p role="alert">Provedor indisponível. Entre por e-mail e senha.</p>
          )}
          {process.env.SITE_URL && (
            <form>
              <button
                className="btn outline"
                formAction={socialLogin.bind(null, "google")}
              >
                Entrar com Google
              </button>
              <button
                className="btn outline"
                formAction={socialLogin.bind(null, "apple")}
              >
                Entrar com Apple
              </button>
            </form>
          )}
        </>
      ) : (
        <p>O acesso à conta está indisponível no momento.</p>
      )}
    </section>
  );
}
