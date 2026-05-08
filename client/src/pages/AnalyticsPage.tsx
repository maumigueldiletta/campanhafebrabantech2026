import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";

const MONTHS = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];
const CHANNELS = ["Email Marketing", "LinkedIn (Orgânico)", "LinkedIn Ads (Pago)", "Website / Landing Page", "Parcerias / Outbound", "Outbound / SDR", "Webinar / Evento Online", "Evento / Feira", "CRM (Pipedrive/Outro)", "Vendas / Reuniões"];

const STATUS_COLORS: Record<string, string> = {
  pending: "#C97B2A",
  in_progress: "#3B82F6",
  done: "#22C55E",
  blocked: "#EF4444",
  cancelled: "#6B7280",
};
const PRIORITY_COLORS: Record<string, string> = {
  low: "#6B7280",
  medium: "#3B82F6",
  high: "#C97B2A",
  critical: "#EF4444",
};

// Custom tooltip that is always dark — no white background ever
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
      minWidth: "120px",
    }}>
      {label && <p style={{ color: "#94a3b8", marginBottom: "6px", fontWeight: 600 }}>{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill, display: "inline-block", flexShrink: 0 }} />
          <span style={{ color: "#94a3b8" }}>{p.name}:</span>
          <span style={{ color: "#f1f5f9", fontWeight: 600 }}>{p.value}{p.unit || ""}</span>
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

// Custom label for pie charts
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.05) return null;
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

// Custom legend
const renderLegend = (props: any) => {
  const { payload } = props;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", justifyContent: "center", marginTop: "8px" }}>
      {payload.map((entry: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: entry.color, display: "inline-block", flexShrink: 0 }} />
          <span style={{ color: "#94a3b8", fontSize: "11px" }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const { data: actions = [] } = trpc.actions.list.useQuery();

  const total = actions.length;
  const done = actions.filter(a => a.status === "done").length;
  const inProgress = actions.filter(a => a.status === "in_progress").length;
  const pending = actions.filter(a => a.status === "pending").length;
  const blocked = actions.filter(a => a.status === "blocked").length;
  const overallProgress = total > 0 ? Math.round((done / total) * 100) : 0;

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

  const byChannel = CHANNELS.map(ch => ({
    channel: ch.length > 22 ? ch.substring(0, 22) + "…" : ch,
    fullChannel: ch,
    count: actions.filter(a => a.channel === ch).length,
    done: actions.filter(a => a.channel === ch && a.status === "done").length,
  })).filter(c => c.count > 0).sort((a, b) => b.count - a.count);

  const statusData = [
    { name: "Pendente", value: pending, color: STATUS_COLORS.pending },
    { name: "Em Progresso", value: inProgress, color: STATUS_COLORS.in_progress },
    { name: "Concluído", value: done, color: STATUS_COLORS.done },
    { name: "Bloqueado", value: blocked, color: STATUS_COLORS.blocked },
  ].filter(s => s.value > 0);

  const priorityData = [
    { name: "Crítica", value: actions.filter(a => a.priority === "critical").length, color: PRIORITY_COLORS.critical },
    { name: "Alta", value: actions.filter(a => a.priority === "high").length, color: PRIORITY_COLORS.high },
    { name: "Média", value: actions.filter(a => a.priority === "medium").length, color: PRIORITY_COLORS.medium },
    { name: "Baixa", value: actions.filter(a => a.priority === "low").length, color: PRIORITY_COLORS.low },
  ].filter(p => p.value > 0);

  const assignees: Record<string, number> = {};
  actions.forEach(a => { const k = a.assignee ?? "Não atribuído"; assignees[k] = (assignees[k] ?? 0) + 1; });
  const assigneeData = Object.entries(assignees).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  const cardStyle: React.CSSProperties = {
    background: "rgba(15,18,40,0.85)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "16px",
    padding: "24px",
    backdropFilter: "blur(8px)",
  };

  return (
    <AppLayout title="Analytics" subtitle="Análise detalhada da campanha FebrabanTech 2026">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total", value: total, color: "#e2e8f0" },
          { label: "Concluídas", value: done, color: "#22C55E" },
          { label: "Em Progresso", value: inProgress, color: "#3B82F6" },
          { label: "Pendentes", value: pending, color: "#C97B2A" },
          { label: "Progresso", value: `${overallProgress}%`, color: "#E63946" },
        ].map(stat => (
          <div key={stat.label} style={{ ...cardStyle, textAlign: "center", padding: "16px" }}>
            <p className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: "#64748b" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Row 1: Progress by Month + Status Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2" style={cardStyle}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#94a3b8" }}>Progresso por Mês (%)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={byMonth}>
              <defs>
                <linearGradient id="progressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E63946" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1, fill: 'transparent' }} />
              <Area type="monotone" dataKey="progress" name="Progresso" stroke="#E63946" fill="url(#progressGrad)" strokeWidth={2.5} dot={{ fill: "#E63946", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#E63946", strokeWidth: 0 }} unit="%" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status Pie — elegant donut */}
        <div style={cardStyle}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#94a3b8" }}>Distribuição de Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <defs>
                <filter id="pieShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="rgba(0,0,0,0.5)" />
                </filter>
              </defs>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={renderCustomLabel}
                stroke="none"
              >
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.92} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} cursor={false} />
              <Legend content={renderLegend} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div style={{ textAlign: "center", marginTop: "-8px" }}>
            <p className="text-xs" style={{ color: "#475569" }}>{total} ações total</p>
          </div>
        </div>
      </div>

      {/* Row 2: By Channel + Priority Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2" style={cardStyle}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#94a3b8" }}>Ações por Canal</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byChannel} layout="vertical" barSize={14} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="channel" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} width={148} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" name="Total" fill="#E63946" radius={[0, 5, 5, 0]} opacity={0.85} />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" radius={[0, 5, 5, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Pie — elegant donut */}
        <div style={cardStyle}>
          <h3 className="text-sm font-semibold mb-4" style={{ color: "#94a3b8" }}>Distribuição de Prioridade</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <defs>
                <linearGradient id="critGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#c0303b" />
                </linearGradient>
                <linearGradient id="highGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#C97B2A" />
                  <stop offset="100%" stopColor="#a05e1a" />
                </linearGradient>
                <linearGradient id="medGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1d5fc8" />
                </linearGradient>
                <linearGradient id="lowGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6B7280" />
                  <stop offset="100%" stopColor="#4b5563" />
                </linearGradient>
              </defs>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={78}
                paddingAngle={4}
                dataKey="value"
                labelLine={false}
                label={renderCustomLabel}
                stroke="none"
              >
                {priorityData.map((entry, i) => {
                  const gradIds = ["url(#critGrad)", "url(#highGrad)", "url(#medGrad)", "url(#lowGrad)"];
                  return <Cell key={i} fill={gradIds[i] ?? entry.color} />;
                })}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} cursor={false} />
              <Legend content={renderLegend} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Stacked bar + Assignees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2" style={cardStyle}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#94a3b8" }}>Distribuição de Status por Mês</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byMonth} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Legend content={renderLegend} />
              <Bar dataKey="done" name="Concluído" fill="#22C55E" stackId="a" opacity={0.9} />
              <Bar dataKey="in_progress" name="Em Progresso" fill="#3B82F6" stackId="a" opacity={0.9} />
              <Bar dataKey="pending" name="Pendente" fill="#C97B2A" stackId="a" opacity={0.85} />
              <Bar dataKey="blocked" name="Bloqueado" fill="#EF4444" stackId="a" radius={[4, 4, 0, 0]} opacity={0.9} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#94a3b8" }}>Por Responsável</h3>
          <div className="space-y-3">
            {assigneeData.map(a => (
              <div key={a.name} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(230,57,70,0.12)", border: "1px solid rgba(230,57,70,0.22)" }}
                >
                  <span className="text-xs font-bold" style={{ color: "#E63946" }}>{a.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium truncate" style={{ color: "#e2e8f0" }}>{a.name}</span>
                    <span className="text-xs ml-2" style={{ color: "#64748b" }}>{a.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(a.count / total) * 100}%`,
                        background: "linear-gradient(90deg, #E63946, #c0303b)",
                        transition: "width 0.6s ease",
                      }}
                    />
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
