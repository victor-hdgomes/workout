"use client";

import * as React from "react";
import {
  Activity,
  Droplets,
  Dumbbell,
  Flame,
  Scale,
  UtensilsCrossed,
} from "lucide-react";

import { DeltaBadge } from "@/components/molecules/delta-badge";
import { RangePicker } from "@/components/molecules/range-picker";
import { StatCard } from "@/components/molecules/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import type { WorkoutLogWithSets } from "@/app/(app)/dashboard/page";
import type { Meal, MealLog, Measurement, Profile } from "@/lib/db/types";
import type { DateRange } from "@/lib/range";

import { BodyCompositionChart } from "./body-composition-chart";
import { BodyFatChart } from "./body-fat-chart";
import { DietAdherenceChart } from "./diet-adherence-chart";
import { TrainingVolumeChart } from "./training-volume-chart";

export function DashboardView({
  range,
  profile,
  measurements,
  workoutLogs,
  mealLogs,
  meals,
}: {
  range: DateRange;
  profile: Profile;
  measurements: Measurement[];
  workoutLogs: WorkoutLogWithSets[];
  mealLogs: MealLog[];
  meals: Meal[];
}) {
  const first = measurements[0];
  const last = measurements[measurements.length - 1];

  const totalVolume = workoutLogs.reduce(
    (sum, log) =>
      sum +
      log.set_logs.reduce((s, set) => s + (set.load ?? 0) * (set.reps ?? 0), 0),
    0,
  );

  // adesão: refeições feitas / (refeições do plano × dias com pelo menos 1 registro)
  const daysWithDietLog = new Set(mealLogs.map((l) => l.date)).size;
  const adherence =
    meals.length > 0 && daysWithDietLog > 0
      ? Math.round((mealLogs.length / (meals.length * daysWithDietLog)) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Painel</h1>
          <p className="text-sm text-muted-foreground">
            Sua evolução no período selecionado.
          </p>
        </div>
        <RangePicker value={range} />
      </div>

      {measurements.length === 0 && workoutLogs.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Sem dados no período. Registre uma medição em{" "}
            <a href="/measurements" className="font-medium text-foreground underline">
              Medidas
            </a>{" "}
            ou um treino em{" "}
            <a href="/workouts" className="font-medium text-foreground underline">
              Treinos
            </a>
            .
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Peso atual"
          icon={Scale}
          value={last ? `${last.weight} kg` : "–"}
          hint={
            first && last && first.id !== last.id ? (
              <DeltaBadge current={last.weight} previous={first.weight} invertColor />
            ) : profile?.goal_weight ? (
              `meta ${profile.goal_weight} kg`
            ) : undefined
          }
        />
        <StatCard
          label="% Gordura"
          icon={Flame}
          tone="expense"
          value={last?.body_fat != null ? `${last.body_fat}%` : "–"}
          hint={
            first?.body_fat != null && last?.body_fat != null && first.id !== last.id ? (
              <DeltaBadge current={last.body_fat} previous={first.body_fat} invertColor />
            ) : profile?.goal_fat ? (
              `meta ${profile.goal_fat}%`
            ) : undefined
          }
        />
        <StatCard
          label="Massa muscular"
          icon={Activity}
          tone="income"
          value={last?.muscle_mass != null ? `${last.muscle_mass} kg` : "–"}
          hint={
            first?.muscle_mass != null && last?.muscle_mass != null && first.id !== last.id ? (
              <DeltaBadge current={last.muscle_mass} previous={first.muscle_mass} />
            ) : undefined
          }
        />
        <StatCard
          label="Treinos"
          icon={Dumbbell}
          tone="invest"
          value={workoutLogs.length}
          hint="no período"
        />
        <StatCard
          label="Volume total"
          icon={Dumbbell}
          value={`${Math.round(totalVolume / 1000)} t`}
          hint="carga × reps"
        />
        <StatCard
          label="Adesão à dieta"
          icon={UtensilsCrossed}
          tone={adherence >= 80 ? "income" : adherence >= 50 ? "warning" : "expense"}
          value={`${adherence}%`}
          hint={`${daysWithDietLog} dia(s) registrado(s)`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BodyCompositionChart
          measurements={measurements}
          goalWeight={profile?.goal_weight ?? null}
        />
        <BodyFatChart measurements={measurements} goalFat={profile?.goal_fat ?? null} />
        <TrainingVolumeChart workoutLogs={workoutLogs} />
        <DietAdherenceChart mealLogs={mealLogs} totalMeals={meals.length} range={range} />
      </div>
    </div>
  );
}
