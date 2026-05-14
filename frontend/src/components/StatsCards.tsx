import type { StatsRead } from "../api/types";

interface StatsCardsProps {
  stats: StatsRead | null;
}

const cards = [
  { key: "total", label: "Total", tone: "border-slate-200 bg-white" },
  { key: "done", label: "Done", tone: "border-emerald-200 bg-emerald-50" },
  { key: "overdue", label: "Overdue", tone: "border-rose-200 bg-rose-50" },
  { key: "due_this_week", label: "Due This Week", tone: "border-amber-200 bg-amber-50" },
  { key: "completion_rate", label: "Completion", tone: "border-sky-200 bg-sky-50" },
] as const;

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const value = stats ? stats[card.key] : 0;
        const displayValue = card.key === "completion_rate" ? `${value}%` : value;

        return (
          <article key={card.key} className={`rounded-lg border p-4 shadow-sm ${card.tone}`}>
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{displayValue}</p>
          </article>
        );
      })}
    </section>
  );
}
