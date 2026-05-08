import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado",
};

const STATUS_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  pending:     { bg: "oklch(0.68 0.14 55 / 0.10)",  text: "oklch(0.75 0.12 55)",  dot: "oklch(0.70 0.14 55)" },
  in_progress: { bg: "oklch(0.60 0.14 220 / 0.10)", text: "oklch(0.68 0.12 220)", dot: "oklch(0.62 0.14 220)" },
  done:        { bg: "oklch(0.65 0.14 155 / 0.10)", text: "oklch(0.68 0.12 155)", dot: "oklch(0.65 0.14 155)" },
  blocked:     { bg: "oklch(0.55 0.19 25 / 0.10)",  text: "oklch(0.65 0.15 25)",  dot: "oklch(0.58 0.18 25)" },
  cancelled:   { bg: "oklch(0.30 0.005 255 / 0.10)", text: "oklch(0.45 0.005 255)", dot: "oklch(0.40 0.005 255)" },
};

const PRIORITY_DOT: Record<string, string> = {
  low:      "oklch(0.45 0.005 255)",
  medium:   "oklch(0.60 0.14 220)",
  high:     "oklch(0.68 0.14 55)",
  critical: "oklch(0.58 0.18 25)",
};

const MONTHS = [
  { name: "Maio",     theme: "Infraestrutura & Setup",         accent: "oklch(0.58 0.16 290)" },
  { name: "Junho",    theme: "Conscientização & Autoridade",   accent: "oklch(0.60 0.14 220)" },
  { name: "Julho",    theme: "Geração de Demanda",             accent: "oklch(0.68 0.14 55)"  },
  { name: "Agosto",   theme: "Execução na Feira",              accent: "oklch(0.58 0.18 25)"  },
  { name: "Setembro", theme: "Follow-up & Fechamento",         accent: "oklch(0.65 0.14 155)" },
];

export default function CalendarPage() {
  const { data: actions = [] } = trpc.actions.list.useQuery();
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const filteredMonths = selectedMonth ? MONTHS.filter(m => m.name === selectedMonth) : MONTHS;

  const totalByMonth = (month: string) => actions.filter(a => a.month === month).length;
  const doneByMonth  = (month: string) => actions.filter(a => a.month === month && a.status === "done").length;

  return (
    <AppLayout title="Calendário" subtitle="Visão temporal de todas as ações da campanha">

      {/* Month Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedMonth(null)}
          className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
          style={!selectedMonth ? {
            background: "oklch(0.55 0.19 25 / 0.15)",
            border: "1px solid oklch(0.55 0.19 25 / 0.35)",
            color: "oklch(0.75 0.14 25)",
          } : {
            background: "oklch(0.14 0.012 255)",
            border: "1px solid oklch(0.20 0.010 255)",
            color: "oklch(0.48 0.008 255)",
          }}
        >
          Todos
        </button>
        {MONTHS.map(m => (
          <button
            key={m.name}
            onClick={() => setSelectedMonth(selectedMonth === m.name ? null : m.name)}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
            style={selectedMonth === m.name ? {
              background: `${m.accent}20`,
              border: `1px solid ${m.accent}50`,
              color: m.accent,
            } : {
              background: "oklch(0.14 0.012 255)",
              border: "1px solid oklch(0.20 0.010 255)",
              color: "oklch(0.48 0.008 255)",
            }}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Month Columns */}
      <div className="space-y-6">
        {filteredMonths.map(month => {
          const monthActions = actions.filter(a => a.month === month.name);
          const total = totalByMonth(month.name);
          const done  = doneByMonth(month.name);
          const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <div key={month.name}>
              {/* Month Header */}
              <div
                className="flex items-center justify-between px-5 py-4 rounded-2xl mb-3"
                style={{
                  background: "oklch(0.12 0.012 255)",
                  border: `1px solid ${month.accent}25`,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-2 h-8 rounded-full flex-shrink-0"
                    style={{ background: month.accent, opacity: 0.7 }}
                  />
                  <div>
                    <h2 className="text-base font-semibold" style={{ color: "oklch(0.90 0.008 255)" }}>
                      {month.name}
                    </h2>
                    <p className="text-xs mt-0.5" style={{ color: "oklch(0.45 0.008 255)" }}>
                      {month.theme}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {/* Progress bar */}
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-28 h-1.5 rounded-full overflow-hidden"
                      style={{ background: "oklch(0.18 0.010 255)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: month.accent }}
                      />
                    </div>
                    <span className="text-xs font-medium w-8 text-right" style={{ color: month.accent }}>
                      {pct}%
                    </span>
                  </div>
                  <span className="text-xs" style={{ color: "oklch(0.40 0.008 255)" }}>
                    {done}/{total}
                  </span>
                </div>
              </div>

              {/* Actions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pl-2">
                {monthActions.map(action => {
                  const st = STATUS_STYLE[action.status] ?? STATUS_STYLE.pending;
                  return (
                    <div
                      key={action.id}
                      className="p-4 rounded-xl card-glow"
                      style={{
                        background: "oklch(0.12 0.012 255)",
                        border: "1px solid oklch(0.18 0.010 255)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-sm font-medium leading-snug" style={{ color: "oklch(0.88 0.008 255)" }}>
                          {action.title}
                        </p>
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                          style={{ background: PRIORITY_DOT[action.priority] }}
                        />
                      </div>

                      <p className="text-xs mb-3" style={{ color: "oklch(0.42 0.008 255)" }}>
                        {action.startDate}
                        {action.endDate && action.endDate !== action.startDate ? ` → ${action.endDate}` : ""}
                      </p>

                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ background: st.bg, color: st.text, border: `1px solid ${st.text}30` }}
                        >
                          {STATUS_LABELS[action.status]}
                        </span>
                        {action.assignee && (
                          <span className="text-xs" style={{ color: "oklch(0.40 0.008 255)" }}>
                            {action.assignee}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
