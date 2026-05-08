import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line, AreaChart, Area
} from "recharts";

const MONTHS = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];
const CHANNELS = ["Email Marketing", "LinkedIn (Orgânico)", "LinkedIn Ads (Pago)", "Website / Landing Page", "Parcerias / Outbound", "Outbound / SDR", "Webinar / Evento Online", "Evento / Feira", "CRM (Pipedrive/Outro)", "Vendas / Reuniões"];

const STATUS_COLORS: Record<string, string> = {
  pending: "oklch(0.68 0.14 55)", in_progress: "oklch(0.60 0.14 220)", done: "oklch(0.65 0.14 155)", blocked: "oklch(0.58 0.18 25)", cancelled: "oklch(0.38 0.005 255)",
};
const PRIORITY_COLORS: Record<string, string> = {
  low: "oklch(0.40 0.005 255)", medium: "oklch(0.60 0.14 220)", high: "oklch(0.68 0.14 55)", critical: "oklch(0.58 0.18 25)",
};

const TOOLTIP_STYLE = {
  contentStyle: {
    background: "oklch(0.13 0.012 255)",
    border: "1px solid oklch(0.22 0.010 255)",
    borderRadius: "10px",
    color: "oklch(0.88 0.008 255)",
    fontSize: "12px",
    boxShadow: "0 8px 32px oklch(0 0 0 / 0.4)",
  },
  labelStyle: { color: "oklch(0.55 0.008 255)", marginBottom: "4px" },
};

export default function AnalyticsPage() {
  const { data: actions = [] } = trpc.actions.list.useQuery();

  const total = actions.length;
  const done = actions.filter(a => a.status === "done").length;
  const inProgress = actions.filter(a => a.status === "in_progress").length;
  const pending = actions.filter(a => a.status === "pending").length;
  const blocked = actions.filter(a => a.status === "blocked").length;
  const overallProgress = total > 0 ? Math.round((done / total) * 100) : 0;

  // By month
  const byMonth = MONTHS.map(month => {
    const ma = actions.filter(a => a.month === month);
    return {
      month: month.substring(0, 3),
      total: ma.length,
      done: ma.filter(a => a.status === "done").length,
      in_progress: ma.filter(a => a.status === "in_progress").length,
      pending: ma.filter(a => a.status === "pending").length,
      blocked: ma.filter(a => a.status === "blocked").length,
      progress: ma.length > 0 ? Math.round((ma.filter(a => a.status === "done").length / ma.length) * 100) : 0,
    };
  });

  // By channel
  const byChannel = CHANNELS.map(ch => ({
    channel: ch.length > 20 ? ch.substring(0, 20) + "..." : ch,
    fullChannel: ch,
    count: actions.filter(a => a.channel === ch).length,
    done: actions.filter(a => a.channel === ch && a.status === "done").length,
  })).filter(c => c.count > 0).sort((a, b) => b.count - a.count);

  // Status distribution
  const statusData = [
    { name: "Pendente", value: pending, color: STATUS_COLORS.pending },
    { name: "Em Progresso", value: inProgress, color: STATUS_COLORS.in_progress },
    { name: "Concluído", value: done, color: STATUS_COLORS.done },
    { name: "Bloqueado", value: blocked, color: STATUS_COLORS.blocked },
  ].filter(s => s.value > 0);

  // Priority distribution
  const priorityData = [
    { name: "Crítica", value: actions.filter(a => a.priority === "critical").length, color: PRIORITY_COLORS.critical },
    { name: "Alta", value: actions.filter(a => a.priority === "high").length, color: PRIORITY_COLORS.high },
    { name: "Média", value: actions.filter(a => a.priority === "medium").length, color: PRIORITY_COLORS.medium },
    { name: "Baixa", value: actions.filter(a => a.priority === "low").length, color: PRIORITY_COLORS.low },
  ].filter(p => p.value > 0);

  // Assignee distribution
  const assignees: Record<string, number> = {};
  actions.forEach(a => { const k = a.assignee ?? "Não atribuído"; assignees[k] = (assignees[k] ?? 0) + 1; });
  const assigneeData = Object.entries(assignees).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  // Radar: channel coverage
  const radarData = MONTHS.map(month => {
    const ma = actions.filter(a => a.month === month);
    return {
      month: month.substring(0, 3),
      email: ma.filter(a => a.channel.includes("Email")).length,
      linkedin: ma.filter(a => a.channel.includes("LinkedIn")).length,
      evento: ma.filter(a => a.channel.includes("Evento") || a.channel.includes("Webinar")).length,
      vendas: ma.filter(a => a.channel.includes("Vendas") || a.channel.includes("SDR") || a.channel.includes("Parcerias")).length,
    };
  });

  return (
    <AppLayout title="Analytics" subtitle="Análise detalhada da campanha FebrabanTech 2026">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total", value: total, color: "oklch(0.88 0.008 255)" },
          { label: "Conclu\u00eddas", value: done, color: "oklch(0.68 0.14 155)" },
          { label: "Em Progresso", value: inProgress, color: "oklch(0.65 0.14 220)" },
          { label: "Pendentes", value: pending, color: "oklch(0.72 0.12 55)" },
          { label: "Progresso", value: `${overallProgress}%`, color: "oklch(0.65 0.16 25)" },
        ].map(stat => (
          <div key={stat.label} className="p-4 rounded-2xl text-center" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
            <p className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.008 255)" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Row 1: By Month + Status Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Progresso por Mês (%)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={byMonth}>
              <defs>
                <linearGradient id="progressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.53 0.22 27)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.53 0.22 27)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 265)" />
              <XAxis dataKey="month" tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
              <Tooltip {...TOOLTIP_STYLE} formatter={(v) => [`${v}%`, "Progresso"]} />
              <Area type="monotone" dataKey="progress" stroke="oklch(0.53 0.22 27)" fill="url(#progressGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend formatter={(v) => <span style={{ color: "oklch(0.65 0.01 265)", fontSize: "12px" }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: By Channel + Priority */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Ações por Canal</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byChannel} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 265)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="channel" tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 11 }} axisLine={false} tickLine={false} width={140} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Bar dataKey="count" name="Total" fill="oklch(0.53 0.22 27)" radius={[0, 4, 4, 0]} />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Prioridade</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" outerRadius={80} paddingAngle={3} dataKey="value">
                {priorityData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend formatter={(v) => <span style={{ color: "oklch(0.65 0.01 265)", fontSize: "12px" }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Stacked bar + Assignees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Distribuição de Status por Mês</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.22 0.015 265)" />
              <XAxis dataKey="month" tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "oklch(0.65 0.01 265)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend formatter={(v) => <span style={{ color: "oklch(0.55 0.008 255)", fontSize: "12px" }}>{v}</span>} />
              <Bar dataKey="done" name="Conclu\u00eddo" fill="oklch(0.65 0.14 155)" stackId="a" />
              <Bar dataKey="in_progress" name="Em Progresso" fill="oklch(0.60 0.14 220)" stackId="a" />
              <Bar dataKey="pending" name="Pendente" fill="oklch(0.68 0.14 55 / 0.8)" stackId="a" />
              <Bar dataKey="blocked" name="Bloqueado" fill="oklch(0.58 0.18 25)" stackId="a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-2xl" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "oklch(0.75 0.008 255)" }}>Por Respons\u00e1vel</h3>
          <div className="space-y-3">
            {assigneeData.map(a => (
              <div key={a.name} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.55 0.19 25 / 0.12)", border: "1px solid oklch(0.55 0.19 25 / 0.22)" }}
                >
                  <span className="text-xs font-bold" style={{ color: "oklch(0.65 0.16 25)" }}>{a.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-foreground font-medium truncate">{a.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{a.count}</span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${(a.count / total) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
