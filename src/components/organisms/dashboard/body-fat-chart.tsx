"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Measurement } from "@/lib/db/types";

import { EmptyChart } from "./body-composition-chart";

export function BodyFatChart({
  measurements,
  goalFat,
}: {
  measurements: Measurement[];
  goalFat: number | null;
}) {
  const data = measurements
    .filter((m) => m.body_fat != null)
    .map((m) => ({
      date: format(parseISO(m.date), "dd MMM", { locale: ptBR }),
      "% Gordura": m.body_fat,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">% Gordura corporal</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[260px] w-full">
          {data.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer>
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="fatGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-expense)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-expense)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  domain={["dataMin - 1", "dataMax + 1"]}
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
                {goalFat != null ? (
                  <ReferenceLine
                    y={goalFat}
                    stroke="var(--color-income)"
                    strokeDasharray="5 4"
                    label={{
                      value: `meta ${goalFat}%`,
                      fill: "var(--color-income)",
                      fontSize: 11,
                      position: "insideBottomRight",
                    }}
                  />
                ) : null}
                <Area
                  type="monotone"
                  dataKey="% Gordura"
                  stroke="var(--color-expense)"
                  strokeWidth={2}
                  fill="url(#fatGradient)"
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
