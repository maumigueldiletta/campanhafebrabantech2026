import { useState, useEffect, useCallback, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import {
  ChevronLeft, ChevronRight, X, Play, Pause, Maximize2,
  Target, CheckCircle2, Clock, AlertTriangle, TrendingUp, Users, Calendar
} from "lucide-react";

const LOGO_COREFLOW = "/manus-storage/logo-coreflow_4426de0a.png";
const LOGO_LIA = "/manus-storage/logo-lia_70a603fc.png";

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

// ─── Slide Components ────────────────────────────────────────────────────────

function SlideWrapper({ children, title, subtitle }: { children: React.ReactNode; title?: string; subtitle?: string }) {
  return (
    <div className="w-full h-full flex flex-col" style={{ background: "oklch(0.08 0.012 255)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-16 pt-12 pb-6" style={{ borderBottom: "1px solid oklch(0.15 0.010 255)" }}>
        <div className="flex items-center gap-6">
          <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-8 w-auto object-contain" style={{ filter: "brightness(0.95)" }} />
          <div className="w-px h-6" style={{ background: "oklch(0.25 0.008 255)" }} />
          <img src={LOGO_LIA} alt="LIA" className="h-6 w-auto object-contain" style={{ opacity: 0.85 }} />
        </div>
        {title && (
          <div className="text-right">
            <p className="text-2xl font-bold" style={{ color: "oklch(0.90 0.008 255)" }}>{title}</p>
            {subtitle && <p className="text-sm mt-0.5" style={{ color: "oklch(0.50 0.008 255)" }}>{subtitle}</p>}
          </div>
        )}
      </div>
      {/* Content */}
      <div className="flex-1 px-16 py-8 overflow-hidden">
        {children}
      </div>
      {/* Footer */}
      <div className="px-16 py-4 flex items-center justify-between" style={{ borderTop: "1px solid oklch(0.12 0.010 255)" }}>
        <p className="text-xs" style={{ color: "oklch(0.35 0.008 255)" }}>FebrabanTech 2026 · Diletta Solutions</p>
        <p className="text-xs" style={{ color: "oklch(0.35 0.008 255)" }}>{new Date().toLocaleDateString("pt-BR")}</p>
      </div>
    </div>
  );
}

function CoverSlide() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: "oklch(0.08 0.012 255)" }}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5" style={{ background: "radial-gradient(circle, oklch(0.55 0.19 25), transparent)", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-5" style={{ background: "radial-gradient(circle, oklch(0.55 0.14 280), transparent)", transform: "translate(-30%, 30%)" }} />
      </div>

      <div className="relative text-center">
        <div className="flex items-center justify-center gap-8 mb-12">
          <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-14 w-auto object-contain" />
          <div className="w-px h-12" style={{ background: "oklch(0.25 0.008 255)" }} />
          <img src={LOGO_LIA} alt="LIA" className="h-10 w-auto object-contain" />
        </div>
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm font-semibold"
          style={{ background: "oklch(0.55 0.19 25 / 0.12)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.25)" }}
        >
          <Calendar className="h-4 w-4" />
          FebrabanTech 2026 · 24–26 Agosto · Anhembi, SP
        </div>
        <h1 className="text-6xl font-black mb-4" style={{ color: "oklch(0.93 0.008 255)", lineHeight: 1.1 }}>
          Campanha de<br />
          <span style={{ color: "oklch(0.60 0.19 25)" }}>Lançamento</span>
        </h1>
        <p className="text-xl" style={{ color: "oklch(0.55 0.008 255)" }}>
          Status da Campanha · {new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
        </p>
      </div>
    </div>
  );
}

function KPISlide({ actions, goals }: { actions: any[]; goals: any[] }) {
  const stats = useMemo(() => {
    const total = actions.length;
    const done = actions.filter(a => a.status === "done").length;
    const inProgress = actions.filter(a => a.status === "in_progress").length;
    const blocked = actions.filter(a => a.status === "blocked").length;
    const pending = actions.filter(a => a.status === "pending").length;
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;

    const today = new Date();
    const in7Days = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const urgent = actions.filter(a => {
      if (a.status === "done" || a.status === "cancelled") return false;
      const date = parseDateStr(a.endDate ?? a.startDate);
      return date && date >= today && date <= in7Days;
    }).length;

    return { total, done, inProgress, blocked, pending, progress, urgent };
  }, [actions]);

  return (
    <SlideWrapper title="KPIs da Campanha" subtitle="Visão geral do progresso">
      <div className="grid grid-cols-4 gap-6 h-full items-center">
        {[
          { label: "Total de Ações", value: stats.total, sub: "planejadas", icon: <Target className="h-8 w-8" />, color: "oklch(0.65 0.14 220)" },
          { label: "Concluídas", value: stats.done, sub: `${stats.progress}% do total`, icon: <CheckCircle2 className="h-8 w-8" />, color: "oklch(0.65 0.14 155)" },
          { label: "Em Progresso", value: stats.inProgress, sub: "em andamento", icon: <TrendingUp className="h-8 w-8" />, color: "oklch(0.65 0.14 60)" },
          { label: "Urgentes", value: stats.urgent, sub: "vencem em ≤7 dias", icon: <AlertTriangle className="h-8 w-8" />, color: "oklch(0.65 0.18 25)" },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-3xl p-8 flex flex-col items-center text-center" style={{ background: "oklch(0.12 0.012 255)", border: `1px solid ${kpi.color}25` }}>
            <div className="mb-4" style={{ color: kpi.color }}>{kpi.icon}</div>
            <p className="text-6xl font-black mb-2" style={{ color: "oklch(0.92 0.008 255)" }}>{kpi.value}</p>
            <p className="text-lg font-semibold mb-1" style={{ color: "oklch(0.75 0.008 255)" }}>{kpi.label}</p>
            <p className="text-sm" style={{ color: "oklch(0.45 0.008 255)" }}>{kpi.sub}</p>
          </div>
        ))}
      </div>
    </SlideWrapper>
  );
}

function ProgressSlide({ actions }: { actions: any[] }) {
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

  const maxTotal = Math.max(...monthData.map(m => m.total), 1);

  return (
    <SlideWrapper title="Progresso por Mês" subtitle="Distribuição de ações ao longo da campanha">
      <div className="flex flex-col gap-6 justify-center h-full">
        {monthData.map(m => (
          <div key={m.month} className="flex items-center gap-6">
            <div className="w-24 text-right">
              <p className="text-lg font-bold" style={{ color: "oklch(0.80 0.008 255)" }}>{m.month}</p>
              <p className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>{m.done}/{m.total}</p>
            </div>
            <div className="flex-1 relative h-10 rounded-full overflow-hidden" style={{ background: "oklch(0.15 0.010 255)" }}>
              {/* Done bar */}
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all"
                style={{
                  width: `${(m.done / maxTotal) * 100}%`,
                  background: "linear-gradient(90deg, oklch(0.55 0.14 155), oklch(0.65 0.14 155))",
                }}
              />
              {/* In progress bar */}
              <div
                className="absolute inset-y-0 rounded-full transition-all"
                style={{
                  left: `${(m.done / maxTotal) * 100}%`,
                  width: `${(m.inProgress / maxTotal) * 100}%`,
                  background: "linear-gradient(90deg, oklch(0.55 0.14 60), oklch(0.65 0.14 60))",
                }}
              />
            </div>
            <div className="w-16 text-center">
              <p className="text-xl font-black" style={{ color: m.pct === 100 ? "oklch(0.65 0.14 155)" : "oklch(0.80 0.008 255)" }}>{m.pct}%</p>
            </div>
          </div>
        ))}
        {/* Legend */}
        <div className="flex items-center gap-6 mt-2">
          {[
            { color: "oklch(0.65 0.14 155)", label: "Concluído" },
            { color: "oklch(0.65 0.14 60)", label: "Em Progresso" },
            { color: "oklch(0.25 0.010 255)", label: "Pendente" },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ background: l.color }} />
              <span className="text-sm" style={{ color: "oklch(0.55 0.008 255)" }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </SlideWrapper>
  );
}

function UrgentActionsSlide({ actions }: { actions: any[] }) {
  const urgent = useMemo(() => {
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
      .slice(0, 6);
  }, [actions]);

  const STATUS_COLORS: Record<string, string> = {
    pending: "oklch(0.55 0.008 255)", in_progress: "oklch(0.65 0.14 220)", blocked: "oklch(0.60 0.16 25)",
  };
  const STATUS_LABELS: Record<string, string> = {
    pending: "Pendente", in_progress: "Em Progresso", blocked: "Bloqueado",
  };

  return (
    <SlideWrapper title="Atenção Necessária" subtitle="Ações vencendo nos próximos 14 dias">
      {urgent.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <CheckCircle2 className="h-20 w-20" style={{ color: "oklch(0.65 0.14 155)" }} />
          <p className="text-2xl font-bold" style={{ color: "oklch(0.75 0.008 255)" }}>Tudo em dia!</p>
          <p className="text-lg" style={{ color: "oklch(0.45 0.008 255)" }}>Nenhuma ação urgente nos próximos 14 dias</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 h-full items-start content-start">
          {urgent.map(a => {
            const date = parseDateStr(a.endDate ?? a.startDate);
            const today = new Date();
            const daysLeft = date ? Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;
            return (
              <div key={a.id} className="p-5 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: `1px solid ${daysLeft !== null && daysLeft <= 3 ? "oklch(0.55 0.19 25 / 0.40)" : "oklch(0.18 0.010 255)"}` }}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-base leading-tight" style={{ color: "oklch(0.88 0.008 255)" }}>{a.title}</h3>
                  {daysLeft !== null && (
                    <span
                      className="text-sm font-bold px-3 py-1 rounded-full flex-shrink-0"
                      style={{
                        background: daysLeft <= 3 ? "oklch(0.55 0.19 25 / 0.15)" : "oklch(0.55 0.14 60 / 0.12)",
                        color: daysLeft <= 3 ? "oklch(0.65 0.18 25)" : "oklch(0.70 0.14 60)",
                      }}
                    >
                      {daysLeft === 0 ? "Hoje" : `${daysLeft}d`}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm" style={{ color: "oklch(0.50 0.008 255)" }}>{a.endDate ?? a.startDate}</span>
                  <span style={{ color: "oklch(0.30 0.008 255)" }}>·</span>
                  <span className="text-sm" style={{ color: STATUS_COLORS[a.status] ?? "oklch(0.50 0.008 255)" }}>
                    {STATUS_LABELS[a.status] ?? a.status}
                  </span>
                  {a.assignee && (
                    <>
                      <span style={{ color: "oklch(0.30 0.008 255)" }}>·</span>
                      <span className="text-sm" style={{ color: "oklch(0.50 0.008 255)" }}>👤 {a.assignee}</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SlideWrapper>
  );
}

function GoalsSlide({ goals }: { goals: any[] }) {
  return (
    <SlideWrapper title="Metas da Campanha" subtitle="FebrabanTech 2026 · Objetivos">
      <div className="grid grid-cols-2 gap-5 h-full items-center">
        {goals.slice(0, 6).map(goal => {
          const pct = Math.min(100, goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0);
          return (
            <div key={goal.id} className="p-5 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-base" style={{ color: "oklch(0.82 0.008 255)" }}>{goal.label}</p>
                <span className="text-sm font-bold" style={{ color: pct >= 100 ? "oklch(0.65 0.14 155)" : "oklch(0.65 0.18 25)" }}>{pct}%</span>
              </div>
              <div className="flex items-end gap-3 mb-3">
                <p className="text-4xl font-black" style={{ color: "oklch(0.90 0.008 255)" }}>{goal.current.toLocaleString("pt-BR")}</p>
                <p className="text-lg mb-1" style={{ color: "oklch(0.45 0.008 255)" }}>/ {goal.target.toLocaleString("pt-BR")} {goal.unit}</p>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "oklch(0.18 0.010 255)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: pct >= 100
                      ? "linear-gradient(90deg, oklch(0.55 0.14 155), oklch(0.65 0.14 155))"
                      : "linear-gradient(90deg, oklch(0.55 0.19 25), oklch(0.65 0.18 25))",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </SlideWrapper>
  );
}

function ByChannelSlide({ actions }: { actions: any[] }) {
  const channelData = useMemo(() => {
    const map: Record<string, { total: number; done: number }> = {};
    actions.forEach(a => {
      if (!map[a.channel]) map[a.channel] = { total: 0, done: 0 };
      map[a.channel].total++;
      if (a.status === "done") map[a.channel].done++;
    });
    return Object.entries(map)
      .map(([channel, data]) => ({ channel, ...data, pct: Math.round((data.done / data.total) * 100) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [actions]);

  const maxTotal = Math.max(...channelData.map(c => c.total), 1);

  return (
    <SlideWrapper title="Ações por Canal" subtitle="Distribuição e progresso por canal de marketing">
      <div className="flex flex-col gap-4 justify-center h-full">
        {channelData.map(c => (
          <div key={c.channel} className="flex items-center gap-5">
            <div className="w-52 text-right">
              <p className="text-base font-medium truncate" style={{ color: "oklch(0.78 0.008 255)" }}>{c.channel}</p>
            </div>
            <div className="flex-1 relative h-8 rounded-full overflow-hidden" style={{ background: "oklch(0.15 0.010 255)" }}>
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: `${(c.done / maxTotal) * 100}%`,
                  background: "linear-gradient(90deg, oklch(0.55 0.14 155), oklch(0.65 0.14 155))",
                }}
              />
              <div
                className="absolute inset-y-0 rounded-full"
                style={{
                  left: `${(c.done / maxTotal) * 100}%`,
                  width: `${((c.total - c.done) / maxTotal) * 100}%`,
                  background: "oklch(0.22 0.010 255)",
                }}
              />
            </div>
            <div className="w-24 flex items-center gap-2">
              <span className="text-base font-bold" style={{ color: "oklch(0.85 0.008 255)" }}>{c.total}</span>
              <span className="text-sm" style={{ color: "oklch(0.45 0.008 255)" }}>({c.pct}%)</span>
            </div>
          </div>
        ))}
      </div>
    </SlideWrapper>
  );
}

function ClosingSlide() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: "oklch(0.08 0.012 255)" }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] rounded-full opacity-5" style={{ background: "radial-gradient(circle, oklch(0.55 0.19 25), transparent)", transform: "translate(-50%, -50%)" }} />
      </div>
      <div className="relative text-center">
        <div
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8 text-base font-semibold"
          style={{ background: "oklch(0.55 0.19 25 / 0.12)", color: "oklch(0.65 0.18 25)", border: "1px solid oklch(0.55 0.19 25 / 0.25)" }}
        >
          <Target className="h-5 w-5" />
          Rumo à FebrabanTech 2026
        </div>
        <h2 className="text-5xl font-black mb-6" style={{ color: "oklch(0.90 0.008 255)" }}>
          Obrigado!
        </h2>
        <p className="text-xl mb-10" style={{ color: "oklch(0.55 0.008 255)" }}>
          Diletta Solutions · CoreFlow & LIA
        </p>
        <div className="flex items-center justify-center gap-8">
          <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-10 w-auto object-contain" />
          <div className="w-px h-8" style={{ background: "oklch(0.25 0.008 255)" }} />
          <img src={LOGO_LIA} alt="LIA" className="h-8 w-auto object-contain" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Presentation Component ─────────────────────────────────────────────

export default function PresentationMode() {
  const [, navigate] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const SLIDE_DURATION = 8000; // 8 seconds per slide

  const { data: actions = [] } = trpc.actions.list.useQuery();
  const { data: goals = [] } = trpc.goals.list.useQuery();

  const slides = useMemo(() => [
    { id: "cover",   label: "Capa",                component: <CoverSlide /> },
    { id: "kpis",    label: "KPIs",                component: <KPISlide actions={actions} goals={goals} /> },
    { id: "progress",label: "Progresso por Mês",   component: <ProgressSlide actions={actions} /> },
    { id: "urgent",  label: "Atenção Necessária",  component: <UrgentActionsSlide actions={actions} /> },
    { id: "goals",   label: "Metas",               component: <GoalsSlide goals={goals} /> },
    { id: "channels",label: "Por Canal",           component: <ByChannelSlide actions={actions} /> },
    { id: "closing", label: "Encerramento",        component: <ClosingSlide /> },
  ], [actions, goals]);

  const totalSlides = slides.length;

  const goNext = useCallback(() => setCurrentSlide(s => (s + 1) % totalSlides), [totalSlides]);
  const goPrev = useCallback(() => setCurrentSlide(s => (s - 1 + totalSlides) % totalSlides), [totalSlides]);

  // Auto-advance
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(goNext, SLIDE_DURATION);
    return () => clearTimeout(timer);
  }, [currentSlide, isPlaying, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
      if (e.key === "Escape") navigate("/");
      if (e.key === "p" || e.key === "P") setIsPlaying(p => !p);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev, navigate]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: "oklch(0.08 0.012 255)" }}
    >
      {/* Slide Content */}
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0">
          {currentSlideData.component}
        </div>
      </div>

      {/* Controls Bar */}
      <div
        className="flex items-center justify-between px-8 py-3 gap-4"
        style={{ background: "oklch(0.06 0.010 255)", borderTop: "1px solid oklch(0.14 0.010 255)" }}
      >
        {/* Left: slide info */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-semibold" style={{ color: "oklch(0.65 0.18 25)" }}>
            {currentSlide + 1} / {totalSlides}
          </span>
          <span className="text-sm truncate" style={{ color: "oklch(0.55 0.008 255)" }}>
            {currentSlideData.label}
          </span>
        </div>

        {/* Center: slide dots */}
        <div className="flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(i)}
              className="rounded-full transition-all"
              style={{
                width: i === currentSlide ? 24 : 8,
                height: 8,
                background: i === currentSlide ? "oklch(0.55 0.19 25)" : "oklch(0.25 0.010 255)",
              }}
            />
          ))}
        </div>

        {/* Right: controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={goPrev}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "oklch(0.14 0.010 255)", color: "oklch(0.65 0.008 255)" }}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => setIsPlaying(p => !p)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "oklch(0.14 0.010 255)", color: isPlaying ? "oklch(0.65 0.18 25)" : "oklch(0.65 0.008 255)" }}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            onClick={goNext}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "oklch(0.14 0.010 255)", color: "oklch(0.65 0.008 255)" }}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "oklch(0.14 0.010 255)", color: "oklch(0.65 0.008 255)" }}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "oklch(0.14 0.010 255)", color: "oklch(0.65 0.008 255)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {isPlaying && (
        <div className="h-0.5" style={{ background: "oklch(0.15 0.010 255)" }}>
          <div
            className="h-full"
            style={{
              background: "oklch(0.55 0.19 25)",
              animation: `slide-progress ${SLIDE_DURATION}ms linear`,
              animationPlayState: "running",
            }}
          />
        </div>
      )}

      <style>{`
        @keyframes slide-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
