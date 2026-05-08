import { Link, useLocation } from "wouter";
import { LayoutDashboard, ListChecks, Calendar, BarChart3, Activity, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const LOGO_DILETTA = "/manus-storage/logo-diletta_b127dd67.png";
const LOGO_COREFLOW = "/manus-storage/logo-coreflow_4426de0a.png";
const LOGO_LIA = "/manus-storage/logo-lia_70a603fc.png";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/acoes", label: "Ações", icon: ListChecks },
  { href: "/calendario", label: "Calendário", icon: Calendar },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/atividade", label: "Atividade", icon: Activity },
];

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border flex flex-col bg-sidebar">
        {/* Brand Header */}
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-3 mb-4">
            <img src={LOGO_DILETTA} alt="Diletta Solutions" className="h-8 w-auto object-contain" />
          </div>
          <div className="flex items-center gap-2 mt-3">
            <img src={LOGO_COREFLOW} alt="CoreFlow" className="h-5 w-auto object-contain opacity-80" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <img src={LOGO_LIA} alt="LIA" className="h-5 w-auto object-contain opacity-80" />
          </div>
        </div>

        {/* Campaign Badge */}
        <div className="px-5 py-4 border-b border-sidebar-border">
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
            <p className="text-xs font-bold text-primary uppercase tracking-wider">FebrabanTech 2026</p>
            <p className="text-xs text-muted-foreground mt-1">24-26 Agosto · Anhembi, SP</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer group",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3 w-3 opacity-70" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-xs text-muted-foreground text-center">
            © 2026 Diletta Solutions
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        {(title || subtitle) && (
          <header className="border-b border-border px-8 py-5 bg-card/50 backdrop-blur sticky top-0 z-40">
            <div>
              {title && <h1 className="text-2xl font-bold text-foreground">{title}</h1>}
              {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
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
