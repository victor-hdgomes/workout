"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Droplets, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";

import { setWaterAction, toggleMealAction } from "@/app/(app)/diet/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import type { Meal, MealLog, Profile } from "@/lib/db/types";
import { cn } from "@/lib/utils";

export function DietView({
  date,
  profile,
  meals,
  mealLogs,
  water,
}: {
  date: string;
  profile: Profile;
  meals: Meal[];
  mealLogs: MealLog[];
  water: number;
}) {
  const router = useRouter();
  const doneIds = new Set(mealLogs.map((l) => l.meal_id));

  // otimista local para não esperar o refresh
  const [optimistic, setOptimistic] = React.useState<Record<string, boolean>>({});
  const isDone = (id: string) => optimistic[id] ?? doneIds.has(id);
  const doneCount = meals.filter((m) => isDone(m.id)).length;

  const [waterLocal, setWaterLocal] = React.useState(water);
  React.useEffect(() => setWaterLocal(water), [water, date]);

  const doneProtein = meals.filter((m) => isDone(m.id)).reduce((s, m) => s + m.protein_g, 0);
  const doneKcal = meals.filter((m) => isDone(m.id)).reduce((s, m) => s + m.kcal, 0);

  const toggle = async (meal: Meal) => {
    const next = !isDone(meal.id);
    setOptimistic((o) => ({ ...o, [meal.id]: next }));
    const res = await toggleMealAction({ date, meal_id: meal.id, done: next });
    if (res?.error) {
      setOptimistic((o) => ({ ...o, [meal.id]: !next }));
      toast.error(res.error);
    }
  };

  const addWater = async (delta: number) => {
    const next = Math.max(0, Math.round((waterLocal + delta) * 100) / 100);
    setWaterLocal(next);
    const res = await setWaterAction({ date, liters: next });
    if (res?.error) toast.error(res.error);
  };

  const waterGoal = profile?.water_target ?? 3.5;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <UtensilsCrossed className="h-6 w-6" /> Dieta
          </h1>
          <p className="text-sm text-muted-foreground">
            Marque as refeições do seu plano conforme for comendo.
          </p>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Dia</Label>
          <Input
            type="date"
            value={date}
            className="w-40"
            onChange={(e) => router.push(`/diet?date=${e.target.value}`)}
          />
        </div>
      </div>

      {meals.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Você ainda não tem refeições no plano. Monte sua dieta na aba{" "}
            <a href="/plan" className="font-medium text-foreground underline">
              Meu Plano
            </a>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Refeições</CardTitle>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {doneCount}/{meals.length}
                </span>
              </div>
              <Progress value={(doneCount / meals.length) * 100} className="mt-2" />
            </CardHeader>
            <CardContent className="space-y-2">
              {meals.map((meal) => {
                const done = isDone(meal.id);
                return (
                  <button
                    key={meal.id}
                    type="button"
                    onClick={() => toggle(meal)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                      done
                        ? "border-[color:var(--color-income)]/50 bg-[color:var(--color-income)]/10"
                        : "border-border hover:bg-accent/50",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                        done
                          ? "border-[color:var(--color-income)] bg-[color:var(--color-income)] text-background"
                          : "border-muted-foreground",
                      )}
                    >
                      {done ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block text-sm font-medium", done && "opacity-80")}>
                        {meal.name}
                      </span>
                      {meal.description ? (
                        <span className="block text-xs text-muted-foreground">
                          {meal.description}
                        </span>
                      ) : null}
                      <span className="block text-xs text-muted-foreground tabular-nums">
                        ~{meal.protein_g} g prot. · {meal.kcal} kcal
                      </span>
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Resumo do dia</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Proteína</span>
                    <span className="tabular-nums">
                      {doneProtein} / {profile?.protein_target ?? 170} g
                    </span>
                  </div>
                  <Progress
                    value={Math.min(100, (doneProtein / (profile?.protein_target || 170)) * 100)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Calorias</span>
                    <span className="tabular-nums">
                      {doneKcal} / {profile?.kcal_target ?? 2200} kcal
                    </span>
                  </div>
                  <Progress
                    value={Math.min(100, (doneKcal / (profile?.kcal_target || 2200)) * 100)}
                    className="mt-1.5"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Droplets className="h-4 w-4 text-[color:var(--chart-5)]" /> Água
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-semibold tabular-nums">
                    {waterLocal.toFixed(2).replace(".", ",")} L
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    meta {String(waterGoal).replace(".", ",")} L
                  </span>
                </div>
                <Progress value={Math.min(100, (waterLocal / waterGoal) * 100)} />
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={() => addWater(0.25)}>
                    +250 ml
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => addWater(0.5)}>
                    +500 ml
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => addWater(-0.25)}>
                    −250 ml
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
