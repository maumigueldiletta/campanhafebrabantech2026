import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2, MessageSquare, ChevronDown, ChevronUp, CheckCircle2, Circle, Loader2, Ban, XCircle, PlayCircle, AlertTriangle, Link2, X, Clock } from "lucide-react";
import type { Action } from "@shared/types";

const MONTHS = ["all", "Maio", "Junho", "Julho", "Agosto", "Setembro"];
const ASSIGNEES = ["Você", "Michel Cusnir", "Samantha Roiffe", "Daniel Machado", "Monica Francisco", "Jácomo", "Outro"];

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado",
};
const PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa", medium: "Média", high: "Alta", critical: "Crítica",
};

const STATUS_CYCLE: Record<string, string> = {
  pending: "in_progress",
  in_progress: "done",
  done: "pending",
  blocked: "pending",
  cancelled: "pending",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending:     <Circle className="h-4 w-4" />,
  in_progress: <PlayCircle className="h-4 w-4" />,
  done:        <CheckCircle2 className="h-4 w-4" />,
  blocked:     <Ban className="h-4 w-4" />,
  cancelled:   <XCircle className="h-4 w-4" />,
};

const STATUS_ICON_COLORS: Record<string, string> = {
  pending:     "oklch(0.55 0.008 255)",
  in_progress: "oklch(0.65 0.14 220)",
  done:        "oklch(0.65 0.14 155)",
  blocked:     "oklch(0.60 0.16 25)",
  cancelled:   "oklch(0.50 0.008 255)",
};

// Parse "DD Mmm" date strings into a Date
function parseDateStr(dateStr: string): Date | null {
  if (!dateStr) return null;
  const months: Record<string, number> = {
    Jan: 0, Fev: 1, Mar: 2, Abr: 3, Mai: 4, Jun: 5,
    Jul: 6, Ago: 7, Set: 8, Out: 9, Nov: 10, Dez: 11,
  };
  const parts = dateStr.trim().split(" ");
  if (parts.length < 2) return null;
  const day = parseInt(parts[0], 10);
  const month = months[parts[1]];
  if (isNaN(day) || month === undefined) return null;
  return new Date(2026, month, day);
}

function getUrgencyInfo(action: Action): { isUrgent: boolean; isOverdue: boolean; daysLeft: number | null } {
  if (action.status === "done" || action.status === "cancelled") {
    return { isUrgent: false, isOverdue: false, daysLeft: null };
  }
  const date = parseDateStr(action.endDate ?? action.startDate);
  if (!date) return { isUrgent: false, isOverdue: false, daysLeft: null };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = date.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return {
    isUrgent: daysLeft >= 0 && daysLeft <= 7,
    isOverdue: daysLeft < 0,
    daysLeft,
  };
}

function ActionCard({
  action, allActions, dependencies, onEdit, onDelete, onStatusChange, isUpdatingStatus
}: {
  action: Action;
  allActions: Action[];
  dependencies: Array<{ actionId: number; dependsOnId: number }>;
  onEdit: (a: Action) => void;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: string) => void;
  isUpdatingStatus?: boolean;
}) {
  const [showComments, setShowComments] = useState(false);
  const [showDeps, setShowDeps] = useState(false);
  const [newComment, setNewComment] = useState("");
  const { data: comments = [] } = trpc.actions.getComments.useQuery({ actionId: action.id }, { enabled: showComments });
  const addComment = trpc.actions.addComment.useMutation({ onSuccess: () => { setNewComment(""); toast.success("Comentário adicionado!"); } });

  const urgency = getUrgencyInfo(action);

  // Dependencies this action depends on
  const dependsOnIds = dependencies.filter(d => d.actionId === action.id).map(d => d.dependsOnId);
  const dependsOnActions = allActions.filter(a => dependsOnIds.includes(a.id));
  const blockedByPending = dependsOnActions.filter(a => a.status !== "done" && a.status !== "cancelled");

  // Actions that depend on this one
  const dependentIds = dependencies.filter(d => d.dependsOnId === action.id).map(d => d.actionId);
  const dependentActions = allActions.filter(a => dependentIds.includes(a.id));

  const isBlockedByDep = blockedByPending.length > 0;

  let cardBorderColor = "oklch(0.18 0.010 255)";
  if (urgency.isOverdue) cardBorderColor = "oklch(0.55 0.19 25 / 0.50)";
  else if (urgency.isUrgent) cardBorderColor = "oklch(0.55 0.19 25 / 0.30)";
  else if (isBlockedByDep) cardBorderColor = "oklch(0.55 0.14 280 / 0.40)";

  return (
    <div
      className="p-5 rounded-2xl card-glow transition-all"
      style={{ background: "oklch(0.12 0.012 255)", border: `1px solid ${cardBorderColor}` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-base leading-tight" style={{ color: "oklch(0.90 0.008 255)" }}>{action.title}</h3>
                {urgency.isOverdue && (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "oklch(0.55 0.19 25 / 0.15)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.30)" }}>
                    <AlertTriangle className="h-3 w-3" /> Atrasada
                  </span>
                )}
                {urgency.isUrgent && !urgency.isOverdue && (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "oklch(0.60 0.14 60 / 0.15)", color: "oklch(0.70 0.14 60)", border: "1px solid oklch(0.60 0.14 60 / 0.30)" }}>
                    <Clock className="h-3 w-3" /> {urgency.daysLeft === 0 ? "Hoje!" : `${urgency.daysLeft}d`}
                  </span>
                )}
                {isBlockedByDep && (
                  <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "oklch(0.55 0.14 280 / 0.12)", color: "oklch(0.65 0.14 280)", border: "1px solid oklch(0.55 0.14 280 / 0.30)" }}>
                    <Link2 className="h-3 w-3" /> Bloqueada por dep.
                  </span>
                )}
              </div>
              <p className="text-xs mt-1" style={{ color: urgency.isOverdue ? "oklch(0.60 0.16 25)" : "oklch(0.45 0.008 255)" }}>
                {action.startDate}{action.endDate && action.endDate !== action.startDate ? ` → ${action.endDate}` : ""} · {action.channel}
              </p>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* Quick Status Button */}
              <button
                title={isUpdatingStatus ? "Atualizando..." : `Avançar status: ${STATUS_LABELS[action.status]} → ${STATUS_LABELS[STATUS_CYCLE[action.status] ?? 'pending']}`}
                onClick={() => !isUpdatingStatus && onStatusChange(action.id, action.status)}
                disabled={isUpdatingStatus}
                className="h-7 w-7 rounded-lg flex items-center justify-center transition-all hover:scale-110 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: `${STATUS_ICON_COLORS[action.status]}18`,
                  border: `1px solid ${STATUS_ICON_COLORS[action.status]}35`,
                  color: STATUS_ICON_COLORS[action.status],
                }}
              >
                {isUpdatingStatus
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : STATUS_ICONS[action.status]
                }
              </button>
              <Button variant="ghost" size="icon" className="h-7 w-7" style={{ color: "oklch(0.40 0.008 255)" }} onClick={() => onEdit(action)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" style={{ color: "oklch(0.40 0.008 255)" }} onClick={() => onDelete(action.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {action.description && (
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed line-clamp-2">{action.description}</p>
          )}

          <div className="flex flex-wrap gap-2 mt-3">
            <span className={`status-${action.status} text-xs px-2 py-0.5 rounded-full font-medium`}>
              {STATUS_LABELS[action.status]}
            </span>
            <span className={`priority-${action.priority} text-xs px-2 py-0.5 rounded-full font-medium`}>
              {PRIORITY_LABELS[action.priority]}
            </span>
            {action.assignee && (
              <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                👤 {action.assignee}
              </Badge>
            )}
            {action.metrics && (
              <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                🎯 {action.metrics}
              </Badge>
            )}
          </div>

          {action.notes && (
            <div
              className="mt-3 pl-3 py-2 rounded-r-lg"
              style={{ borderLeft: "2px solid oklch(0.55 0.19 25 / 0.35)", background: "oklch(0.14 0.012 255)" }}
            >
              <p className="text-xs" style={{ color: "oklch(0.50 0.008 255)" }}>
                <span className="font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>Nota: </span>
                {action.notes}
              </p>
            </div>
          )}

          {action.meetingNotes && (
            <div
              className="mt-3 pl-3 py-2 rounded-r-lg"
              style={{ borderLeft: "2px solid oklch(0.65 0.14 220 / 0.50)", background: "oklch(0.13 0.015 220)" }}
            >
              <p className="text-xs font-semibold mb-1" style={{ color: "oklch(0.65 0.14 220)" }}>
                📋 Observações de Reunião
              </p>
              <p className="text-xs whitespace-pre-wrap" style={{ color: "oklch(0.55 0.008 255)" }}>
                {action.meetingNotes}
              </p>
            </div>
          )}

          {/* Dependencies section */}
          {(dependsOnActions.length > 0 || dependentActions.length > 0) && (
            <div className="mt-3">
              <button
                className="flex items-center gap-1.5 text-xs transition-colors"
                style={{ color: "oklch(0.55 0.14 280)" }}
                onClick={() => setShowDeps(!showDeps)}
              >
                <Link2 className="h-3 w-3" />
                {dependsOnActions.length > 0 && `${dependsOnActions.length} dep.`}
                {dependsOnActions.length > 0 && dependentActions.length > 0 && " · "}
                {dependentActions.length > 0 && `${dependentActions.length} bloqueiam`}
                {showDeps ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
              </button>
              {showDeps && (
                <div className="mt-2 pl-3 space-y-1.5" style={{ borderLeft: "2px solid oklch(0.55 0.14 280 / 0.30)" }}>
                  {dependsOnActions.map(dep => (
                    <div key={dep.id} className="flex items-center gap-2 text-xs">
                      <span style={{ color: dep.status === "done" ? "oklch(0.65 0.14 155)" : "oklch(0.60 0.16 25)" }}>
                        {dep.status === "done" ? "✓" : "○"}
                      </span>
                      <span style={{ color: "oklch(0.60 0.008 255)" }}>Depende de:</span>
                      <span style={{ color: "oklch(0.78 0.008 255)" }}>{dep.title}</span>
                    </div>
                  ))}
                  {dependentActions.map(dep => (
                    <div key={dep.id} className="flex items-center gap-2 text-xs">
                      <span style={{ color: "oklch(0.55 0.14 280)" }}>→</span>
                      <span style={{ color: "oklch(0.60 0.008 255)" }}>Bloqueia:</span>
                      <span style={{ color: "oklch(0.78 0.008 255)" }}>{dep.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Comments */}
          <div className="mt-3">
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground h-7 px-2" onClick={() => setShowComments(!showComments)}>
              <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
              Comentários
              {showComments ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />}
            </Button>
            {showComments && (
              <div className="mt-3 space-y-2 pl-2 border-l border-border">
                {comments.map(c => (
                  <div key={c.id} className="text-xs">
                    <span className="font-semibold text-foreground">{c.authorName}:</span>{" "}
                    <span className="text-muted-foreground">{c.content}</span>
                    <span className="text-muted-foreground/50 ml-2">{new Date(c.createdAt).toLocaleDateString("pt-BR")}</span>
                  </div>
                ))}
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder="Adicionar comentário..."
                    className="h-7 text-xs bg-secondary border-border"
                    onKeyDown={e => { if (e.key === "Enter" && newComment.trim()) { addComment.mutate({ actionId: action.id, content: newComment }); } }}
                  />
                  <Button size="sm" className="h-7 text-xs bg-primary hover:bg-primary/90" onClick={() => { if (newComment.trim()) addComment.mutate({ actionId: action.id, content: newComment }); }}>
                    Enviar
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DependencyManager({ action, allActions, onClose }: { action: Action; allActions: Action[]; onClose: () => void }) {
  const utils = trpc.useUtils();
  const { data: deps = [] } = trpc.dependencies.listAll.useQuery();
  const addDep = trpc.dependencies.add.useMutation({
    onSuccess: () => { utils.dependencies.listAll.invalidate(); toast.success("Dependência adicionada!"); },
    onError: (e) => toast.error(e.message),
  });
  const removeDep = trpc.dependencies.remove.useMutation({
    onSuccess: () => { utils.dependencies.listAll.invalidate(); toast.success("Dependência removida!"); },
  });

  const [selectedDep, setSelectedDep] = useState<string>("");

  const currentDepsIds = deps.filter(d => d.actionId === action.id).map(d => d.dependsOnId);
  const currentDeps = allActions.filter(a => currentDepsIds.includes(a.id));

  // Available actions to add as dependency (not self, not already added, not creating circular)
  const available = allActions.filter(a =>
    a.id !== action.id &&
    !currentDepsIds.includes(a.id)
  );

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium mb-1" style={{ color: "oklch(0.78 0.008 255)" }}>
          Ação: <span style={{ color: "oklch(0.90 0.008 255)" }}>{action.title}</span>
        </p>
        <p className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>
          Esta ação só pode avançar após as dependências abaixo serem concluídas.
        </p>
      </div>

      {/* Current dependencies */}
      <div>
        <Label className="text-xs font-semibold mb-2 block" style={{ color: "oklch(0.65 0.14 280)" }}>
          Depende de ({currentDeps.length})
        </Label>
        {currentDeps.length === 0 ? (
          <p className="text-xs" style={{ color: "oklch(0.40 0.008 255)" }}>Nenhuma dependência configurada</p>
        ) : (
          <div className="space-y-2">
            {currentDeps.map(dep => (
              <div key={dep.id} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: "oklch(0.14 0.012 255)", border: "1px solid oklch(0.20 0.010 255)" }}>
                <div className="flex items-center gap-2 min-w-0">
                  <span style={{ color: dep.status === "done" ? "oklch(0.65 0.14 155)" : "oklch(0.60 0.16 25)", fontSize: 12 }}>
                    {dep.status === "done" ? "✓" : "○"}
                  </span>
                  <span className="text-sm truncate" style={{ color: "oklch(0.80 0.008 255)" }}>{dep.title}</span>
                  <span className={`status-${dep.status} text-xs px-1.5 py-0.5 rounded-full`} style={{ fontSize: 10 }}>
                    {STATUS_LABELS[dep.status]}
                  </span>
                </div>
                <Button
                  variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0"
                  style={{ color: "oklch(0.50 0.008 255)" }}
                  onClick={() => removeDep.mutate({ actionId: action.id, dependsOnId: dep.id })}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add new dependency */}
      <div>
        <Label className="text-xs font-semibold mb-2 block" style={{ color: "oklch(0.65 0.14 280)" }}>
          Adicionar dependência
        </Label>
        <div className="flex gap-2">
          <Select value={selectedDep} onValueChange={setSelectedDep}>
            <SelectTrigger className="flex-1 bg-secondary border-border text-sm">
              <SelectValue placeholder="Selecionar ação..." />
            </SelectTrigger>
            <SelectContent className="bg-card border-border max-h-60">
              {available.map(a => (
                <SelectItem key={a.id} value={String(a.id)}>
                  <span className="text-sm">{a.title}</span>
                  <span className="text-xs ml-2" style={{ color: "oklch(0.45 0.008 255)" }}>{a.month}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            className="bg-primary hover:bg-primary/90"
            disabled={!selectedDep || addDep.isPending}
            onClick={() => {
              if (selectedDep) {
                addDep.mutate({ actionId: action.id, dependsOnId: parseInt(selectedDep) });
                setSelectedDep("");
              }
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose} className="border-border">Fechar</Button>
      </DialogFooter>
    </div>
  );
}

function ActionForm({ action, onClose, onSaved }: { action?: Action | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!action;
  const [form, setForm] = useState({
    title: action?.title ?? "",
    description: action?.description ?? "",
    month: action?.month ?? "Maio",
    startDate: action?.startDate ?? "",
    endDate: action?.endDate ?? "",
    channel: action?.channel ?? "",
    status: action?.status ?? "pending",
    priority: action?.priority ?? "medium",
    assignee: action?.assignee ?? "Você",
    metrics: action?.metrics ?? "",
    notes: action?.notes ?? "",
    meetingNotes: action?.meetingNotes ?? "",
  });

  const createMutation = trpc.actions.create.useMutation({ onSuccess: () => { toast.success("Ação criada!"); onSaved(); } });
  const updateMutation = trpc.actions.update.useMutation({ onSuccess: () => { toast.success("Ação atualizada!"); onSaved(); } });

  const handleSubmit = () => {
    if (!form.title.trim() || !form.startDate.trim() || !form.channel.trim()) {
      toast.error("Preencha os campos obrigatórios");
      return;
    }
    if (isEdit && action) {
      updateMutation.mutate({ id: action.id, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label className="text-foreground">Título *</Label>
          <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1 bg-secondary border-border" />
        </div>
        <div className="col-span-2">
          <Label className="text-foreground">Descrição</Label>
          <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="mt-1 bg-secondary border-border resize-none" rows={3} />
        </div>
        <div>
          <Label className="text-foreground">Mês *</Label>
          <Select value={form.month} onValueChange={v => setForm(f => ({ ...f, month: v }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {["Maio", "Junho", "Julho", "Agosto", "Setembro"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Canal *</Label>
          <Input value={form.channel} onChange={e => setForm(f => ({ ...f, channel: e.target.value }))} className="mt-1 bg-secondary border-border" />
        </div>
        <div>
          <Label className="text-foreground">Data Início *</Label>
          <Input value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} placeholder="ex: 13 Mai" className="mt-1 bg-secondary border-border" />
        </div>
        <div>
          <Label className="text-foreground">Data Fim</Label>
          <Input value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} placeholder="ex: 20 Mai" className="mt-1 bg-secondary border-border" />
        </div>
        <div>
          <Label className="text-foreground">Status</Label>
          <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Prioridade</Label>
          <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v as any }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {Object.entries(PRIORITY_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Responsável</Label>
          <Select value={form.assignee} onValueChange={v => setForm(f => ({ ...f, assignee: v }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {ASSIGNEES.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Métricas</Label>
          <Input value={form.metrics} onChange={e => setForm(f => ({ ...f, metrics: e.target.value }))} className="mt-1 bg-secondary border-border" />
        </div>
        <div className="col-span-2">
          <Label className="text-foreground">Notas</Label>
          <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="mt-1 bg-secondary border-border resize-none" rows={2} />
        </div>
        <div className="col-span-2">
          <Label className="text-foreground" style={{ color: "oklch(0.75 0.14 220)" }}>
            📋 Observações de Reunião
          </Label>
          <p className="text-xs text-muted-foreground mb-1">Registre insights, decisões e próximos passos de reuniões relacionadas a esta ação.</p>
          <Textarea
            value={form.meetingNotes}
            onChange={e => setForm(f => ({ ...f, meetingNotes: e.target.value }))}
            className="mt-1 bg-secondary border-border resize-none"
            rows={4}
            placeholder="Ex: Reunião com CTO da Fintech X em 15/06. Interesse alto em CoreFlow. Próximo passo: enviar proposta técnica até 20/06..."
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} className="border-border">Cancelar</Button>
        <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90" disabled={createMutation.isPending || updateMutation.isPending}>
          {isEdit ? "Salvar Alterações" : "Criar Ação"}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function ActionsPage() {
  const [search, setSearch] = useState("");
  const [filterMonth, setFilterMonth] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterUrgent, setFilterUrgent] = useState(false);
  const [editAction, setEditAction] = useState<Action | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [depAction, setDepAction] = useState<Action | null>(null);

  const { data: actions = [], isLoading } = trpc.actions.list.useQuery();
  const { data: allDependencies = [] } = trpc.dependencies.listAll.useQuery();
  const deleteMutation = trpc.actions.delete.useMutation({ onSuccess: () => toast.success("Ação arquivada!") });
  const utils = trpc.useUtils();

  const urgentCount = useMemo(() => {
    const today = new Date();
    const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return actions.filter(a => {
      if (a.status === "done" || a.status === "cancelled") return false;
      const date = parseDateStr(a.endDate ?? a.startDate);
      if (!date) return false;
      return date >= today && date <= in7Days;
    }).length;
  }, [actions]);

  const filtered = useMemo(() => actions.filter(a => {
    if (filterMonth !== "all" && a.month !== filterMonth) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    if (filterPriority !== "all" && a.priority !== filterPriority) return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.description?.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterUrgent) {
      const urgency = getUrgencyInfo(a);
      if (!urgency.isUrgent && !urgency.isOverdue) return false;
    }
    return true;
  }), [actions, filterMonth, filterStatus, filterPriority, search, filterUrgent]);

  const groupedByMonth = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach(a => { if (!groups[a.month]) groups[a.month] = []; groups[a.month].push(a); });
    return groups;
  }, [filtered]);

  const monthOrder = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];

  const handleDelete = (id: number) => {
    if (confirm("Arquivar esta ação?")) {
      deleteMutation.mutate({ id });
      utils.actions.list.invalidate();
    }
  };

  const handleSaved = () => {
    setEditAction(null);
    setShowCreate(false);
    utils.actions.list.invalidate();
  };

  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);

  const quickStatusMutation = trpc.quickStatus.update.useMutation({
    onSuccess: () => {
      setUpdatingStatusId(null);
      utils.actions.list.invalidate();
      toast.success("Status atualizado!");
    },
    onError: () => {
      setUpdatingStatusId(null);
      toast.error("Erro ao atualizar status");
    },
  });

  const handleQuickStatus = (id: number, currentStatus: string) => {
    const nextStatus = STATUS_CYCLE[currentStatus] ?? "pending";
    setUpdatingStatusId(id);
    quickStatusMutation.mutate({ id, status: nextStatus as any });
  };

  return (
    <AppLayout title="Ações" subtitle={`${filtered.length} de ${actions.length} ações`}>
      {/* Urgent Alert Banner */}
      {urgentCount > 0 && !filterUrgent && (
        <div
          className="mb-5 rounded-2xl p-4 flex items-center justify-between cursor-pointer"
          style={{ background: "oklch(0.55 0.19 25 / 0.08)", border: "1px solid oklch(0.55 0.19 25 / 0.25)" }}
          onClick={() => setFilterUrgent(true)}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "oklch(0.55 0.19 25 / 0.15)" }}>
              <AlertTriangle className="h-4 w-4" style={{ color: "oklch(0.65 0.18 25)" }} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>
                {urgentCount} ação{urgentCount > 1 ? "ões" : ""} urgente{urgentCount > 1 ? "s" : ""} — vence{urgentCount > 1 ? "m" : ""} em ≤7 dias
              </p>
              <p className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>Clique para filtrar apenas as urgentes</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ background: "oklch(0.55 0.19 25 / 0.15)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.30)" }}>
            Ver urgentes
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar ações..." className="pl-9 bg-card border-border" />
        </div>
        <Select value={filterMonth} onValueChange={setFilterMonth}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue placeholder="Mês" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todos os meses</SelectItem>
            {MONTHS.slice(1).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40 bg-card border-border"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue placeholder="Prioridade" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todas</SelectItem>
            {Object.entries(PRIORITY_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        {filterUrgent && (
          <Button
            variant="outline"
            className="border-primary/40"
            style={{ color: "oklch(0.65 0.18 25)", background: "oklch(0.55 0.19 25 / 0.10)" }}
            onClick={() => setFilterUrgent(false)}
          >
            <AlertTriangle className="h-3.5 w-3.5 mr-1.5" /> Urgentes <X className="h-3 w-3 ml-1.5" />
          </Button>
        )}
        <Button onClick={() => setShowCreate(true)} className="bg-primary hover:bg-primary/90 ml-auto">
          <Plus className="h-4 w-4 mr-2" /> Nova Ação
        </Button>
      </div>

      {/* Actions by Month */}
      <div className="space-y-8">
        {monthOrder.map(month => {
          const monthActions = groupedByMonth[month];
          if (!monthActions?.length) return null;
          const doneCount = monthActions.filter(a => a.status === "done").length;
          return (
            <div key={month}>
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.55 0.19 25 / 0.12)", border: "1px solid oklch(0.55 0.19 25 / 0.22)" }}
                >
                  <span className="font-bold text-xs" style={{ color: "oklch(0.65 0.16 25)" }}>{month.substring(0, 3).toUpperCase()}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">{month}</h2>
                  <p className="text-xs text-muted-foreground">{doneCount}/{monthActions.length} concluídas</p>
                </div>
              </div>
              <div className="space-y-3">
                {monthActions.map(action => (
                  <div key={action.id} className="relative group">
                    <ActionCard
                      action={action}
                      allActions={actions}
                      dependencies={allDependencies}
                      onEdit={setEditAction}
                      onDelete={handleDelete}
                      onStatusChange={handleQuickStatus}
                      isUpdatingStatus={updatingStatusId === action.id}
                    />
                    {/* Dependency button on hover */}
                    <button
                      className="absolute top-3 right-14 opacity-0 group-hover:opacity-100 transition-opacity h-6 px-2 rounded-lg flex items-center gap-1 text-xs"
                      style={{ background: "oklch(0.55 0.14 280 / 0.15)", color: "oklch(0.65 0.14 280)", border: "1px solid oklch(0.55 0.14 280 / 0.25)" }}
                      onClick={() => setDepAction(action)}
                      title="Gerenciar dependências"
                    >
                      <Link2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">Nenhuma ação encontrada</p>
            <p className="text-sm mt-2">Ajuste os filtros ou crie uma nova ação</p>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-foreground">Nova Ação</DialogTitle></DialogHeader>
          <ActionForm onClose={() => setShowCreate(false)} onSaved={handleSaved} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editAction} onOpenChange={open => { if (!open) setEditAction(null); }}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-foreground">Editar Ação</DialogTitle></DialogHeader>
          {editAction && <ActionForm action={editAction} onClose={() => setEditAction(null)} onSaved={handleSaved} />}
        </DialogContent>
      </Dialog>

      {/* Dependency Manager Dialog */}
      <Dialog open={!!depAction} onOpenChange={open => { if (!open) setDepAction(null); }}>
        <DialogContent className="bg-card border-border max-w-xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Link2 className="h-4 w-4" style={{ color: "oklch(0.65 0.14 280)" }} />
              Gerenciar Dependências
            </DialogTitle>
          </DialogHeader>
          {depAction && <DependencyManager action={depAction} allActions={actions} onClose={() => setDepAction(null)} />}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
