"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Dumbbell, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  deleteWorkoutLogAction,
  logWorkoutAction,
} from "@/app/(app)/workouts/actions";
import type { WorkoutLogWithSets } from "@/app/(app)/workouts/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PlanExercise, WorkoutDay } from "@/lib/db/types";

type SetInput = { load: string; reps: string };

export function WorkoutsView({
  days,
  exercises,
  logs,
}: {
  days: WorkoutDay[];
  exercises: PlanExercise[];
  logs: WorkoutLogWithSets[];
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [date, setDate] = React.useState(format(new Date(), "yyyy-MM-dd"));

  // pré-seleciona o treino do dia da semana atual
  const todayWeekday = new Date().getDay();
  const defaultDay =
    days.find((d) => d.weekday === todayWeekday)?.id ?? days[0]?.id ?? "";
  const [dayId, setDayId] = React.useState(defaultDay);

  const day = days.find((d) => d.id === dayId);
  const dayExercises = exercises.filter((ex) => ex.day_id === dayId);

  // última carga registrada por exercício (dos logs carregados)
  const lastLoads = React.useMemo(() => {
    const map = new Map<string, { load: number; reps: number | null; date: string }>();
    for (const log of logs) {
      for (const s of log.set_logs) {
        if (s.load == null) continue;
        const prev = map.get(s.exercise);
        if (!prev || log.date > prev.date || (log.date === prev.date && s.load > prev.load)) {
          map.set(s.exercise, { load: s.load, reps: s.reps, date: log.date });
        }
      }
    }
    return map;
  }, [logs]);

  // estado das séries: exerciseId -> SetInput[]
  const [inputs, setInputs] = React.useState<Record<string, SetInput[]>>({});
  React.useEffect(() => {
    const next: Record<string, SetInput[]> = {};
    for (const ex of dayExercises) {
      next[ex.id] = Array.from({ length: ex.target_sets }, () => ({ load: "", reps: "" }));
    }
    setInputs(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayId, exercises.length]);

  const setField = (exId: string, idx: number, field: keyof SetInput, value: string) =>
    setInputs((prev) => ({
      ...prev,
      [exId]: prev[exId]?.map((s, i) => (i === idx ? { ...s, [field]: value } : s)) ?? [],
    }));

  const submit = async () => {
    if (!day) return toast.error("Crie seu plano de treino primeiro (aba Meu Plano)");
    const sets: Array<{ exercise: string; set_number: number; reps: number | null; load: number | null }> = [];
    for (const ex of dayExercises) {
      (inputs[ex.id] ?? []).forEach((s, i) => {
        if (s.load !== "" || s.reps !== "") {
          sets.push({
            exercise: ex.name,
            set_number: i + 1,
            reps: s.reps !== "" ? Number(s.reps) : null,
            load: s.load !== "" ? Number(s.load) : null,
          });
        }
      });
    }
    if (!sets.length) return toast.error("Preencha pelo menos uma série");

    setPending(true);
    const res = await logWorkoutAction({
      date,
      day_id: day.id,
      day_name: day.name,
      notes: null,
      sets,
    });
    setPending(false);
    if (res?.error) return toast.error(res.error);
    toast.success("Treino salvo! 💪");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Dumbbell className="h-6 w-6" /> Treinos
        </h1>
        <p className="text-sm text-muted-foreground">
          Registre carga e repetições — a última carga aparece como referência.
        </p>
      </div>

      {days.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Você ainda não tem dias de treino. Monte seu plano na aba{" "}
            <a href="/plan" className="font-medium text-foreground underline">
              Meu Plano
            </a>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <Card>
              <CardContent className="grid gap-3 pt-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Treino</Label>
                  <Select value={dayId} onValueChange={setDayId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Escolha o treino" />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {day?.cardio ? (
                  <p className="text-xs text-muted-foreground sm:col-span-2">🏃 {day.cardio}</p>
                ) : null}
              </CardContent>
            </Card>

            {dayExercises.map((ex) => {
              const last = lastLoads.get(ex.name);
              return (
                <Card key={ex.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-sm">{ex.name}</CardTitle>
                      <span className="text-xs text-muted-foreground">
                        meta {ex.target_sets}x{ex.target_reps}
                      </span>
                    </div>
                    {last ? (
                      <p className="text-xs text-[color:var(--color-warning)]">
                        última: {last.load} kg × {last.reps ?? "?"}
                      </p>
                    ) : null}
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {(inputs[ex.id] ?? []).map((s, i) => (
                      <div key={i} className="grid grid-cols-[32px_1fr_1fr] items-center gap-2">
                        <span className="text-center text-xs text-muted-foreground">{i + 1}ª</span>
                        <Input
                          type="number"
                          step="0.5"
                          inputMode="decimal"
                          placeholder="carga (kg)"
                          value={s.load}
                          onChange={(e) => setField(ex.id, i, "load", e.target.value)}
                        />
                        <Input
                          type="number"
                          inputMode="numeric"
                          placeholder="reps"
                          value={s.reps}
                          onChange={(e) => setField(ex.id, i, "reps", e.target.value)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}

            <Button onClick={submit} disabled={pending} className="w-full">
              {pending ? "Salvando…" : "✅ Salvar treino"}
            </Button>
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Últimos treinos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {logs.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum treino registrado ainda.</p>
              ) : (
                logs.slice(0, 10).map((log) => {
                  const byExercise = new Map<string, { load: number | null; reps: number | null }>();
                  for (const s of log.set_logs) {
                    const prev = byExercise.get(s.exercise);
                    if (!prev || (s.load ?? 0) > (prev.load ?? 0)) {
                      byExercise.set(s.exercise, { load: s.load, reps: s.reps });
                    }
                  }
                  return (
                    <div key={log.id} className="rounded-md border border-border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">{log.day_name}</p>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">
                            {format(parseISO(log.date), "dd MMM", { locale: ptBR })}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive"
                            onClick={async () => {
                              if (!confirm("Apagar este treino?")) return;
                              const res = await deleteWorkoutLogAction(log.id);
                              if (res?.error) toast.error(res.error);
                              else router.refresh();
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {[...byExercise.entries()].map(([name, best]) => (
                          <Badge key={name} variant="secondary" className="font-normal tabular-nums">
                            {name}: {best.load ?? "–"} kg × {best.reps ?? "–"}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
