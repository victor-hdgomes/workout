"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Não autenticado");
  return { supabase, user };
}

export async function logWorkoutAction(input: {
  date: string;
  day_id: string | null;
  day_name: string;
  notes: string | null;
  sets: Array<{
    exercise: string;
    set_number: number;
    reps: number | null;
    load: number | null;
  }>;
}) {
  const { supabase, user } = await requireUser();
  if (!input.sets.length) return { error: "Registre pelo menos uma série" };

  const { data: log, error } = await supabase
    .from("workout_logs")
    .insert({
      user_id: user.id,
      date: input.date,
      day_id: input.day_id,
      day_name: input.day_name,
      notes: input.notes,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  const { error: setsError } = await supabase.from("set_logs").insert(
    input.sets.map((s) => ({ user_id: user.id, workout_log_id: log.id, ...s })),
  );
  if (setsError) return { error: setsError.message };

  revalidatePath("/workouts");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteWorkoutLogAction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("workout_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/workouts");
  revalidatePath("/dashboard");
  return { ok: true };
}
