import AppLayout from "@/components/AppLayout";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { CheckCircle2, Clock, AlertTriangle, Target } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const MONTH_ORDER = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  in_progress: "Em Progresso",
  done: "Concluído",
  blocked: "Bloqueado",
  cancelled: "Cancelado",
};

const CHART_COLORS = {
  done:        "#22C55E",
  in_progress: "#3B82F6",
  pending:     "#C97B2A",
  blocked:     "#EF4444",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: "rgba(10,12,28,0.97)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "10px",
      padding: "10px 14px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      color: "#e2e8f0",
      fontSize: "12px",
    }}>
      {label && <p style={{ color: "#94a3b8", marginBottom: "6px", fontWeight: 600 }}>{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill, display: "inline-block" }} />
          <span style={{ color: "#94a3b8" }}>{p.name}:</span>
          <span style={{ color: "#f1f5f9", fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const CustomPieTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: "rgba(10,12,28,0.97)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "10px",
      padding: "10px 14px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      color: "#e2e8f0",
      fontSize: "12px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.payload.color, display: "inline-block" }} />
        <span style={{ color: "#94a3b8" }}>{d.name}:</span>
        <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{d.value}</span>
      </div>
    </div>
  );
};

const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.06) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="rgba(255,255,255,0.85)" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const renderPieLegend = (props: any) => {
  const { payload } = props;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", justifyContent: "center", marginTop: "6px" }}>
      {payload.map((entry: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: entry.color, display: "inline-block" }} />
          <span style={{ color: "#94a3b8", fontSize: "11px" }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

function StatCard({ label, value, icon: Icon, color, bgColor }: {
  label: string; value: number | string; icon: any; color: string; bgColor: string;
}) {
  return (
    <div
      className="rounded-2xl p-5 flex items-start justify-between card-glow"
      style={{
        background: "oklch(0.12 0.012 255)",
        border: "1px solid oklch(0.18 0.010 255)",
      }}
    >
      <div>
        <p className="text-xs font-medium tracking-wide uppercase" style={{ color: "oklch(0.48 0.008 255)" }}>
          {label}
        </p>
        <p className="text-4xl font-bold mt-2 tracking-tight" style={{ color }}>
          {value}
        </p>
      </div>
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: bgColor }}
      >
        <Icon className="h-4 w-4" style={{ color }} />
      </div>
    </div>
  );
}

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

  const fairDate = new Date("2026-08-24");
  const today = new Date();
  const daysUntilFair = Math.max(0, Math.ceil((fairDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  const byMonth = MONTH_ORDER.map(month => {
    const ma = actions.filter(a => a.month === month);
    return {
      month: month.substring(0, 3),
      done: ma.filter(a => a.status === "done").length,
      in_progress: ma.filter(a => a.status === "in_progress").length,
      pending: ma.filter(a => a.status === "pending").length,
    };
  });

  const statusCounts = [
    { name: "Pendente", value: pending, color: CHART_COLORS.pending },
    { name: "Em Progresso", value: inProgress, color: CHART_COLORS.in_progress },
    { name: "Concluído", value: done, color: CHART_COLORS.done },
    { name: "Bloqueado", value: blocked, color: CHART_COLORS.blocked },
  ].filter(s => s.value > 0);

  const criticalPending = actions.filter(a => a.priority === "critical" && a.status !== "done" && a.status !== "cancelled");

  return (
    <AppLayout title="Dashboard" subtitle="Visão geral da campanha FebrabanTech 2026">

      {/* Product Logos Hero */}
      <div
        className="mb-6 rounded-2xl p-6"
        style={{
          background: "linear-gradient(135deg, rgba(15,18,40,0.95) 0%, rgba(10,12,28,0.98) 100%)",
          border: "1px solid rgba(230,57,70,0.12)",
        }}
      >
        <p className="text-xs font-semibold tracking-widest uppercase mb-5 text-center" style={{ color: "rgba(148,163,184,0.4)" }}>Produtos em destaque na FebrabanTech 2026</p>
        <div className="flex items-center justify-center gap-12 flex-wrap">
          {/* CoreFlow */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <div style={{
                width: 44, height: 44,
                background: "linear-gradient(135deg, #E63946 0%, #8B1A22 100%)",
                borderRadius: 12,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 20px rgba(230,57,70,0.3)",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm0 2c3.87 0 7 3.13 7 7s-3.13 7-7 7-7-3.13-7-7 3.13-7 7-7zm-1 3v4H7l5 5 5-5h-4V8h-2z" fill="white"/>
                </svg>
              </div>
              <div>
                <p style={{ color: "#fff", fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", lineHeight: 1 }}>
                  Core<span style={{ color: "#E63946" }}>Flow</span>
                </p>
                <p style={{ color: "#475569", fontSize: 9, letterSpacing: "2px", textTransform: "uppercase", marginTop: 2 }}>Banking Orchestrator</p>
              </div>
            </div>
          </div>

          <div style={{ width: 1, height: 52, background: "rgba(255,255,255,0.05)" }} />

          {/* LIA */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <div style={{
                width: 44, height: 44,
                background: "rgba(230,57,70,0.1)",
                border: "1.5px solid rgba(230,57,70,0.3)",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 20px rgba(230,57,70,0.15)",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" stroke="#E63946" strokeWidth="1.5"/>
                  <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" stroke="#E63946" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="17" cy="6" r="1.5" fill="#E63946"/>
                  <circle cx="19" cy="9" r="1" fill="#E63946" opacity="0.6"/>
                  <circle cx="15" cy="4" r="1" fill="#E63946" opacity="0.6"/>
                </svg>
              </div>
              <div>
                <p style={{ color: "#fff", fontWeight: 800, fontSize: 20, letterSpacing: "-0.5px", lineHeight: 1 }}>LIA</p>
                <p style={{ color: "#475569", fontSize: 9, letterSpacing: "2px", textTransform: "uppercase", marginTop: 2 }}>IA Avatar · Financial Systems</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Banner */}
      <div
        className="mb-8 rounded-2xl p-6 flex items-center justify-between"
        style={{
          background: "linear-gradient(135deg, oklch(0.14 0.012 255) 0%, oklch(0.12 0.012 255) 100%)",
          border: "1px solid oklch(0.55 0.19 25 / 0.20)",
          boxShadow: "0 0 40px oklch(0.55 0.19 25 / 0.05) inset",
        }}
      >
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: "oklch(0.60 0.16 25)" }}>
            Contagem Regressiva
          </p>
          <p className="text-5xl font-black tracking-tight mt-1" style={{ color: "oklch(0.93 0.008 255)" }}>
            {daysUntilFair}
            <span className="text-2xl font-medium ml-2" style={{ color: "oklch(0.55 0.008 255)" }}>dias</span>
          </p>
          <p className="text-sm mt-1.5" style={{ color: "oklch(0.48 0.008 255)" }}>
            para a FebrabanTech 2026 · 24–26 de Agosto · Anhembi
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs tracking-wide uppercase" style={{ color: "oklch(0.48 0.008 255)" }}>
            Progresso Geral
          </p>
          <p className="text-4xl font-black mt-1" style={{ color: "oklch(0.60 0.16 25)" }}>
            {progress}%
          </p>
          <div className="w-44 mt-2">
            <Progress value={progress} className="h-1.5" />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total de Ações" value={total} icon={Target}
          color="oklch(0.88 0.008 255)" bgColor="oklch(0.88 0.008 255 / 0.08)" />
        <StatCard label="Concluídas" value={done} icon={CheckCircle2}
          color="oklch(0.68 0.14 155)" bgColor="oklch(0.65 0.14 155 / 0.10)" />
        <StatCard label="Em Progresso" value={inProgress} icon={Clock}
          color="oklch(0.65 0.14 220)" bgColor="oklch(0.60 0.14 220 / 0.10)" />
        <StatCard label="Bloqueadas" value={blocked} icon={AlertTriangle}
          color="oklch(0.65 0.16 25)" bgColor="oklch(0.55 0.19 25 / 0.10)" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Bar Chart */}
        <div
          className="lg:col-span-2 rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <p className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>
            Ações por Mês
          </p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={byMonth} barGap={3} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.18 0.010 255)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "oklch(0.45 0.008 255)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "oklch(0.45 0.008 255)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" radius={[4, 4, 0, 0]} opacity={0.9} />
              <Bar dataKey="in_progress" name="Em Progresso" fill="#3B82F6" radius={[4, 4, 0, 0]} opacity={0.9} />
              <Bar dataKey="pending" name="Pendente" fill="#C97B2A" radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div
          className="rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <p className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>
            Status Geral
          </p>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie
                data={statusCounts}
                cx="50%"
                cy="45%"
                innerRadius={52}
                outerRadius={76}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={renderPieLabel}
                stroke="none"
              >
                {statusCounts.map((entry, i) => <Cell key={i} fill={entry.color} opacity={0.9} />)}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend content={renderPieLegend} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Critical Actions */}
        <div
          className="rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>
              Ações Críticas Pendentes
            </p>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: "oklch(0.55 0.19 25 / 0.12)", color: "oklch(0.65 0.16 25)", border: "1px solid oklch(0.55 0.19 25 / 0.20)" }}
            >
              {criticalPending.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {criticalPending.slice(0, 5).map((action) => (
              <div
                key={action.id}
                className="flex items-start gap-3 p-3 rounded-xl"
                style={{ background: "oklch(0.14 0.012 255)", border: "1px solid oklch(0.20 0.010 255)" }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5"
                  style={{ background: "oklch(0.60 0.16 25)" }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: "oklch(0.85 0.008 255)" }}>
                    {action.title}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "oklch(0.45 0.008 255)" }}>
                    {action.month} · {action.startDate}
                  </p>
                </div>
                <span className={`status-${action.status} flex-shrink-0`}>
                  {STATUS_LABELS[action.status]}
                </span>
              </div>
            ))}
            {criticalPending.length === 0 && (
              <p className="text-sm text-center py-6" style={{ color: "oklch(0.40 0.008 255)" }}>
                Nenhuma ação crítica pendente
              </p>
            )}
          </div>
          {criticalPending.length > 5 && (
            <Link href="/acoes">
              <Button variant="ghost" size="sm" className="mt-3 w-full text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>
                Ver todas ({criticalPending.length})
              </Button>
            </Link>
          )}
        </div>

        {/* Metas */}
        <div
          className="rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <p className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>
            Metas da Campanha
          </p>
          <div className="space-y-5">
            {[
              { label: "Leads ativados", target: "2.000+", current: 0, max: 2000, color: "oklch(0.60 0.14 220)" },
              { label: "Demos pré-agendadas", target: "100–150", current: 0, max: 150, color: "oklch(0.65 0.14 155)" },
              { label: "Visitas ao estande", target: "800–1.200", current: 0, max: 1200, color: "oklch(0.55 0.19 25)" },
              { label: "Reuniões pós-feira", target: "100–150", current: 0, max: 150, color: "oklch(0.58 0.16 290)" },
            ].map((meta) => (
              <div key={meta.label}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium" style={{ color: "oklch(0.78 0.008 255)" }}>
                    {meta.label}
                  </span>
                  <span className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>
                    {meta.current} / {meta.target}
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: "oklch(0.18 0.010 255)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(meta.current / meta.max) * 100}%`,
                      background: meta.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-5 text-center" style={{ color: "oklch(0.35 0.006 255)" }}>
            Atualize as metas conforme a campanha avança
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
