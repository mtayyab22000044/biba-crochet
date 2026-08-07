import { useEffect, useState } from "react";

function diff(target: number) {
  const total = Math.max(0, target - Date.now());
  return {
    total,
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1000),
  };
}

export function useCountdown(endDate: string | null | undefined) {
  const target = endDate ? new Date(endDate).getTime() : 0;
  const [state, setState] = useState(() => diff(target));

  useEffect(() => {
    setState(diff(target));
    const id = window.setInterval(() => setState(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return state;
}

export function Countdown({
  endDate,
  tone = "light",
}: {
  endDate: string;
  tone?: "light" | "dark";
}) {
  const { days, hours, minutes, seconds, total } = useCountdown(endDate);
  if (total <= 0) return null;

  const cells = [
    { label: "days", value: days },
    { label: "hrs", value: hours },
    { label: "min", value: minutes },
    { label: "sec", value: seconds },
  ];

  return (
    <div className="flex items-center gap-2" role="timer" aria-label="Sale ends in">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className={
            tone === "dark"
              ? "min-w-12 rounded-xl bg-foreground/8 px-2 py-1.5 text-center"
              : "min-w-12 rounded-xl bg-primary-foreground/15 px-2 py-1.5 text-center"
          }
        >
          <span className="block font-display text-base leading-none tabular-nums">
            {String(cell.value).padStart(2, "0")}
          </span>
          <span className="block text-[10px] uppercase tracking-wide opacity-70">{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
