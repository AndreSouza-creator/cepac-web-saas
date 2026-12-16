import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "./lib/auth";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = authClient({
    getAll: () => request.cookies.getAll(),
    setAll(updates, headers) {
      for (const { name, value } of updates) request.cookies.set(name, value);
      const previous = response;
      response = NextResponse.next({ request });
      for (const cookie of previous.cookies.getAll())
        response.cookies.set(cookie);
      for (const { name, value, options } of updates)
        response.cookies.set(name, value, options);
      for (const [name, value] of Object.entries(headers))
        response.headers.set(name, value);
    },
  });
  // Renova a sessão antes da renderização. A página valida o usuário no servidor.
  await client?.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/login", "/conta/:path*"] };
