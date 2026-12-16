import { authClient } from "../../../lib/auth";
export async function GET(request: Request) {
  const secret = request.headers
    .get("authorization")
    ?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
  const client = authClient({ getAll: () => [], setAll: () => {} });
  const data =
    secret && client
      ? (await client.rpc("louvor_feed", { secret })).data
      : null;
  return Response.json(
    data ?? { error: "Token inválido ou integração indisponível." },
    {
      status: data ? 200 : 401,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
