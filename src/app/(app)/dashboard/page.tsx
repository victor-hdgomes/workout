import { redirect } from "next/navigation";

import { DashboardView } from "@/components/organisms/dashboard/dashboard-view";
import { createClient } from "@/lib/supabase/server";
import { parseRangeFromSearch } from "@/lib/range";
import type {
  Meal,
  MealLog,
  Measurement,
  Profile,
  SetLog,
  WorkoutLog,
} from "@/lib/db/types";

export type WorkoutLogWithSets = WorkoutLog & { set_logs: SetLog[] };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; preset?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const range = parseRangeFromSearch(sp);

  const [
    { data: profile },
    { data: measurements },
    { data: workoutLogs },
    { data: mealLogs },
    { data: meals },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("measurements")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", range.from)
      .lte("date", range.to)
      .order("date"),
    supabase
      .from("workout_logs")
      .select("*, set_logs(*)")
      .eq("user_id", user.id)
      .gte("date", range.from)
      .lte("date", range.to)
      .order("date"),
    supabase
      .from("meal_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", range.from)
      .lte("date", range.to),
    supabase.from("meals").select("*").eq("user_id", user.id),
  ]);

  return (
    <DashboardView
      range={range}
      profile={profile as Profile}
      measurements={(measurements ?? []) as Measurement[]}
      workoutLogs={(workoutLogs ?? []) as WorkoutLogWithSets[]}
      mealLogs={(mealLogs ?? []) as MealLog[]}
      meals={(meals ?? []) as Meal[]}
    />
  );
}
