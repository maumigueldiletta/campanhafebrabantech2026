import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Activity, CheckCircle2, MessageSquare, Plus, Pencil, Trash2, Database } from "lucide-react";

const EVENT_CONFIG: Record<string, { icon: React.ReactNode; bg: string; border: string; dot: string }> = {
  action_created: {
    icon: <Plus className="h-3.5 w-3.5" style={{ color: "oklch(0.65 0.14 155)" }} />,
    bg: "oklch(0.65 0.14 155 / 0.08)",
    border: "oklch(0.65 0.14 155 / 0.20)",
    dot: "oklch(0.65 0.14 155)",
  },
  action_updated: {
    icon: <Pencil className="h-3.5 w-3.5" style={{ color: "oklch(0.60 0.14 220)" }} />,
    bg: "oklch(0.60 0.14 220 / 0.08)",
    border: "oklch(0.60 0.14 220 / 0.20)",
    dot: "oklch(0.60 0.14 220)",
  },
  action_deleted: {
    icon: <Trash2 className="h-3.5 w-3.5" style={{ color: "oklch(0.58 0.18 25)" }} />,
    bg: "oklch(0.58 0.18 25 / 0.08)",
    border: "oklch(0.58 0.18 25 / 0.20)",
    dot: "oklch(0.58 0.18 25)",
  },
  status_changed: {
    icon: <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "oklch(0.65 0.16 25)" }} />,
    bg: "oklch(0.55 0.19 25 / 0.08)",
    border: "oklch(0.55 0.19 25 / 0.20)",
    dot: "oklch(0.65 0.16 25)",
  },
  comment_added: {
    icon: <MessageSquare className="h-3.5 w-3.5" style={{ color: "oklch(0.68 0.14 55)" }} />,
    bg: "oklch(0.68 0.14 55 / 0.08)",
    border: "oklch(0.68 0.14 55 / 0.20)",
    dot: "oklch(0.68 0.14 55)",
  },
  seed_completed: {
    icon: <Database className="h-3.5 w-3.5" style={{ color: "oklch(0.58 0.16 290)" }} />,
    bg: "oklch(0.58 0.16 290 / 0.08)",
    border: "oklch(0.58 0.16 290 / 0.20)",
    dot: "oklch(0.58 0.16 290)",
  },
};

const DEFAULT_CONFIG = {
  icon: <Activity className="h-3.5 w-3.5" style={{ color: "oklch(0.45 0.008 255)" }} />,
  bg: "oklch(0.14 0.012 255)",
  border: "oklch(0.20 0.010 255)",
  dot: "oklch(0.40 0.008 255)",
};

function timeAgo(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)}min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
  return new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function ActivityPage() {
  const { data: activities = [], isLoading } = trpc.activity.recent.useQuery({ limit: 50 });

  return (
    <AppLayout title="Atividade" subtitle="Histórico de todas as ações e mudanças na plataforma">
      <div className="max-w-2xl mx-auto">
        {isLoading && (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-2xl animate-pulse"
                style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
              />
            ))}
          </div>
        )}

        {!isLoading && activities.length === 0 && (
          <div
            className="p-12 rounded-2xl text-center"
            style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}
          >
            <Activity className="h-10 w-10 mx-auto mb-4" style={{ color: "oklch(0.32 0.008 255)" }} />
            <p className="text-base font-semibold" style={{ color: "oklch(0.75 0.008 255)" }}>
              Nenhuma atividade registrada
            </p>
            <p className="text-sm mt-2" style={{ color: "oklch(0.42 0.008 255)" }}>
              As atividades aparecerão aqui conforme você usa a plataforma
            </p>
          </div>
        )}

        {activities.length > 0 && (
          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-[17px] top-4 bottom-4 w-px"
              style={{ background: "oklch(0.20 0.010 255)" }}
            />

            <div className="space-y-2">
              {activities.map((activity) => {
                const cfg = EVENT_CONFIG[activity.eventType] ?? DEFAULT_CONFIG;

                return (
                  <div key={activity.id} className="flex gap-4 pl-1">
                    {/* Icon dot */}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 mt-1"
                      style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
                    >
                      {cfg.icon}
                    </div>

                    {/* Content */}
                    <div
                      className="flex-1 min-w-0 px-4 py-3 rounded-xl mb-1"
                      style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.17 0.010 255)" }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm leading-relaxed" style={{ color: "oklch(0.82 0.008 255)" }}>
                            {activity.description}
                          </p>
                          <p className="text-xs mt-1" style={{ color: "oklch(0.40 0.008 255)" }}>
                            <span style={{ color: "oklch(0.55 0.008 255)" }}>{activity.actorName}</span>
                            {" · "}
                            {timeAgo(activity.createdAt)}
                          </p>
                        </div>
                        <span className="text-xs flex-shrink-0 mt-0.5" style={{ color: "oklch(0.32 0.008 255)" }}>
                          {new Date(activity.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
