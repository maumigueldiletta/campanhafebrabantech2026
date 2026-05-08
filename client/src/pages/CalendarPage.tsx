import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente", in_progress: "Em Progresso", done: "Concluído",
  blocked: "Bloqueado", cancelled: "Cancelado",
};

const STATUS_STYLE: Record<string, { bg: string; text: string }> = {
  pending:     { bg: "rgba(201,123,42,0.12)",  text: "#C97B2A" },
  in_progress: { bg: "rgba(59,130,246,0.12)",  text: "#3B82F6" },
  done:        { bg: "rgba(34,197,94,0.12)",   text: "#22C55E" },
  blocked:     { bg: "rgba(239,68,68,0.12)",   text: "#EF4444" },
  cancelled:   { bg: "rgba(107,114,128,0.12)", text: "#6B7280" },
};

const PRIORITY_DOT: Record<string, string> = {
  low: "#4B5563", medium: "#3B82F6", high: "#C97B2A", critical: "#EF4444",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa", medium: "Média", high: "Alta", critical: "Crítica",
};

const MONTHS = [
  { name: "Maio",     theme: "Infraestrutura & Setup",       accent: "#8B5CF6" },
  { name: "Junho",    theme: "Conscientização & Autoridade", accent: "#3B82F6" },
  { name: "Julho",    theme: "Geração de Demanda",           accent: "#C97B2A" },
  { name: "Agosto",   theme: "Execução na Feira",            accent: "#E63946" },
  { name: "Setembro", theme: "Follow-up & Fechamento",       accent: "#22C55E" },
];

const ASSIGNEES = [
  "Eu (Diretor)", "Michel Cusnir", "Samantha Roiffe", "Daniel Machado",
  "Monica Francisco", "Jácomo", "Outros",
];

const ALL_STATUSES = ["pending", "in_progress", "done", "blocked", "cancelled"];

function FilterPill({
  label, active, onClick, color,
}: { label: string; active: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap"
      style={active ? {
        background: color ? `${color}20` : "rgba(230,57,70,0.15)",
        border: `1px solid ${color ?? "#E63946"}50`,
        color: color ?? "#E63946",
      } : {
        background: "rgba(15,18,40,0.8)",
        border: "1px solid rgba(255,255,255,0.07)",
        color: "#475569",
      }}
    >
      {label}
    </button>
  );
}

export default function CalendarPage() {
  const { data: actions = [] } = trpc.actions.list.useQuery();

  // Filters
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [searchText, setSearchText] = useState("");
  const [dueDateFilter, setDueDateFilter] = useState<"all" | "overdue" | "this_week" | "this_month">("all");
  const [showFilters, setShowFilters] = useState(false);

  const today = new Date();
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + 7);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const parseDate = (dateStr: string | null | undefined): Date | null => {
    if (!dateStr) return null;
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    return null;
  };

  const filteredActions = useMemo(() => {
    return actions.filter(action => {
      if (selectedMonth && action.month !== selectedMonth) return false;
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(action.status)) return false;
      if (selectedAssignees.length > 0) {
        const assignee = action.assignee ?? "Eu (Diretor)";
        if (!selectedAssignees.includes(assignee)) return false;
      }
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        if (!action.title.toLowerCase().includes(q) && !(action.description ?? "").toLowerCase().includes(q)) return false;
      }
      if (dueDateFilter !== "all") {
        const endDate = parseDate(action.endDate ?? action.startDate);
        if (!endDate) return dueDateFilter !== "overdue";
        if (dueDateFilter === "overdue") return endDate < today && action.status !== "done";
        if (dueDateFilter === "this_week") return endDate >= today && endDate <= endOfWeek;
        if (dueDateFilter === "this_month") return endDate >= today && endDate <= endOfMonth;
      }
      return true;
    });
  }, [actions, selectedMonth, selectedStatuses, selectedAssignees, searchText, dueDateFilter]);

  const toggleStatus = (s: string) => setSelectedStatuses(prev =>
    prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
  );
  const toggleAssignee = (a: string) => setSelectedAssignees(prev =>
    prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]
  );

  const activeFilterCount = selectedStatuses.length + selectedAssignees.length + (dueDateFilter !== "all" ? 1 : 0);
  const clearAll = () => {
    setSelectedMonth(null);
    setSelectedStatuses([]);
    setSelectedAssignees([]);
    setSearchText("");
    setDueDateFilter("all");
  };

  const cardStyle: React.CSSProperties = {
    background: "rgba(15,18,40,0.85)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "16px",
    backdropFilter: "blur(8px)",
  };

  return (
    <AppLayout title="Calendário" subtitle="Visão temporal de todas as ações da campanha">

      {/* Search + Filter Toggle Bar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#475569" }} />
          <input
            type="text"
            placeholder="Buscar ação..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "rgba(15,18,40,0.9)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#e2e8f0",
            }}
          />
          {searchText && (
            <button onClick={() => setSearchText("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5" style={{ color: "#475569" }} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
          style={showFilters || activeFilterCount > 0 ? {
            background: "rgba(230,57,70,0.12)",
            border: "1px solid rgba(230,57,70,0.3)",
            color: "#E63946",
          } : {
            background: "rgba(15,18,40,0.9)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#64748b",
          }}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {activeFilterCount > 0 && (
            <span
              className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center"
              style={{ background: "#E63946", color: "#fff" }}
            >
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className="h-3.5 w-3.5 transition-transform" style={{ transform: showFilters ? "rotate(180deg)" : "none" }} />
        </button>

        {(activeFilterCount > 0 || searchText) && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#EF4444" }}
          >
            <X className="h-3 w-3" />
            Limpar
          </button>
        )}
      </div>

      {/* Advanced Filter Panel */}
      {showFilters && (
        <div className="mb-5 p-5 rounded-2xl" style={cardStyle}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Status Filter */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#475569" }}>Status</p>
              <div className="flex flex-wrap gap-2">
                {ALL_STATUSES.map(s => (
                  <FilterPill
                    key={s}
                    label={STATUS_LABELS[s]}
                    active={selectedStatuses.includes(s)}
                    onClick={() => toggleStatus(s)}
                    color={STATUS_STYLE[s]?.text}
                  />
                ))}
              </div>
            </div>

            {/* Assignee Filter */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#475569" }}>Responsável</p>
              <div className="flex flex-wrap gap-2">
                {ASSIGNEES.map(a => (
                  <FilterPill
                    key={a}
                    label={a === "Eu (Diretor)" ? "Eu" : a.split(" ")[0]}
                    active={selectedAssignees.includes(a)}
                    onClick={() => toggleAssignee(a)}
                  />
                ))}
              </div>
            </div>

            {/* Due Date Filter */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#475569" }}>Prazo</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "all", label: "Todos" },
                  { value: "overdue", label: "Atrasadas" },
                  { value: "this_week", label: "Esta semana" },
                  { value: "this_month", label: "Este mês" },
                ].map(opt => (
                  <FilterPill
                    key={opt.value}
                    label={opt.label}
                    active={dueDateFilter === opt.value}
                    onClick={() => setDueDateFilter(opt.value as any)}
                    color={opt.value === "overdue" ? "#EF4444" : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Month Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <FilterPill label="Todos os meses" active={!selectedMonth} onClick={() => setSelectedMonth(null)} />
        {MONTHS.map(m => (
          <FilterPill
            key={m.name}
            label={m.name}
            active={selectedMonth === m.name}
            onClick={() => setSelectedMonth(selectedMonth === m.name ? null : m.name)}
            color={m.accent}
          />
        ))}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm" style={{ color: "#475569" }}>
          <span style={{ color: "#e2e8f0", fontWeight: 600 }}>{filteredActions.length}</span> ação{filteredActions.length !== 1 ? "ões" : ""} encontrada{filteredActions.length !== 1 ? "s" : ""}
          {activeFilterCount > 0 || searchText ? " com filtros aplicados" : ""}
        </p>
        {filteredActions.length > 0 && (
          <div className="flex items-center gap-3 text-xs" style={{ color: "#475569" }}>
            <span style={{ color: "#22C55E" }}>● {filteredActions.filter(a => a.status === "done").length} concluídas</span>
            <span style={{ color: "#3B82F6" }}>● {filteredActions.filter(a => a.status === "in_progress").length} em progresso</span>
            <span style={{ color: "#C97B2A" }}>● {filteredActions.filter(a => a.status === "pending").length} pendentes</span>
          </div>
        )}
      </div>

      {/* Month Sections */}
      <div className="space-y-6">
        {MONTHS.filter(m => !selectedMonth || m.name === selectedMonth).map(month => {
          const monthActions = filteredActions.filter(a => a.month === month.name);
          if (monthActions.length === 0 && (selectedStatuses.length > 0 || selectedAssignees.length > 0 || searchText || dueDateFilter !== "all")) return null;

          const allMonthActions = actions.filter(a => a.month === month.name);
          const done = allMonthActions.filter(a => a.status === "done").length;
          const total = allMonthActions.length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <div key={month.name}>
              {/* Month Header */}
              <div
                className="flex items-center justify-between px-5 py-4 rounded-2xl mb-3"
                style={{
                  background: "rgba(15,18,40,0.85)",
                  border: `1px solid ${month.accent}20`,
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-8 rounded-full flex-shrink-0" style={{ background: month.accent, opacity: 0.7 }} />
                  <div>
                    <h2 className="text-base font-semibold" style={{ color: "#e2e8f0" }}>{month.name}</h2>
                    <p className="text-xs mt-0.5" style={{ color: "#475569" }}>{month.theme}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-28 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: month.accent }} />
                    </div>
                    <span className="text-xs font-medium w-8 text-right" style={{ color: month.accent }}>{pct}%</span>
                  </div>
                  <span className="text-xs" style={{ color: "#374151" }}>
                    {monthActions.length}/{total}
                    {monthActions.length !== total && <span style={{ color: "#475569" }}> filtradas</span>}
                  </span>
                </div>
              </div>

              {/* Actions Grid */}
              {monthActions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pl-2">
                  {monthActions.map(action => {
                    const st = STATUS_STYLE[action.status] ?? STATUS_STYLE.pending;
                    const endDate = parseDate(action.endDate ?? action.startDate);
                    const isOverdue = endDate && endDate < today && action.status !== "done";

                    return (
                      <div
                        key={action.id}
                        className="p-4 rounded-xl transition-all"
                        style={{
                          background: "rgba(15,18,40,0.85)",
                          border: isOverdue
                            ? "1px solid rgba(239,68,68,0.25)"
                            : "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-sm font-medium leading-snug" style={{ color: "#e2e8f0" }}>
                            {action.title}
                          </p>
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0 mt-1 flex-shrink-0"
                            style={{ background: PRIORITY_DOT[action.priority] }}
                            title={PRIORITY_LABELS[action.priority]}
                          />
                        </div>

                        <p className="text-xs mb-3" style={{ color: isOverdue ? "#EF4444" : "#374151" }}>
                          {isOverdue && "⚠ "}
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
                            <span className="text-xs truncate max-w-[100px]" style={{ color: "#374151" }}>
                              {action.assignee === "Eu (Diretor)" ? "Eu" : action.assignee.split(" ")[0]}
                            </span>
                          )}
                        </div>

                        {action.channel && (
                          <p className="text-xs mt-2 truncate" style={{ color: "#2d3748" }}>
                            {action.channel}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="pl-2">
                  <p className="text-sm py-6 text-center rounded-xl" style={{ color: "#374151", background: "rgba(15,18,40,0.5)", border: "1px solid rgba(255,255,255,0.04)" }}>
                    Nenhuma ação encontrada com os filtros aplicados
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredActions.length === 0 && (
        <div className="text-center py-16">
          <p className="text-lg font-semibold mb-2" style={{ color: "#e2e8f0" }}>Nenhuma ação encontrada</p>
          <p className="text-sm mb-4" style={{ color: "#475569" }}>Tente ajustar os filtros ou a busca</p>
          <button
            onClick={clearAll}
            className="px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "rgba(230,57,70,0.12)", border: "1px solid rgba(230,57,70,0.3)", color: "#E63946" }}
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </AppLayout>
  );
}
