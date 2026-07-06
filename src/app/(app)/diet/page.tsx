import { redirect } from "next/navigation";
import { format } from "date-fns";

import { DietView } from "@/components/organisms/diet/diet-view";
import { createClient } from "@/lib/supabase/server";
import type { Meal, MealLog, Profile, WaterLog } from "@/lib/db/types";

export default async function DietPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const date = sp.date ?? format(new Date(), "yyyy-MM-dd");

  const [{ data: profile }, { data: meals }, { data: mealLogs }, { data: water }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("meals").select("*").eq("user_id", user.id).order("position"),
      supabase.from("meal_logs").select("*").eq("user_id", user.id).eq("date", date),
      supabase
        .from("water_logs")
        .select("*")
        .eq("user_id", user.id)
        .eq("date", date)
        .maybeSingle(),
    ]);

  return (
    <DietView
      date={date}
      profile={profile as Profile}
      meals={(meals ?? []) as Meal[]}
      mealLogs={(mealLogs ?? []) as MealLog[]}
      water={(water as WaterLog | null)?.liters ?? 0}
    />
  );
}
