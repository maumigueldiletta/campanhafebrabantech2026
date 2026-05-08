import { useState, useMemo, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Lock, TrendingUp, CheckCircle2, Clock, AlertTriangle, Target, Users, BarChart3 } from "lucide-react";

const LOGO_COREFLOW = "/manus-storage/logo-coreflow_4426de0a.png";
const LOGO_LIA = "/manus-storage/logo-lia_70a603fc.png";
const SESSION_KEY = "febrabantech_read_access";

const MONTHS: Record<string, number> = {
  Jan: 0, Fev: 1, Mar: 2, Abr: 3, Mai: 4, Jun: 5,
  Jul: 6, Ago: 7, Set: 8, Out: 9, Nov: 10, Dez: 11,
};

function parseDateStr(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.trim().split(" ");
  if (parts.length < 2) return null;
  const day = parseInt(parts[0], 10);
  const month = MONTHS[parts[1]];
  if (isNaN(day) || month === undefined) return null;
  return new Date(2026, month, day);
}

// ─── Password Gate ────────────────────────────────────────────────────────────

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const verifyMutation = trpc.settings.verifyReadPassword.useMutation({
    onSuccess: (data) => {
      if (data.valid) {
        sessionStorage.setItem(SESSION_KEY, "true");
        onUnlock();
      } else {
        setError("Senha incorreta. Tente novamente.");
        setPassword("");
      }
    },
    onError: () => {
      setError("Erro ao verificar senha. Tente novamente.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setError("");
    verifyMutation.mutate({ password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "oklch(0.08 0.012 255)" }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5" style={{ background: "radial-gradient(circle, oklch(0.55 0.19 25), transparent)", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-5" style={{ background: "radial-gradient(circle, oklch(0.55 0.14 280), transparent)", transform: "translate(-30%, 30%)" }} />
      </div>

      <div className="relative w-full max-w-md mx-4">
        {/* Card */}
        <div className="rounded-3xl p-10" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          {/* Logos */}
          <div className="flex items-center justify-center gap-6 mb-8">
            <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-8 w-auto object-contain" />
            <div className="w-px h-6" style={{ background: "oklch(0.25 0.008 255)" }} />
            <img src={LOGO_LIA} alt="LIA" className="h-6 w-auto object-contain" />
          </div>

          {/* Lock icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "oklch(0.55 0.19 25 / 0.12)", border: "1px solid oklch(0.55 0.19 25 / 0.25)" }}>
              <Lock className="h-7 w-7" style={{ color: "oklch(0.65 0.18 25)" }} />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center mb-2" style={{ color: "oklch(0.90 0.008 255)" }}>
            Modo Leitura
          </h1>
          <p className="text-sm text-center mb-8" style={{ color: "oklch(0.50 0.008 255)" }}>
            Campanha FebrabanTech 2026 · Diletta Solutions
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block" style={{ color: "oklch(0.70 0.008 255)" }}>
                Senha de acesso
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Digite a senha..."
                  className="bg-secondary border-border pr-10 text-base"
                  style={{ height: 48 }}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "oklch(0.45 0.008 255)" }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p className="text-xs mt-2" style={{ color: "oklch(0.65 0.18 25)" }}>{error}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-base font-semibold"
              style={{ height: 48 }}
              disabled={verifyMutation.isPending || !password.trim()}
            >
              {verifyMutation.isPending ? "Verificando..." : "Acessar Dashboard"}
            </Button>
          </form>

          <p className="text-xs text-center mt-6" style={{ color: "oklch(0.38 0.008 255)" }}>
            Acesso somente leitura · Nenhuma alteração é possível
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Read-Only Dashboard ──────────────────────────────────────────────────────

function StatCard({ label, value, sub, icon, color }: { label: string; value: string | number; sub?: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
      <div className="flex items-center gap-2 mb-3" style={{ color }}>
        {icon}
        <span className="text-xs font-medium" style={{ color: "oklch(0.50 0.008 255)" }}>{label}</span>
      </div>
      <p className="text-3xl font-black mb-1" style={{ color: "oklch(0.90 0.008 255)" }}>{value}</p>
      {sub && <p className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>{sub}</p>}
    </div>
  );
}

function ReadOnlyDashboard() {
  const { data: actions = [] } = trpc.actions.list.useQuery();
  const { data: goals = [] } = trpc.goals.list.useQuery();
  const { data: leads = [] } = trpc.leads.list.useQuery();

  const stats = useMemo(() => {
    const total = actions.length;
    const done = actions.filter(a => a.status === "done").length;
    const inProgress = actions.filter(a => a.status === "in_progress").length;
    const blocked = actions.filter(a => a.status === "blocked").length;
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;

    const today = new Date();
    const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const urgent = actions.filter(a => {
      if (a.status === "done" || a.status === "cancelled") return false;
      const date = parseDateStr(a.endDate ?? a.startDate);
      return date && date >= today && date <= in7Days;
    }).length;

    return { total, done, inProgress, blocked, progress, urgent };
  }, [actions]);

  const monthData = useMemo(() => {
    const months = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];
    return months.map(month => {
      const monthActions = actions.filter(a => a.month === month);
      const done = monthActions.filter(a => a.status === "done").length;
      const inProgress = monthActions.filter(a => a.status === "in_progress").length;
      const total = monthActions.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return { month, total, done, inProgress, pct };
    });
  }, [actions]);

  const upcomingActions = useMemo(() => {
    const today = new Date();
    const in14Days = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
    return actions
      .filter(a => {
        if (a.status === "done" || a.status === "cancelled") return false;
        const date = parseDateStr(a.endDate ?? a.startDate);
        return date && date >= today && date <= in14Days;
      })
      .sort((a, b) => {
        const da = parseDateStr(a.endDate ?? a.startDate);
        const db = parseDateStr(b.endDate ?? b.startDate);
        return (da?.getTime() ?? 0) - (db?.getTime() ?? 0);
      })
      .slice(0, 8);
  }, [actions]);

  const STATUS_LABELS: Record<string, string> = {
    pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado",
  };
  const STATUS_COLORS: Record<string, string> = {
    pending: "oklch(0.55 0.008 255)", in_progress: "oklch(0.65 0.14 220)", done: "oklch(0.65 0.14 155)", blocked: "oklch(0.60 0.16 25)", cancelled: "oklch(0.40 0.008 255)",
  };

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.08 0.012 255)" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 px-8 py-4 flex items-center justify-between"
        style={{ background: "oklch(0.09 0.012 255 / 0.90)", backdropFilter: "blur(12px)", borderBottom: "1px solid oklch(0.15 0.010 255)" }}
      >
        <div className="flex items-center gap-6">
          <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-7 w-auto object-contain" />
          <div className="w-px h-5" style={{ background: "oklch(0.22 0.008 255)" }} />
          <img src={LOGO_LIA} alt="LIA" className="h-5 w-auto object-contain" style={{ opacity: 0.85 }} />
        </div>
        <div className="text-center">
          <h1 className="text-base font-bold" style={{ color: "oklch(0.88 0.008 255)" }}>Campanha FebrabanTech 2026</h1>
          <p className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>Modo Leitura · Atualizado em {new Date().toLocaleDateString("pt-BR")}</p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: "oklch(0.55 0.19 25 / 0.10)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.20)" }}
        >
          <Eye className="h-3 w-3" /> Somente Leitura
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total de Ações" value={stats.total} sub="planejadas" icon={<Target className="h-4 w-4" />} color="oklch(0.65 0.14 220)" />
          <StatCard label="Concluídas" value={`${stats.done} (${stats.progress}%)`} sub="do total" icon={<CheckCircle2 className="h-4 w-4" />} color="oklch(0.65 0.14 155)" />
          <StatCard label="Em Progresso" value={stats.inProgress} sub="em andamento" icon={<TrendingUp className="h-4 w-4" />} color="oklch(0.65 0.14 60)" />
          <StatCard label="Urgentes" value={stats.urgent} sub="vencem em ≤7 dias" icon={<AlertTriangle className="h-4 w-4" />} color="oklch(0.65 0.18 25)" />
        </div>

        {/* Progress by Month */}
        <div className="rounded-2xl p-6" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h2 className="text-lg font-bold mb-5" style={{ color: "oklch(0.88 0.008 255)" }}>Progresso por Mês</h2>
          <div className="space-y-4">
            {monthData.map(m => (
              <div key={m.month} className="flex items-center gap-4">
                <div className="w-20 text-right">
                  <p className="text-sm font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>{m.month}</p>
                  <p className="text-xs" style={{ color: "oklch(0.40 0.008 255)" }}>{m.done}/{m.total}</p>
                </div>
                <div className="flex-1 h-6 rounded-full overflow-hidden" style={{ background: "oklch(0.16 0.010 255)" }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${m.total > 0 ? (m.done / m.total) * 100 : 0}%`,
                      background: "linear-gradient(90deg, oklch(0.50 0.14 155), oklch(0.65 0.14 155))",
                    }}
                  />
                </div>
                <div className="w-12 text-right">
                  <span className="text-sm font-bold" style={{ color: m.pct === 100 ? "oklch(0.65 0.14 155)" : "oklch(0.75 0.008 255)" }}>{m.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Goals */}
        <div className="rounded-2xl p-6" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h2 className="text-lg font-bold mb-5" style={{ color: "oklch(0.88 0.008 255)" }}>Metas da Campanha</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(goals as any[]).map(goal => {
              const pct = Math.min(100, goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0);
              return (
                <div key={goal.id} className="p-4 rounded-xl" style={{ background: "oklch(0.10 0.010 255)", border: "1px solid oklch(0.16 0.010 255)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold" style={{ color: "oklch(0.78 0.008 255)" }}>{goal.label}</p>
                    <span className="text-xs font-bold" style={{ color: pct >= 100 ? "oklch(0.65 0.14 155)" : "oklch(0.65 0.18 25)" }}>{pct}%</span>
                  </div>
                  <p className="text-xl font-black mb-2" style={{ color: "oklch(0.90 0.008 255)" }}>
                    {goal.current.toLocaleString("pt-BR")}
                    <span className="text-sm font-normal ml-1" style={{ color: "oklch(0.45 0.008 255)" }}>/ {goal.target.toLocaleString("pt-BR")} {goal.unit}</span>
                  </p>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.18 0.010 255)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: pct >= 100 ? "oklch(0.65 0.14 155)" : "oklch(0.55 0.19 25)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Actions */}
        <div className="rounded-2xl p-6" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h2 className="text-lg font-bold mb-5" style={{ color: "oklch(0.88 0.008 255)" }}>
            Próximas Ações <span className="text-sm font-normal ml-2" style={{ color: "oklch(0.48 0.008 255)" }}>— 14 dias</span>
          </h2>
          {upcomingActions.length === 0 ? (
            <p className="text-sm" style={{ color: "oklch(0.45 0.008 255)" }}>Nenhuma ação urgente nos próximos 14 dias.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {upcomingActions.map(a => {
                const date = parseDateStr(a.endDate ?? a.startDate);
                const today = new Date();
                const daysLeft = date ? Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;
                return (
                  <div key={a.id} className="p-4 rounded-xl" style={{ background: "oklch(0.10 0.010 255)", border: `1px solid ${daysLeft !== null && daysLeft <= 3 ? "oklch(0.55 0.19 25 / 0.30)" : "oklch(0.16 0.010 255)"}` }}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold leading-tight" style={{ color: "oklch(0.85 0.008 255)" }}>{a.title}</h3>
                      {daysLeft !== null && (
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{
                            background: daysLeft <= 3 ? "oklch(0.55 0.19 25 / 0.15)" : "oklch(0.55 0.14 60 / 0.12)",
                            color: daysLeft <= 3 ? "oklch(0.65 0.18 25)" : "oklch(0.70 0.14 60)",
                          }}
                        >
                          {daysLeft === 0 ? "Hoje" : `${daysLeft}d`}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>{a.endDate ?? a.startDate}</span>
                      <span style={{ color: "oklch(0.30 0.008 255)" }}>·</span>
                      <span className="text-xs" style={{ color: STATUS_COLORS[a.status] ?? "oklch(0.48 0.008 255)" }}>
                        {STATUS_LABELS[a.status] ?? a.status}
                      </span>
                      {a.assignee && (
                        <>
                          <span style={{ color: "oklch(0.30 0.008 255)" }}>·</span>
                          <span className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>👤 {a.assignee}</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leads summary */}
        <div className="rounded-2xl p-6" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h2 className="text-lg font-bold mb-5" style={{ color: "oklch(0.88 0.008 255)" }}>Pipeline de Leads</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total de Leads", value: (leads as any[]).length, color: "oklch(0.65 0.14 220)" },
              { label: "Leads Quentes", value: (leads as any[]).filter(l => l.temperature === "hot").length, color: "oklch(0.65 0.18 25)" },
              { label: "Demos Agendadas", value: (leads as any[]).filter(l => l.status === "demo_scheduled").length, color: "oklch(0.65 0.14 60)" },
              { label: "Fechados", value: (leads as any[]).filter(l => l.status === "closed_won").length, color: "oklch(0.65 0.14 155)" },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-xl text-center" style={{ background: "oklch(0.10 0.010 255)", border: "1px solid oklch(0.16 0.010 255)" }}>
                <p className="text-3xl font-black mb-1" style={{ color: "oklch(0.90 0.008 255)" }}>{s.value}</p>
                <p className="text-xs" style={{ color: "oklch(0.48 0.008 255)" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-4">
          <p className="text-xs" style={{ color: "oklch(0.35 0.008 255)" }}>
            © 2026 Diletta Solutions · Campanha FebrabanTech 2026 · Acesso somente leitura
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ReadOnlyView() {
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    // Check if already authenticated in this session
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored === "true") setIsUnlocked(true);
  }, []);

  if (!isUnlocked) {
    return <PasswordGate onUnlock={() => setIsUnlocked(true)} />;
  }

  return <ReadOnlyDashboard />;
}
