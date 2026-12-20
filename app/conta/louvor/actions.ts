"use server";
import { sessionClient } from "../../../lib/session";
import { redirect } from "next/navigation";

async function authenticated() {
  const client = await sessionClient(true);
  if (!client || !(await client.auth.getUser()).data.user) redirect("/login");
  return client;
}
export async function change(
  group: string | null,
  version: number | null,
  op: string,
  payload: Record<string, unknown>,
) {
  const client = await authenticated();
  if (
    ![
      "create",
      "join",
      "invite",
      "token",
      "revoke",
      "profile",
      "member",
      "role",
      "remove",
      "settings",
      "save",
      "schedule",
      "import",
      "delete",
      "restore",
      "respond",
      "post",
    ].includes(op)
  )
    return { error: "Operação inválida." };
  const { data, error } = await client.rpc("louvor", {
    g: group,
    rev: version,
    op,
    p: payload,
  });
  if (error)
    return {
      error:
        error.message === "stale"
          ? "O ministério foi atualizado. Recarregue antes de salvar."
          : op === "join"
            ? "Confira o convite. Ele pode ter expirado ou você já participa."
            : "Não foi possível salvar. Confira os dados e as permissões.",
    };
  return { value: String(data) };
}
export async function searchMusic(group: string, term: string) {
  const client = await authenticated();
  const { data } = await client.rpc("louvor", {
    g: group,
    rev: null,
    op: "read",
    p: {},
  });
  if (
    !data?.rights.includes("music") ||
    !data.rights.includes("songs") ||
    term.trim().length < 2 ||
    term.length > 120
  )
    return null;
  try {
    const res = await fetch(
      "https://api.deezer.com/search?limit=8&q=" + encodeURIComponent(term),
      { signal: AbortSignal.timeout(6000) },
    );
    const json = await res.json();
    return json.data.map(
      (x: {
        title: string;
        artist: { name: string };
        link: string;
        album: { cover_medium: string };
      }) => ({
        title: x.title,
        artist: x.artist.name,
        audio: x.link,
        photo: x.album.cover_medium,
      }),
    ) as { title: string; artist: string; audio: string; photo: string }[];
  } catch {
    return null;
  }
}
export async function connect(provider: "google" | "apple") {
  const client = await authenticated();
  const origin = process.env.SITE_URL;
  if (!origin || !["google", "apple"].includes(provider))
    return "Vinculação indisponível. Confira a configuração do site.";
  const { data, error } = await client.auth.linkIdentity({
    provider,
    options: {
      redirectTo: new URL("/conta/vincular", origin).href,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) return "Não foi possível iniciar a vinculação.";
  redirect(data.url);
}
