import styles from "./appearance.module.css";
import { redirect } from "next/navigation";
import {
  isSuperadmin,
  readPersonal,
  readPlatform,
  userSession,
} from "../../../lib/site-settings";
import { original } from "../../../lib/appearance";
import { AppearanceEditor } from "./appearance-editor";

export const metadata = { title: "Aparência | CEPAC Church" };
export default async function AppearancePage({
  searchParams,
}: {
  searchParams: Promise<{ escopo?: string }>;
}) {
  if (!(await userSession())) redirect("/login");
  const platform = (await searchParams).escopo === "plataforma";
  const admin = await isSuperadmin();
  if (platform && !admin) redirect("/conta/aparencia");
  const defaults = await readPlatform(),
    initial = platform ? defaults : await readPersonal();
  return (
    <section className={styles.panel}>
      <a className="textlink" href="/conta/louvor">
        ← Área do membro
      </a>
      <div className={styles.heading}>
        <div>
          <div className="label">{platform ? "Superadmin" : "Meu perfil"}</div>
          <h1>{platform ? "Padrões da plataforma" : "Minha aparência"}</h1>
        </div>
        {admin && (
          <nav aria-label="Escopo da aparência">
            <a
              aria-current={!platform ? "page" : undefined}
              href="/conta/aparencia"
            >
              Meu perfil
            </a>
            <a
              aria-current={platform ? "page" : undefined}
              href="/conta/aparencia?escopo=plataforma"
            >
              Plataforma
            </a>
          </nav>
        )}
      </div>
      {!initial || !defaults ? (
        <p role="alert">
          Não foi possível carregar as configurações. Recarregue a página para
          tentar novamente.
        </p>
      ) : (
        <AppearanceEditor
          key={platform ? "platform" : "personal"}
          platform={platform}
          initial={initial}
          defaults={platform ? original : defaults}
        />
      )}
    </section>
  );
}
