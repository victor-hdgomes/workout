import { redirect } from "next/navigation";

import { MeasurementsView } from "@/components/organisms/measurements/measurements-view";
import { createClient } from "@/lib/supabase/server";
import type { Measurement } from "@/lib/db/types";

export default async function MeasurementsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: measurements } = await supabase
    .from("measurements")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  return <MeasurementsView measurements={(measurements ?? []) as Measurement[]} />;
}
