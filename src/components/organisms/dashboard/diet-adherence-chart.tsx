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
import { eachDayOfInterval, format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MealLog } from "@/lib/db/types";
import type { DateRange } from "@/lib/range";

import { EmptyChart } from "./body-composition-chart";

export function DietAdherenceChart({
  mealLogs,
  totalMeals,
  range,
}: {
  mealLogs: MealLog[];
  totalMeals: number;
  range: DateRange;
}) {
  const countByDate = new Map<string, number>();
  for (const log of mealLogs) {
    countByDate.set(log.date, (countByDate.get(log.date) ?? 0) + 1);
  }

  // limita a janela do gráfico aos últimos 31 dias do período pra não virar pó
  const allDays = eachDayOfInterval({
    start: parseISO(range.from),
    end: parseISO(range.to),
  }).slice(-31);

  const data = allDays.map((d) => {
    const key = format(d, "yyyy-MM-dd");
    const done = countByDate.get(key) ?? 0;
    return {
      date: format(d, "dd/MM"),
      "Adesão (%)": totalMeals > 0 ? Math.round((done / totalMeals) * 100) : 0,
      done,
    };
  });

  const hasData = mealLogs.length > 0 && totalMeals > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Adesão à dieta por dia</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          {!hasData ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  stroke="var(--muted-foreground)"
                  fontSize={10}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(v) => `${v}%`}
                />
                <Bar
                  dataKey="Adesão (%)"
                  fill="var(--color-income)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
