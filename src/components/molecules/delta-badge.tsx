import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

export function DeltaBadge({
  current,
  previous,
  invertColor = false,
  className,
}: {
  current: number;
  previous: number;
  /** Para despesas: aumento é ruim → invertColor=true */
  invertColor?: boolean;
  className?: string;
}) {
  if (previous === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs text-muted-foreground",
          className,
        )}
      >
        <Minus className="h-3 w-3" />
        sem comparação
      </span>
    );
  }
  const delta = current - previous;
  const pct = (delta / Math.abs(previous)) * 100;
  const isUp = delta > 0;
  const positive = invertColor ? !isUp : isUp;
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
        positive
          ? "text-[color:var(--color-income)]"
          : "text-[color:var(--color-expense)]",
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      {pct >= 0 ? "+" : ""}
      {pct.toFixed(1)}%
    </span>
  );
}
