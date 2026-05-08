import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 border-yellow-500/40 text-yellow-300",
  in_progress: "bg-blue-500/20 border-blue-500/40 text-blue-300",
  done: "bg-green-500/20 border-green-500/40 text-green-300",
  blocked: "bg-red-500/20 border-red-500/40 text-red-300",
  cancelled: "bg-gray-500/20 border-gray-500/40 text-gray-400",
};

const PRIORITY_DOT: Record<string, string> = {
  low: "bg-gray-400",
  medium: "bg-blue-400",
  high: "bg-orange-400",
  critical: "bg-red-500",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado",
};

const MONTHS = [
  { name: "Maio", theme: "Infraestrutura & Setup", color: "from-purple-600/20 to-purple-600/5", border: "border-purple-500/30" },
  { name: "Junho", theme: "Conscientização & Autoridade", color: "from-blue-600/20 to-blue-600/5", border: "border-blue-500/30" },
  { name: "Julho", theme: "Geração de Demanda", color: "from-orange-600/20 to-orange-600/5", border: "border-orange-500/30" },
  { name: "Agosto", theme: "Execução na Feira", color: "from-red-600/20 to-red-600/5", border: "border-red-500/30" },
  { name: "Setembro", theme: "Follow-up & Fechamento", color: "from-green-600/20 to-green-600/5", border: "border-green-500/30" },
];

export default function CalendarPage() {
  const { data: actions = [] } = trpc.actions.list.useQuery();
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const filteredMonths = selectedMonth ? MONTHS.filter(m => m.name === selectedMonth) : MONTHS;

  const totalByMonth = (month: string) => actions.filter(a => a.month === month).length;
  const doneByMonth = (month: string) => actions.filter(a => a.month === month && a.status === "done").length;

  return (
    <AppLayout title="Calendário" subtitle="Visão temporal de todas as ações da campanha">
      {/* Month Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedMonth(null)}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium transition-all border",
            !selectedMonth ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:text-foreground"
          )}
        >
          Todos os meses
        </button>
        {MONTHS.map(m => (
          <button
            key={m.name}
            onClick={() => setSelectedMonth(selectedMonth === m.name ? null : m.name)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium transition-all border",
              selectedMonth === m.name ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {m.name}
            <span className="ml-2 text-xs opacity-70">{doneByMonth(m.name)}/{totalByMonth(m.name)}</span>
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border hidden lg:block" />

        <div className="space-y-10">
          {filteredMonths.map(month => {
            const monthActions = actions.filter(a => a.month === month.name);
            const done = monthActions.filter(a => a.status === "done").length;
            const progress = monthActions.length > 0 ? Math.round((done / monthActions.length) * 100) : 0;

            return (
              <div key={month.name} className="relative">
                {/* Month Header */}
                <div className="flex items-center gap-4 mb-4 lg:pl-20">
                  {/* Timeline dot */}
                  <div className="absolute left-5 w-6 h-6 rounded-full bg-primary border-4 border-background hidden lg:flex items-center justify-center" />

                  <div className={cn("flex-1 rounded-xl p-5 bg-gradient-to-r border", month.color, month.border)}>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <h2 className="text-2xl font-black text-foreground">{month.name}</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">{month.theme}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-3xl font-black text-primary">{progress}%</p>
                          <p className="text-xs text-muted-foreground">{done}/{monthActions.length} concluídas</p>
                        </div>
                        <div className="w-16 h-16 relative">
                          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke="oklch(0.22 0.015 265)" strokeWidth="3" />
                            <circle
                              cx="18" cy="18" r="15.9" fill="none"
                              stroke="oklch(0.53 0.22 27)"
                              strokeWidth="3"
                              strokeDasharray={`${progress} ${100 - progress}`}
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Grid */}
                <div className="lg:pl-20 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {monthActions.map((action, idx) => (
                    <div
                      key={action.id}
                      className={cn(
                        "p-4 rounded-lg border transition-all hover:shadow-lg cursor-default",
                        STATUS_COLORS[action.status]
                      )}
                    >
                      <div className="flex items-start gap-2">
                        <div className={cn("w-2 h-2 rounded-full flex-shrink-0 mt-1.5", PRIORITY_DOT[action.priority])} />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-foreground leading-tight">{action.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{action.startDate}{action.endDate && action.endDate !== action.startDate ? ` → ${action.endDate}` : ""}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            <span className="text-xs opacity-80">{STATUS_LABELS[action.status]}</span>
                            {action.assignee && <span className="text-xs opacity-60">· {action.assignee}</span>}
                          </div>
                          {action.channel && (
                            <Badge variant="outline" className="mt-2 text-xs border-current/30 text-current/70">
                              {action.channel}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
