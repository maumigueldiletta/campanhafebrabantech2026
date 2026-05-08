import { Link, useLocation } from "wouter";
import { LayoutDashboard, ListChecks, Calendar, BarChart3, Activity, ChevronRight, Zap, Star, Kanban } from "lucide-react";
import { cn } from "@/lib/utils";

const LOGO_COREFLOW = "/manus-storage/logo-coreflow_4426de0a.png";
const LOGO_LIA = "/manus-storage/logo-lia_70a603fc.png";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  highlight?: boolean;
}

const navItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, description: "Visão geral" },
  { href: "/acoes", label: "Ações", icon: ListChecks, description: "Gestão de tarefas" },
  { href: "/calendario", label: "Calendário", icon: Calendar, description: "Timeline visual" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, description: "Métricas" },
  { href: "/atividade", label: "Atividade", icon: Activity, description: "Histórico" },
  { href: "/kanban", label: "Kanban", icon: Kanban, description: "Quadro visual" },
  { href: "/febrabantech", label: "FebrabanTech 2026", icon: Star, description: "Feira", highlight: true },
];

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const [location] = useLocation();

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

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            const isHighlight = item.highlight;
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
                  {isActive && (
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
