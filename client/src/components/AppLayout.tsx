import { Link, useLocation } from "wouter";
import { LayoutDashboard, ListChecks, Calendar, BarChart3, Activity, ChevronRight, Zap, Star, Kanban, Users, Bell, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { useMemo } from "react";

const LOGO_COREFLOW = "/manus-storage/logo-coreflow_4426de0a.png";
const LOGO_LIA = "/manus-storage/logo-lia_70a603fc.png";

// Helper: parse "DD Mmm" date strings into a comparable Date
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

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  highlight?: boolean;
  badgeKey?: string;
}

const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, description: "Visão geral" },
  { href: "/acoes", label: "Ações", icon: ListChecks, description: "Gestão de tarefas", badgeKey: "urgentActions" },
  { href: "/calendario", label: "Calendário", icon: Calendar, description: "Timeline visual" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, description: "Métricas" },
  { href: "/atividade", label: "Atividade", icon: Activity, description: "Histórico" },
  { href: "/kanban", label: "Kanban", icon: Kanban, description: "Quadro visual" },
  { href: "/leads", label: "Pipeline de Leads", icon: Users, description: "CRM da feira" },
  { href: "/febrabantech", label: "FebrabanTech 2026", icon: Star, description: "Feira", highlight: true },
  { href: "/apresentacao", label: "Modo Apresentação", icon: Presentation, description: "Slideshow fullscreen" },
];

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const [location] = useLocation();
  const { data: actions = [] } = trpc.actions.list.useQuery();

  // Calculate urgent actions (due within 7 days and not done/cancelled)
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

  return (
    <div className="min-h-screen flex bg-background relative">
      {/* Sidebar */}
      <aside
        className="w-60 flex-shrink-0 flex flex-col relative z-10"
        style={{
          background: "oklch(0.10 0.014 255)",
          borderRight: "1px solid oklch(0.17 0.010 255)",
        }}
      >
        {/* Brand Header */}
        <div className="px-5 pt-7 pb-6" style={{ borderBottom: "1px solid oklch(0.17 0.010 255)" }}>
          {/* CoreFlow logo */}
          <div className="mb-4">
            <img
              src={LOGO_COREFLOW}
              alt="CoreFlow"
              className="h-7 w-auto object-contain object-left"
              style={{ filter: "brightness(0.95)" }}
            />
          </div>
          {/* LIA logo */}
          <div>
            <img
              src={LOGO_LIA}
              alt="LIA"
              className="h-6 w-auto object-contain object-left"
              style={{ filter: "brightness(0.90) saturate(0.9)", opacity: 0.85 }}
            />
          </div>
        </div>

        {/* Campaign Badge */}
        <div className="px-4 py-4" style={{ borderBottom: "1px solid oklch(0.17 0.010 255)" }}>
          <div
            className="rounded-xl px-3 py-2.5"
            style={{
              background: "oklch(0.55 0.19 25 / 0.08)",
              border: "1px solid oklch(0.55 0.19 25 / 0.18)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Zap className="h-3 w-3 text-primary flex-shrink-0" />
              <p className="text-xs font-semibold text-primary tracking-wide uppercase">FebrabanTech 2026</p>
            </div>
            <p className="text-xs pl-5" style={{ color: "oklch(0.55 0.008 255)" }}>
              24–26 Ago · Anhembi, SP
            </p>
          </div>
        </div>

        {/* Urgent Alert Banner */}
        {urgentCount > 0 && (
          <div className="px-4 py-3" style={{ borderBottom: "1px solid oklch(0.17 0.010 255)" }}>
            <Link href="/acoes">
              <div
                className="rounded-xl px-3 py-2.5 flex items-center gap-2.5 cursor-pointer"
                style={{
                  background: "oklch(0.55 0.19 25 / 0.10)",
                  border: "1px solid oklch(0.55 0.19 25 / 0.30)",
                  animation: "pulse-border 2s ease-in-out infinite",
                }}
              >
                <Bell className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "oklch(0.65 0.18 25)" }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold" style={{ color: "oklch(0.65 0.18 25)" }}>
                    {urgentCount} ação{urgentCount > 1 ? "ões" : ""} urgente{urgentCount > 1 ? "s" : ""}
                  </p>
                  <p className="text-xs" style={{ color: "oklch(0.45 0.008 255)" }}>
                    Vence em ≤7 dias
                  </p>
                </div>
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                  style={{ background: "oklch(0.55 0.19 25)", color: "white" }}
                >
                  {urgentCount}
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            const isHighlight = item.highlight;
            const showBadge = item.badgeKey === "urgentActions" && urgentCount > 0;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer group",
                    isActive ? "text-foreground" : "hover:bg-sidebar-accent"
                  )}
                  style={isActive ? {
                    background: isHighlight ? "oklch(0.55 0.19 25 / 0.18)" : "oklch(0.55 0.19 25 / 0.12)",
                    border: "1px solid oklch(0.55 0.19 25 / 0.25)",
                  } : isHighlight ? {
                    background: "oklch(0.55 0.19 25 / 0.06)",
                    border: "1px solid oklch(0.55 0.19 25 / 0.14)",
                  } : {
                    border: "1px solid transparent",
                  }}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 flex-shrink-0 transition-colors",
                      isActive || isHighlight ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1 font-medium text-xs",
                      isActive ? "text-foreground" : isHighlight ? "text-primary/80" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                  {showBadge && (
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: "oklch(0.55 0.19 25)", color: "white", fontSize: "9px" }}
                    >
                      {urgentCount}
                    </span>
                  )}
                  {isActive && !showBadge && (
                    <ChevronRight className="h-3 w-3 text-primary opacity-60" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4" style={{ borderTop: "1px solid oklch(0.17 0.010 255)" }}>
          <p className="text-xs" style={{ color: "oklch(0.38 0.006 255)" }}>
            © 2026 Diletta Solutions
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Top Bar */}
        {(title || subtitle) && (
          <header
            className="px-8 py-5 sticky top-0 z-40"
            style={{
              background: "oklch(0.09 0.012 255 / 0.85)",
              backdropFilter: "blur(12px)",
              borderBottom: "1px solid oklch(0.17 0.010 255)",
            }}
          >
            <div>
              {title && (
                <h1 className="text-xl font-semibold tracking-tight" style={{ color: "oklch(0.93 0.008 255)" }}>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-sm mt-0.5" style={{ color: "oklch(0.50 0.008 255)" }}>
                  {subtitle}
                </p>
              )}
            </div>
          </header>
        )}

        {/* Page Content */}
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
