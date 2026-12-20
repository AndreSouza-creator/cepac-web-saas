import { cache } from "react";
import { sessionClient } from "./session";
import { original, validAppearance } from "./appearance";

const fields = "theme,accent,button,radius";
export const readPlatform = cache(async () => {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;
  try {
    const response = await fetch(
      url + "/rest/v1/cepac_appearance?select=" + fields + "&singleton=eq.true",
      {
        headers: { apikey: key },
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      },
    );
    if (!response.ok) return;
    const value = (await response.json())[0];
    if (validAppearance(value)) return value;
  } catch {
    return;
  }
});
export const userSession = cache(async () => {
  const client = await sessionClient();
  if (!client) return;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (user && !user.is_anonymous) return { client, user };
});
export const isSuperadmin = cache(async () => {
  const session = await userSession();
  if (!session) return false;
  const { client, user } = session;
  const { data } = await client
    .from("cepac_superadmins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return data?.user_id === user.id;
});
export const readPersonal = cache(async () => {
  const session = await userSession();
  if (!session) return;
  const { client, user } = session;
  const { data, error } = await client
    .from("cepac_preferences")
    .select(fields)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!error && data === null) return original;
  if (validAppearance(data)) return data;
});
