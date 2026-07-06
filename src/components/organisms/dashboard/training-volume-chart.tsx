"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkoutLogWithSets } from "@/app/(app)/dashboard/page";

import { EmptyChart } from "./body-composition-chart";

export function TrainingVolumeChart({
  workoutLogs,
}: {
  workoutLogs: WorkoutLogWithSets[];
}) {
  // volume (carga × reps) agregado por semana
  const byWeek = new Map<string, { volume: number; sessions: number }>();
  for (const log of workoutLogs) {
    const week = format(startOfWeek(parseISO(log.date), { weekStartsOn: 1 }), "yyyy-MM-dd");
    const volume = log.set_logs.reduce(
      (s, set) => s + (set.load ?? 0) * (set.reps ?? 0),
      0,
    );
    const prev = byWeek.get(week) ?? { volume: 0, sessions: 0 };
    byWeek.set(week, { volume: prev.volume + volume, sessions: prev.sessions + 1 });
  }

  const data = [...byWeek.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, v]) => ({
      week: format(parseISO(week), "dd MMM", { locale: ptBR }),
      Volume: Math.round(v.volume),
      Treinos: v.sessions,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Volume de treino por semana</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          {data.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}t`}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(v, name) =>
                    name === "Volume" ? `${Number(v).toLocaleString("pt-BR")} kg` : v
                  }
                />
                <Bar dataKey="Volume" fill="var(--color-invest)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
