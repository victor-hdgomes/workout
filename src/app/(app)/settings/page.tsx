import { redirect } from "next/navigation";

import { SettingsForm } from "@/components/organisms/settings/settings-form";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/db/types";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <SettingsForm profile={profile as Profile} email={user.email ?? ""} />
  );
}
