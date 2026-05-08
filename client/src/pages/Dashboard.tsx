import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { CheckCircle2, Clock, AlertTriangle, Target, Presentation, Eye, Flame } from "lucide-react";
import { useEffect, useState } from "react";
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

// SVG Donut for Dashboard
function DashboardDonut({ data, total }: { data: { name: string; value: number; color: string; gradFrom: string; gradTo: string; gradId: string }[]; total: number }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const SIZE = 180; const cx = SIZE / 2; const cy = SIZE / 2;
  const R_O = 70; const R_I = 44; const GAP = 3;
  const nonZero = data.filter(s => s.value > 0);
  const sum = nonZero.reduce((a, s) => a + s.value, 0);
  if (sum === 0) return <div style={{ height: SIZE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p style={{ color: '#475569', fontSize: 12 }}>Sem dados</p></div>;
  let cur = -90;
  const arcs = nonZero.map((s, i) => {
    const deg = (s.value / sum) * 360 - GAP;
    const sa = cur + GAP / 2; const ea = sa + deg;
    cur += (s.value / sum) * 360;
    const r = (d: number) => d * Math.PI / 180;
    const path = [
      `M ${cx + R_O * Math.cos(r(sa))} ${cy + R_O * Math.sin(r(sa))}`,
      `A ${R_O} ${R_O} 0 ${deg > 180 ? 1 : 0} 1 ${cx + R_O * Math.cos(r(ea))} ${cy + R_O * Math.sin(r(ea))}`,
      `L ${cx + R_I * Math.cos(r(ea))} ${cy + R_I * Math.sin(r(ea))}`,
      `A ${R_I} ${R_I} 0 ${deg > 180 ? 1 : 0} 0 ${cx + R_I * Math.cos(r(sa))} ${cy + R_I * Math.sin(r(sa))}`,
      'Z'
    ].join(' ');
    const mid = sa + deg / 2;
    const lr = R_I + (R_O - R_I) * 0.5;
    return { ...s, path, lx: cx + lr * Math.cos(r(mid)), ly: cy + lr * Math.sin(r(mid)), pct: Math.round((s.value / sum) * 100), i };
  });
  return (
    <div style={{ position: 'relative' }}>
      <svg width={SIZE} height={SIZE} style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
        <defs>
          {nonZero.map(s => (
            <linearGradient key={s.gradId} id={`db_${s.gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={s.gradFrom} /><stop offset="100%" stopColor={s.gradTo} stopOpacity={0.8} />
            </linearGradient>
          ))}
          <filter id="dbShadow"><feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.5)" /></filter>
        </defs>
        {arcs.map((a, i) => (
          <path key={i} d={a.path} fill={`url(#db_${a.gradId})`} filter="url(#dbShadow)"
            style={{ cursor: 'pointer', transform: hovered === i ? 'scale(1.04)' : 'scale(1)', transformOrigin: `${cx}px ${cy}px`, transition: 'transform 0.2s, opacity 0.2s', opacity: hovered !== null && hovered !== i ? 0.5 : 1 }}
            onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} />
        ))}
        {arcs.map((a, i) => a.pct >= 7 && (
          <text key={`l${i}`} x={a.lx} y={a.ly} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={700} fill="rgba(255,255,255,0.9)" style={{ pointerEvents: 'none' }}>{a.pct}%</text>
        ))}
        <text x={cx} y={cy - 7} textAnchor="middle" dominantBaseline="central" fontSize={20} fontWeight={800} fill="#f1f5f9">{total}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="central" fontSize={9} fill="#475569">ações</text>
      </svg>
      {hovered !== null && arcs[hovered] && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, calc(-50% + 55px))', background: 'rgba(8,10,24,0.97)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '5px 11px', fontSize: 11, pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 10 }}>
          <span style={{ color: '#94a3b8' }}>{arcs[hovered]!.name}: </span><span style={{ color: '#f1f5f9', fontWeight: 700 }}>{arcs[hovered]!.value}</span>
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 12px', justifyContent: 'center', marginTop: 8 }}>
        {nonZero.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', opacity: hovered !== null && hovered !== i ? 0.4 : 1, transition: 'opacity 0.2s' }} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: `linear-gradient(135deg, ${s.gradFrom}, ${s.gradTo})`, display: 'inline-block' }} />
            <span style={{ color: '#64748b', fontSize: 10 }}>{s.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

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

const GOAL_COLORS: Record<string, string> = {
  leads_activated:    "oklch(0.60 0.14 220)",
  demos_scheduled:    "oklch(0.65 0.14 155)",
  stand_visits:       "oklch(0.55 0.19 25)",
  new_leads:          "oklch(0.58 0.16 290)",
  meetings_post_fair: "oklch(0.62 0.12 180)",
  email_open_rate:    "oklch(0.68 0.14 60)",
};

export default function Dashboard() {
  const { data: actions = [], isLoading } = trpc.actions.list.useQuery();
  const { data: goals = [], refetch: refetchGoals } = trpc.goals.list.useQuery();
  const updateGoalMutation = trpc.goals.update.useMutation({
    onSuccess: () => { refetchGoals(); toast.success("Meta atualizada!"); },
    onError: () => toast.error("Erro ao atualizar meta"),
  });
  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>("");

  const handleGoalEdit = (key: string, current: number) => {
    setEditingGoal(key);
    setEditValue(String(current));
  };

  const handleGoalSave = (key: string) => {
    const val = parseInt(editValue, 10);
    if (!isNaN(val) && val >= 0) {
      updateGoalMutation.mutate({ key, current: val });
    }
    setEditingGoal(null);
  };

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
    { name: "Pendente",     value: pending,    color: CHART_COLORS.pending,     gradId: "sc0", gradFrom: "#E8922E", gradTo: "#9A5A18" },
    { name: "Em Progresso", value: inProgress, color: CHART_COLORS.in_progress, gradId: "sc1", gradFrom: "#60A5FA", gradTo: "#1D4ED8" },
    { name: "Concluído",    value: done,       color: CHART_COLORS.done,        gradId: "sc2", gradFrom: "#4ADE80", gradTo: "#15803D" },
    { name: "Bloqueado",    value: blocked,    color: CHART_COLORS.blocked,     gradId: "sc3", gradFrom: "#F87171", gradTo: "#B91C1C" },
  ].filter(s => s.value > 0);

  const criticalPending = actions.filter(a => a.priority === "critical" && a.status !== "done" && a.status !== "cancelled");

  // Urgent actions (≤7 days)
  const urgentActions = actions.filter(a => {
    if (a.status === "done" || a.status === "cancelled") return false;
    const parts = (a.endDate ?? a.startDate ?? "").trim().split(" ");
    if (parts.length < 2) return false;
    const MONTHS: Record<string, number> = { Jan: 0, Fev: 1, Mar: 2, Abr: 3, Mai: 4, Jun: 5, Jul: 6, Ago: 7, Set: 8, Out: 9, Nov: 10, Dez: 11 };
    const day = parseInt(parts[0], 10);
    const month = MONTHS[parts[1]];
    if (isNaN(day) || month === undefined) return false;
    const date = new Date(2026, month, day);
    const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return date >= today && date <= in7Days;
  });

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

      {/* Quick Actions Row */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/apresentacao">
          <Button className="flex items-center gap-2 text-sm font-semibold" style={{ background: "oklch(0.55 0.19 25 / 0.15)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.30)" }}>
            <Presentation className="h-4 w-4" /> Modo Apresentação
          </Button>
        </Link>
        <a href="/view" target="_blank" rel="noopener noreferrer">
          <Button className="flex items-center gap-2 text-sm font-semibold" style={{ background: "oklch(0.55 0.14 220 / 0.12)", color: "oklch(0.65 0.14 220)", border: "1px solid oklch(0.55 0.14 220 / 0.25)" }}>
            <Eye className="h-4 w-4" /> Modo Leitura
          </Button>
        </a>
        <Link href="/leads">
          <Button className="flex items-center gap-2 text-sm font-semibold" style={{ background: "oklch(0.55 0.14 155 / 0.12)", color: "oklch(0.65 0.14 155)", border: "1px solid oklch(0.55 0.14 155 / 0.25)" }}>
            <Flame className="h-4 w-4" /> Pipeline de Leads
          </Button>
        </Link>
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
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.025)' }} />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" radius={[4, 4, 0, 0]} opacity={0.9} />
              <Bar dataKey="in_progress" name="Em Progresso" fill="#3B82F6" radius={[4, 4, 0, 0]} opacity={0.9} />
              <Bar dataKey="pending" name="Pendente" fill="#C97B2A" radius={[4, 4, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart */}
        <div
          className="rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <p className="text-sm font-semibold mb-4" style={{ color: "oklch(0.75 0.008 255)" }}>
            Status Geral
          </p>
          <DashboardDonut data={statusCounts} total={total} />
        </div>
      </div>

      {/* Urgent Actions Panel */}
      {urgentActions.length > 0 && (
        <div
          className="mb-6 rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.55 0.19 25 / 0.30)", boxShadow: "0 0 30px oklch(0.55 0.19 25 / 0.04) inset" }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" style={{ color: "oklch(0.65 0.18 25)" }} />
              <p className="text-sm font-bold" style={{ color: "oklch(0.65 0.18 25)" }}>Atenção Necessária</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "oklch(0.55 0.19 25 / 0.15)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.25)" }}>
              {urgentActions.length} ação{urgentActions.length !== 1 ? "ões" : ""} urgente{urgentActions.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {urgentActions.slice(0, 6).map(a => {
              const parts = (a.endDate ?? a.startDate ?? "").trim().split(" ");
              const MONTHS: Record<string, number> = { Jan: 0, Fev: 1, Mar: 2, Abr: 3, Mai: 4, Jun: 5, Jul: 6, Ago: 7, Set: 8, Out: 9, Nov: 10, Dez: 11 };
              const date = parts.length >= 2 ? new Date(2026, MONTHS[parts[1]] ?? 0, parseInt(parts[0], 10)) : null;
              const daysLeft = date ? Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;
              return (
                <div key={a.id} className="p-3 rounded-xl" style={{ background: "oklch(0.14 0.012 255)", border: `1px solid ${daysLeft !== null && daysLeft <= 2 ? "oklch(0.55 0.19 25 / 0.40)" : "oklch(0.20 0.010 255)"}` }}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-tight" style={{ color: "oklch(0.85 0.008 255)" }}>{a.title}</p>
                    {daysLeft !== null && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: daysLeft <= 2 ? "oklch(0.55 0.19 25 / 0.15)" : "oklch(0.55 0.14 60 / 0.12)", color: daysLeft <= 2 ? "oklch(0.65 0.18 25)" : "oklch(0.70 0.14 60)" }}>
                        {daysLeft === 0 ? "Hoje" : `${daysLeft}d`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-1" style={{ color: "oklch(0.48 0.008 255)" }}>{a.endDate ?? a.startDate}{a.assignee ? ` · 👤 ${a.assignee}` : ""}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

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

        {/* Metas Editáveis */}
        <div
          className="rounded-2xl p-6"
          style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
        >
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>Metas da Campanha</p>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "oklch(0.55 0.19 25 / 0.10)", color: "oklch(0.60 0.16 25)", border: "1px solid oklch(0.55 0.19 25 / 0.20)" }}>Clique para editar</span>
          </div>
          <div className="space-y-4">
            {goals.map((goal) => {
              const currentVal = goal.current ?? 0;
              const pct = Math.min(100, Math.round((currentVal / goal.target) * 100));
              const color = GOAL_COLORS[goal.key] ?? "oklch(0.60 0.14 220)";
              const isEditing = editingGoal === goal.key;
              return (
                <div key={goal.key}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-medium" style={{ color: "oklch(0.78 0.008 255)" }}>{goal.label}</span>
                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') handleGoalSave(goal.key); if (e.key === 'Escape') setEditingGoal(null); }}
                            autoFocus
                            className="w-20 text-xs text-right rounded-lg px-2 py-1 outline-none"
                            style={{ background: "oklch(0.16 0.012 255)", border: "1px solid oklch(0.55 0.19 25 / 0.40)", color: "#f1f5f9" }}
                          />
                          <span className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>/ {goal.target.toLocaleString()} {goal.unit}</span>
                          <button onClick={() => handleGoalSave(goal.key)} className="text-xs px-2 py-0.5 rounded-lg" style={{ background: "oklch(0.55 0.19 25 / 0.20)", color: "oklch(0.65 0.16 25)" }}>✓</button>
                        </div>
                      ) : (
                        <button onClick={() => handleGoalEdit(goal.key, currentVal)} className="text-xs flex items-center gap-1 px-2 py-0.5 rounded-lg transition-all hover:opacity-80" style={{ background: "oklch(0.16 0.012 255)", color: "oklch(0.55 0.008 255)", border: "1px solid oklch(0.22 0.010 255)" }}>
                          <span style={{ color, fontWeight: 700 }}>{currentVal.toLocaleString()}</span>
                          <span>/ {goal.target.toLocaleString()} {goal.unit}</span>
                          <span style={{ fontSize: 9, opacity: 0.5 }}>✎</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.18 0.010 255)" }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  {pct >= 100 && <p className="text-xs mt-0.5" style={{ color: "oklch(0.65 0.14 155)" }}>✓ Meta atingida!</p>}
                </div>
              );
            })}
          </div>
          {goals.length === 0 && <p className="text-sm text-center py-6" style={{ color: "oklch(0.40 0.008 255)" }}>Carregando metas...</p>}
        </div>
      </div>
    </AppLayout>
  );
}
