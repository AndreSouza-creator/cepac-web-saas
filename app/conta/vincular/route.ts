import { sessionClient } from "../../../lib/session";
import { NextResponse } from "next/server";
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const client = await sessionClient(true);
  const before = (await client?.auth.getUser())?.data.user;
  if (code && client) {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.user && (!before || data.user.id === before.id))
      return NextResponse.redirect(new URL("/conta/louvor", request.url));
    if (data.user) await client.auth.signOut({ scope: "local" });
  }
  return new Response(
    "Não foi possível concluir o acesso. Volte ao login e tente novamente.",
    { status: 400 },
  );
}
