import { cookies } from "next/headers";
import { authClient } from "./auth";

export async function sessionClient(writable = false) {
  const jar = await cookies();
  return authClient({
    getAll: () => jar.getAll(),
    setAll(updates) {
      // Nos componentes de servidor, o proxy é responsável pelos cookies.
      if (!writable) return;
      for (const { name, value, options } of updates)
        jar.set(name, value, options);
    },
  });
}
