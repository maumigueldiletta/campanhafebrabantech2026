import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { CheckCircle2, Clock, AlertTriangle, XCircle, TrendingUp, Users, Target, Calendar } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

const STATUS_COLORS: Record<string, string> = {
  pending: "#EAB308",
  in_progress: "#3B82F6",
  done: "#22C55E",
  blocked: "#EF4444",
  cancelled: "#6B7280",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  in_progress: "Em Progresso",
  done: "Concluído",
  blocked: "Bloqueado",
  cancelled: "Cancelado",
};

const MONTH_ORDER = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];

export default function Dashboard() {
  const { data: actions = [], isLoading } = trpc.actions.list.useQuery();
  const seedMutation = trpc.seed.run.useMutation({
    onSuccess: (result) => {
      if (result.seeded) {
        toast.success(`${result.count} ações carregadas com sucesso!`);
        window.location.reload();
      }
    },
  });
  const utils = trpc.useUtils();

  useEffect(() => {
    if (!isLoading && actions.length === 0) {
      seedMutation.mutate();
    }
  }, [isLoading, actions.length]);

  const total = actions.length;
  const done = actions.filter(a => a.status === "done").length;
  const inProgress = actions.filter(a => a.status === "in_progress").length;
  const pending = actions.filter(a => a.status === "pending").length;
  const blocked = actions.filter(a => a.status === "blocked").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  // Days until fair
  const fairDate = new Date("2026-08-24");
  const today = new Date();
  const daysUntilFair = Math.max(0, Math.ceil((fairDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  // By month chart
  const byMonth = MONTH_ORDER.map(month => {
    const monthActions = actions.filter(a => a.month === month);
    return {
      month: month.substring(0, 3),
      total: monthActions.length,
      done: monthActions.filter(a => a.status === "done").length,
      pending: monthActions.filter(a => a.status === "pending").length,
      in_progress: monthActions.filter(a => a.status === "in_progress").length,
    };
  });

  // Status pie
  const statusCounts = Object.entries(STATUS_LABELS).map(([key, label]) => ({
    name: label,
    value: actions.filter(a => a.status === key).length,
    color: STATUS_COLORS[key],
  })).filter(s => s.value > 0);

  // Critical actions
  const criticalPending = actions.filter(a => a.priority === "critical" && a.status !== "done" && a.status !== "cancelled");

  const kpis = [
    { label: "Total de Ações", value: total, icon: Target, color: "text-foreground", bg: "bg-secondary" },
    { label: "Concluídas", value: done, icon: CheckCircle2, color: "text-green-400", bg: "bg-green-500/10" },
    { label: "Em Progresso", value: inProgress, icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Bloqueadas", value: blocked, icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10" },
  ];

  return (
    <AppLayout title="Dashboard" subtitle="Visão geral da campanha FebrabanTech 2026">
      {/* Countdown Banner */}
      <div className="mb-8 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent border border-primary/30 rounded-xl p-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Contagem Regressiva</p>
          <p className="text-4xl font-black text-foreground mt-1">{daysUntilFair} dias</p>
          <p className="text-muted-foreground text-sm mt-1">para a FebrabanTech 2026 · 24-26 de Agosto</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Progresso Geral</p>
          <p className="text-3xl font-bold text-primary mt-1">{progress}%</p>
          <Progress value={progress} className="w-40 mt-2 h-2" />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="p-5 card-glow border-border bg-card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{kpi.label}</p>
                  <p className={`text-4xl font-black mt-2 ${kpi.color}`}>{kpi.value}</p>
                </div>
                <div className={`p-2 rounded-lg ${kpi.bg}`}>
                  <Icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Bar Chart - By Month */}
        <Card className="lg:col-span-2 p-6 border-border bg-card">
          <h3 className="text-base font-bold text-foreground mb-5">Ações por Mês</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byMonth} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 265)" />
              <XAxis dataKey="month" tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "oklch(0.14 0.015 265)", border: "1px solid oklch(0.22 0.015 265)", borderRadius: "8px", color: "oklch(0.97 0.005 265)" }}
              />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="in_progress" name="Em Progresso" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pendente" fill="#EAB308" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie Chart - Status */}
        <Card className="p-6 border-border bg-card">
          <h3 className="text-base font-bold text-foreground mb-5">Status Geral</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusCounts} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusCounts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "oklch(0.14 0.015 265)", border: "1px solid oklch(0.22 0.015 265)", borderRadius: "8px", color: "oklch(0.97 0.005 265)" }}
              />
              <Legend formatter={(value) => <span style={{ color: "oklch(0.65 0.01 265)", fontSize: "12px" }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Critical Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-border bg-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-foreground">Ações Críticas Pendentes</h3>
            <Badge variant="outline" className="border-red-500/50 text-red-400">{criticalPending.length}</Badge>
          </div>
          <div className="space-y-3">
            {criticalPending.slice(0, 5).map((action) => (
              <div key={action.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
                <AlertTriangle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{action.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{action.month} · {action.startDate}</p>
                </div>
                <Badge className="status-pending text-xs flex-shrink-0">Pendente</Badge>
              </div>
            ))}
            {criticalPending.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhuma ação crítica pendente!</p>
            )}
          </div>
          {criticalPending.length > 5 && (
            <Link href="/acoes">
              <Button variant="ghost" size="sm" className="mt-3 w-full text-muted-foreground hover:text-foreground">
                Ver todas ({criticalPending.length})
              </Button>
            </Link>
          )}
        </Card>

        {/* Metas */}
        <Card className="p-6 border-border bg-card">
          <h3 className="text-base font-bold text-foreground mb-4">Metas da Campanha</h3>
          <div className="space-y-4">
            {[
              { label: "Leads ativados", target: "2.000+", current: 0, max: 2000 },
              { label: "Demos pré-agendadas", target: "100-150", current: 0, max: 150 },
              { label: "Visitas ao estande", target: "800-1.200", current: 0, max: 1200 },
              { label: "Reuniões pós-feira", target: "100-150", current: 0, max: 150 },
            ].map((meta) => (
              <div key={meta.label}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm text-foreground font-medium">{meta.label}</span>
                  <span className="text-xs text-muted-foreground">{meta.current} / {meta.target}</span>
                </div>
                <Progress value={(meta.current / meta.max) * 100} className="h-1.5" />
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4 text-center">
            Atualize as metas conforme a campanha avança
          </p>
        </Card>
      </div>
    </AppLayout>
  );
}
