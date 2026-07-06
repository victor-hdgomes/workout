import { redirect } from "next/navigation";

import { WorkoutsView } from "@/components/organisms/workouts/workouts-view";
import { createClient } from "@/lib/supabase/server";
import type { PlanExercise, SetLog, WorkoutDay, WorkoutLog } from "@/lib/db/types";

export type WorkoutLogWithSets = WorkoutLog & { set_logs: SetLog[] };

export default async function WorkoutsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: days }, { data: exercises }, { data: logs }] = await Promise.all([
    supabase.from("workout_days").select("*").eq("user_id", user.id).order("position"),
    supabase.from("plan_exercises").select("*").eq("user_id", user.id).order("position"),
    supabase
      .from("workout_logs")
      .select("*, set_logs(*)")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .limit(30),
  ]);

  return (
    <WorkoutsView
      days={(days ?? []) as WorkoutDay[]}
      exercises={(exercises ?? []) as PlanExercise[]}
      logs={(logs ?? []) as WorkoutLogWithSets[]}
    />
  );
}
