import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Activity, CheckCircle2, MessageSquare, Plus, Pencil, Trash2, Database } from "lucide-react";

const EVENT_ICONS: Record<string, React.ReactNode> = {
  action_created: <Plus className="h-4 w-4 text-green-400" />,
  action_updated: <Pencil className="h-4 w-4 text-blue-400" />,
  action_deleted: <Trash2 className="h-4 w-4 text-red-400" />,
  status_changed: <CheckCircle2 className="h-4 w-4 text-primary" />,
  comment_added: <MessageSquare className="h-4 w-4 text-yellow-400" />,
  seed_completed: <Database className="h-4 w-4 text-purple-400" />,
};

const EVENT_COLORS: Record<string, string> = {
  action_created: "bg-green-500/10 border-green-500/30",
  action_updated: "bg-blue-500/10 border-blue-500/30",
  action_deleted: "bg-red-500/10 border-red-500/30",
  status_changed: "bg-primary/10 border-primary/30",
  comment_added: "bg-yellow-500/10 border-yellow-500/30",
  seed_completed: "bg-purple-500/10 border-purple-500/30",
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
      <div className="max-w-3xl mx-auto">
        {isLoading && (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-card rounded-lg border border-border animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && activities.length === 0 && (
          <Card className="p-12 border-border bg-card text-center">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">Nenhuma atividade registrada</p>
            <p className="text-sm text-muted-foreground mt-2">As atividades aparecerão aqui conforme você usa a plataforma</p>
          </Card>
        )}

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-3">
            {activities.map((activity, idx) => {
              const icon = EVENT_ICONS[activity.eventType] ?? <Activity className="h-4 w-4 text-muted-foreground" />;
              const colorClass = EVENT_COLORS[activity.eventType] ?? "bg-secondary border-border";

              return (
                <div key={activity.id} className="flex gap-4 pl-2">
                  {/* Icon dot */}
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 z-10 ${colorClass}`}>
                    {icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground leading-relaxed">{activity.description}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          <span className="font-medium text-foreground/70">{activity.actorName}</span>
                          {" · "}
                          {timeAgo(activity.createdAt)}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground/50 flex-shrink-0 mt-0.5">
                        {new Date(activity.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
