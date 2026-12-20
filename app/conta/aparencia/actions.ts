"use server";
import { revalidatePath } from "next/cache";
import {
  validAppearance,
  type Appearance,
  type Theme,
} from "../../../lib/appearance";
import { isSuperadmin, userSession } from "../../../lib/site-settings";

async function savePersonal(values: Appearance | { theme: Theme }) {
  const session = await userSession();
  if (!session) return false;
  const { client, user } = session;
  const { error } = await client
    .from("cepac_preferences")
    .upsert({ user_id: user.id, ...values }, { onConflict: "user_id" })
    .select("user_id")
    .single();
  return !error;
}
export async function changeTheme(theme: Theme) {
  if (theme !== "light" && theme !== "dark") return false;
  const ok = await savePersonal({ theme });
  if (ok) revalidatePath("/", "layout");
  return ok;
}
export async function saveAppearance(
  scope: "personal" | "platform",
  value: Appearance,
) {
  if (!validAppearance(value)) return false;
  const { theme, button, accent, radius } = value;
  const values = { theme, button, accent, radius };
  if (scope === "platform") {
    const session = await userSession();
    if (!session || !(await isSuperadmin())) return false;
    const { error } = await session.client
      .from("cepac_appearance")
      .update(values)
      .eq("singleton", true)
      .select("singleton")
      .single();
    if (error) return false;
  } else if (scope !== "personal" || !(await savePersonal(values)))
    return false;
  revalidatePath("/", "layout");
  return true;
}
