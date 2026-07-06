import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "neutral",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: "neutral" | "income" | "expense" | "invest" | "warning";
  className?: string;
}) {
  const toneClass = {
    neutral: "text-foreground",
    income: "text-[color:var(--color-income)]",
    expense: "text-[color:var(--color-expense)]",
    invest: "text-[color:var(--color-invest)]",
    warning: "text-[color:var(--color-warning)]",
  }[tone];

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">
          {label}
        </CardTitle>
        {Icon ? <Icon className={cn("h-4 w-4 shrink-0", toneClass)} /> : null}
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "truncate text-lg font-semibold tabular-nums lg:text-xl",
            toneClass,
          )}
          title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}
        >
          {value}
        </div>
        {hint ? (
          <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}
