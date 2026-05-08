import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import {
  Clock, CheckCircle2, AlertTriangle, XCircle, Loader2,
  GripVertical, CalendarDays, User, Tag, ChevronRight
} from "lucide-react";

type Status = "pending" | "in_progress" | "done" | "blocked" | "cancelled";

const COLUMNS: { id: Status; label: string; color: string; bg: string; icon: any }[] = [
  { id: "pending",     label: "Pendente",     color: "#C97B2A", bg: "rgba(201,123,42,0.08)",  icon: Clock },
  { id: "in_progress", label: "Em Progresso", color: "#3B82F6", bg: "rgba(59,130,246,0.08)",  icon: Loader2 },
  { id: "done",        label: "Concluído",    color: "#22C55E", bg: "rgba(34,197,94,0.08)",   icon: CheckCircle2 },
  { id: "blocked",     label: "Bloqueado",    color: "#EF4444", bg: "rgba(239,68,68,0.08)",   icon: AlertTriangle },
  { id: "cancelled",   label: "Cancelado",    color: "#475569", bg: "rgba(71,85,105,0.06)",   icon: XCircle },
];

const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high:     "#F97316",
  medium:   "#EAB308",
  low:      "#22C55E",
};

const PRIORITY_LABELS: Record<string, string> = {
  critical: "Crítico", high: "Alto", medium: "Médio", low: "Baixo",
};

const STATUS_CYCLE: Record<Status, Status> = {
  pending: "in_progress",
  in_progress: "done",
  done: "pending",
  blocked: "pending",
  cancelled: "pending",
};

function KanbanCard({ action, isDragging = false }: { action: any; isDragging?: boolean }) {
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging,
  } = useSortable({ id: action.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl p-3.5 mb-2.5 cursor-grab active:cursor-grabbing select-none"
      {...attributes}
      {...listeners}
      data-action-id={action.id}
    >
      <div
        style={{
          background: isDragging ? "oklch(0.18 0.012 255)" : "oklch(0.13 0.010 255)",
          border: `1px solid ${isDragging ? "rgba(230,57,70,0.25)" : "oklch(0.20 0.010 255)"}`,
          borderRadius: 12,
          padding: "12px 14px",
          boxShadow: isDragging ? "0 8px 32px rgba(0,0,0,0.5)" : "none",
          transition: "all 0.15s ease",
        }}
      >
        {/* Priority + Month */}
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: `${PRIORITY_COLORS[action.priority]}18`,
              color: PRIORITY_COLORS[action.priority],
              border: `1px solid ${PRIORITY_COLORS[action.priority]}30`,
            }}
          >
            {PRIORITY_LABELS[action.priority]}
          </span>
          <span className="text-xs" style={{ color: "oklch(0.40 0.008 255)" }}>
            {action.month}
          </span>
        </div>

        {/* Title */}
        <p className="text-sm font-semibold leading-snug mb-2.5" style={{ color: "oklch(0.88 0.008 255)" }}>
          {action.title}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-3 flex-wrap">
          {action.assignee && (
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" style={{ color: "oklch(0.45 0.008 255)" }} />
              <span className="text-xs" style={{ color: "oklch(0.50 0.008 255)" }}>
                {action.assignee.split(" ")[0]}
              </span>
            </div>
          )}
          {action.startDate && (
            <div className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" style={{ color: "oklch(0.45 0.008 255)" }} />
              <span className="text-xs" style={{ color: "oklch(0.50 0.008 255)" }}>
                {action.startDate}
              </span>
            </div>
          )}
          {action.channel && (
            <div className="flex items-center gap-1">
              <Tag className="h-3 w-3" style={{ color: "oklch(0.45 0.008 255)" }} />
              <span className="text-xs truncate max-w-[80px]" style={{ color: "oklch(0.50 0.008 255)" }}>
                {action.channel.split(" ")[0]}
              </span>
            </div>
          )}
        </div>

        {/* Drag handle hint */}
        <div className="flex items-center justify-end mt-2">
          <GripVertical className="h-3.5 w-3.5" style={{ color: "oklch(0.30 0.008 255)" }} />
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  column,
  actions,
}: {
  column: typeof COLUMNS[number];
  actions: any[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const Icon = column.icon;

  return (
    <div
      className="flex flex-col min-w-[260px] max-w-[280px] flex-shrink-0"
      style={{ height: "calc(100vh - 200px)" }}
    >
      {/* Column Header */}
      <div
        className="flex items-center justify-between px-3 py-2.5 rounded-xl mb-3"
        style={{
          background: column.bg,
          border: `1px solid ${column.color}22`,
        }}
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" style={{ color: column.color }} />
          <span className="text-sm font-semibold" style={{ color: column.color }}>
            {column.label}
          </span>
        </div>
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ background: `${column.color}22`, color: column.color }}
        >
          {actions.length}
        </span>
      </div>

      {/* Drop Zone */}
      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto rounded-xl px-1 pb-4 transition-all"
        style={{
          background: isOver ? `${column.color}06` : "transparent",
          border: isOver ? `1px dashed ${column.color}40` : "1px solid transparent",
          minHeight: 80,
        }}
      >
        <SortableContext
          items={actions.map(a => a.id)}
          strategy={verticalListSortingStrategy}
        >
          {actions.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-10 rounded-xl"
              style={{ color: "oklch(0.35 0.008 255)" }}
            >
              <ChevronRight className="h-6 w-6 mb-2 opacity-30" />
              <p className="text-xs text-center">Arraste ações<br />para cá</p>
            </div>
          ) : (
            actions.map(action => (
              <KanbanCard key={action.id} action={action} />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const { data: actions = [], refetch } = trpc.actions.list.useQuery();
  const updateMutation = trpc.quickStatus.update.useMutation({
    onSuccess: () => { refetch(); },
    onError: () => toast.error("Erro ao mover ação"),
  });

  const [activeId, setActiveId] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterAssignee, setFilterAssignee] = useState<string>("all");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const months = ["all", "Maio", "Junho", "Julho", "Agosto", "Setembro"];
  const assignees = ["all", "Você", "Michel Cusnir", "Samantha Roiffe", "Daniel Machado", "Monica Francisco", "Jácomo"];

  const filtered = actions.filter(a => {
    if (filterMonth !== "all" && a.month !== filterMonth) return false;
    if (filterAssignee !== "all" && a.assignee !== filterAssignee) return false;
    return true;
  });

  const byStatus = (status: Status) => filtered.filter(a => a.status === status);

  const activeAction = activeId ? actions.find(a => a.id === activeId) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as number);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const overId = over.id;
    const validStatuses: Status[] = ["pending", "in_progress", "done", "blocked", "cancelled"];

    // Case 1: dropped directly on a column droppable (string status id)
    let targetStatus: Status | null = null;
    if (typeof overId === "string" && validStatuses.includes(overId as Status)) {
      targetStatus = overId as Status;
    }
    // Case 2: dropped on another card (numeric id) — find which column that card belongs to
    else if (typeof overId === "number") {
      const overAction = actions.find(a => a.id === overId);
      if (overAction && validStatuses.includes(overAction.status as Status)) {
        targetStatus = overAction.status as Status;
      }
    }

    if (targetStatus) {
      const action = actions.find(a => a.id === active.id);
      if (action && action.status !== targetStatus) {
        updateMutation.mutate({ id: active.id as number, status: targetStatus });
        toast.success(`Movido para "${COLUMNS.find(c => c.id === targetStatus)?.label}"`);
      }
    }
  }

  const totalDone = actions.filter(a => a.status === "done").length;
  const totalActions = actions.length;
  const progress = totalActions > 0 ? Math.round((totalDone / totalActions) * 100) : 0;

  return (
    <AppLayout title="Kanban" subtitle="Visualização de ações por status — arraste para mover">
      {/* Filters + Stats */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Month Filter */}
          <div className="flex items-center gap-1.5 rounded-xl px-1 py-1" style={{ background: "oklch(0.12 0.010 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
            {months.map(m => (
              <button
                key={m}
                onClick={() => setFilterMonth(m)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: filterMonth === m ? "oklch(0.55 0.19 25)" : "transparent",
                  color: filterMonth === m ? "#fff" : "oklch(0.50 0.008 255)",
                }}
              >
                {m === "all" ? "Todos" : m}
              </button>
            ))}
          </div>

          {/* Assignee Filter */}
          <select
            value={filterAssignee}
            onChange={e => setFilterAssignee(e.target.value)}
            className="text-xs rounded-xl px-3 py-2 outline-none"
            style={{
              background: "oklch(0.12 0.010 255)",
              border: "1px solid oklch(0.18 0.010 255)",
              color: "oklch(0.70 0.008 255)",
            }}
          >
            <option value="all">Todos os responsáveis</option>
            {assignees.slice(1).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>
            {totalDone}/{totalActions} concluídas
          </span>
          <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.18 0.010 255)" }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, #22C55E, #16A34A)" }}
            />
          </div>
          <span className="text-xs font-bold" style={{ color: "#22C55E" }}>{progress}%</span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 min-w-max">
            {COLUMNS.map(col => (
              <KanbanColumn
                key={col.id}
                column={col}
                actions={byStatus(col.id)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeAction ? (
              <KanbanCard action={activeAction} isDragging />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </AppLayout>
  );
}
