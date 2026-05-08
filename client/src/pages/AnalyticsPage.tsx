import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend
} from "recharts";

const MONTHS = ["Maio", "Junho", "Julho", "Agosto", "Setembro"];
const CHANNELS = ["Email Marketing", "LinkedIn (Orgânico)", "LinkedIn Ads (Pago)", "Website / Landing Page", "Parcerias / Outbound", "Outbound / SDR", "Webinar / Evento Online", "Evento / Feira", "CRM (Pipedrive/Outro)", "Vendas / Reuniões"];

// ─── Custom dark tooltip ───────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(8,10,24,0.98)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: "10px",
      padding: "10px 14px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
      fontSize: "12px",
      minWidth: "130px",
      pointerEvents: "none",
    }}>
      {label && <p style={{ color: "#64748b", marginBottom: "6px", fontWeight: 600, fontSize: "11px" }}>{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "3px" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color || p.fill, display: "inline-block", flexShrink: 0 }} />
          <span style={{ color: "#94a3b8" }}>{p.name}:</span>
          <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{p.value}{p.unit ?? ""}</span>
        </div>
      ))}
    </div>
  );
};

const renderLegend = (props: any) => {
  const { payload } = props;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", justifyContent: "center", marginTop: "6px" }}>
      {payload.map((entry: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: entry.color, display: "inline-block", flexShrink: 0 }} />
          <span style={{ color: "#64748b", fontSize: "10px" }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── SVG Donut Chart (no Recharts, no white bg) ────────────────────────────
interface DonutSlice {
  name: string;
  value: number;
  color: string;
  gradId: string;
  gradFrom: string;
  gradTo: string;
}

function DonutChart({ slices, total, centerLabel }: { slices: DonutSlice[]; total: number; centerLabel?: string }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const SIZE = 180;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const R_OUTER = 72;
  const R_INNER = 46;
  const GAP_DEG = 3;

  const nonZero = slices.filter(s => s.value > 0);
  const sum = nonZero.reduce((acc, s) => acc + s.value, 0);
  if (sum === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: SIZE }}>
        <p style={{ color: "#475569", fontSize: "12px" }}>Sem dados</p>
      </div>
    );
  }

  // Build arcs
  let currentAngle = -90;
  const arcs = nonZero.map((slice, i) => {
    const sliceDeg = (slice.value / sum) * 360 - GAP_DEG;
    const startAngle = currentAngle + GAP_DEG / 2;
    const endAngle = startAngle + sliceDeg;
    currentAngle += (slice.value / sum) * 360;

    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = cx + R_OUTER * Math.cos(toRad(startAngle));
    const y1 = cy + R_OUTER * Math.sin(toRad(startAngle));
    const x2 = cx + R_OUTER * Math.cos(toRad(endAngle));
    const y2 = cy + R_OUTER * Math.sin(toRad(endAngle));
    const x3 = cx + R_INNER * Math.cos(toRad(endAngle));
    const y3 = cy + R_INNER * Math.sin(toRad(endAngle));
    const x4 = cx + R_INNER * Math.cos(toRad(startAngle));
    const y4 = cy + R_INNER * Math.sin(toRad(startAngle));
    const largeArc = sliceDeg > 180 ? 1 : 0;

    const path = [
      `M ${x1} ${y1}`,
      `A ${R_OUTER} ${R_OUTER} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${R_INNER} ${R_INNER} 0 ${largeArc} 0 ${x4} ${y4}`,
      "Z",
    ].join(" ");

    // Label position (midpoint of arc)
    const midAngle = startAngle + sliceDeg / 2;
    const labelR = R_INNER + (R_OUTER - R_INNER) * 0.5;
    const lx = cx + labelR * Math.cos(toRad(midAngle));
    const ly = cy + labelR * Math.sin(toRad(midAngle));
    const pct = Math.round((slice.value / sum) * 100);

    return { ...slice, path, lx, ly, pct, i };
  });

  return (
    <div style={{ position: "relative" }}>
      <svg width={SIZE} height={SIZE} style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
        <defs>
          {nonZero.map(s => (
            <linearGradient key={s.gradId} id={s.gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={s.gradFrom} stopOpacity={1} />
              <stop offset="100%" stopColor={s.gradTo} stopOpacity={0.8} />
            </linearGradient>
          ))}
          <filter id="sliceShadow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.5)" floodOpacity="0.5" />
          </filter>
        </defs>

        {arcs.map((arc, i) => (
          <path
            key={i}
            d={arc.path}
            fill={`url(#${arc.gradId})`}
            filter="url(#sliceShadow)"
            style={{
              cursor: "pointer",
              transform: hovered === i ? `scale(1.04)` : "scale(1)",
              transformOrigin: `${cx}px ${cy}px`,
              transition: "transform 0.2s ease, opacity 0.2s ease",
              opacity: hovered !== null && hovered !== i ? 0.55 : 1,
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}

        {/* Percentage labels */}
        {arcs.map((arc, i) => arc.pct >= 6 && (
          <text
            key={`lbl-${i}`}
            x={arc.lx}
            y={arc.ly}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={10}
            fontWeight={700}
            fill="rgba(255,255,255,0.9)"
            style={{ pointerEvents: "none" }}
          >
            {arc.pct}%
          </text>
        ))}

        {/* Center text */}
        <text x={cx} y={cy - 7} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight={800} fill="#f1f5f9">
          {total}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" dominantBaseline="central" fontSize={9} fill="#475569">
          {centerLabel ?? "total"}
        </text>
      </svg>

      {/* Hover tooltip */}
      {hovered !== null && arcs[hovered] && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, calc(-50% + 60px))",
          background: "rgba(8,10,24,0.97)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "8px",
          padding: "6px 12px",
          fontSize: "11px",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          zIndex: 10,
        }}>
          <span style={{ color: "#94a3b8" }}>{arcs[hovered]!.name}: </span>
          <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{arcs[hovered]!.value}</span>
        </div>
      )}

      {/* Legend below */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "5px 12px", justifyContent: "center", marginTop: "10px" }}>
        {nonZero.map((s, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", opacity: hovered !== null && hovered !== i ? 0.4 : 1, transition: "opacity 0.2s" }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <span style={{ width: 8, height: 8, borderRadius: "2px", background: `linear-gradient(135deg, ${s.gradFrom}, ${s.gradTo})`, display: "inline-block", flexShrink: 0 }} />
            <span style={{ color: "#64748b", fontSize: "10px" }}>{s.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────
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
    count: actions.filter(a => a.channel === ch).length,
    done: actions.filter(a => a.channel === ch && a.status === "done").length,
  })).filter(c => c.count > 0).sort((a, b) => b.count - a.count);

  // Donut slices — Status
  const statusSlices: DonutSlice[] = [
    { name: "Pendente",     value: pending,    color: "#C97B2A", gradId: "sGrad0", gradFrom: "#E8922E", gradTo: "#9A5A18" },
    { name: "Em Progresso", value: inProgress, color: "#3B82F6", gradId: "sGrad1", gradFrom: "#60A5FA", gradTo: "#1D4ED8" },
    { name: "Concluído",    value: done,       color: "#22C55E", gradId: "sGrad2", gradFrom: "#4ADE80", gradTo: "#15803D" },
    { name: "Bloqueado",    value: blocked,    color: "#EF4444", gradId: "sGrad3", gradFrom: "#F87171", gradTo: "#B91C1C" },
  ].filter(s => s.value > 0);

  // Donut slices — Priority
  const prioritySlices: DonutSlice[] = [
    { name: "Crítica", value: actions.filter(a => a.priority === "critical").length, color: "#EF4444", gradId: "pGrad0", gradFrom: "#F87171", gradTo: "#991B1B" },
    { name: "Alta",    value: actions.filter(a => a.priority === "high").length,     color: "#C97B2A", gradId: "pGrad1", gradFrom: "#E8922E", gradTo: "#7C3A0A" },
    { name: "Média",   value: actions.filter(a => a.priority === "medium").length,   color: "#3B82F6", gradId: "pGrad2", gradFrom: "#60A5FA", gradTo: "#1E3A8A" },
    { name: "Baixa",   value: actions.filter(a => a.priority === "low").length,      color: "#6B7280", gradId: "pGrad3", gradFrom: "#9CA3AF", gradTo: "#374151" },
  ].filter(s => s.value > 0);

  const assignees: Record<string, number> = {};
  actions.forEach(a => { const k = a.assignee ?? "Não atribuído"; assignees[k] = (assignees[k] ?? 0) + 1; });
  const assigneeData = Object.entries(assignees).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

  const card: React.CSSProperties = {
    background: "rgba(12,15,35,0.9)",
    border: "1px solid rgba(255,255,255,0.05)",
    borderRadius: "16px",
    padding: "22px",
    backdropFilter: "blur(10px)",
  };

  return (
    <AppLayout title="Analytics" subtitle="Análise detalhada da campanha FebrabanTech 2026">

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total",       value: total,              color: "#e2e8f0" },
          { label: "Concluídas",  value: done,               color: "#4ADE80" },
          { label: "Em Progresso",value: inProgress,         color: "#60A5FA" },
          { label: "Pendentes",   value: pending,            color: "#E8922E" },
          { label: "Progresso",   value: `${overallProgress}%`, color: "#E63946" },
        ].map(stat => (
          <div key={stat.label} style={{ ...card, textAlign: "center", padding: "16px" }}>
            <p className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: "#475569" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Row 1: Area chart + Status Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2" style={card}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#64748b" }}>Progresso por Mês (%)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={byMonth} style={{ background: "transparent" }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#E63946" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: "rgba(255,255,255,0.06)", strokeWidth: 1, fill: "transparent" }}
              />
              <Area
                type="monotone"
                dataKey="progress"
                name="Progresso"
                stroke="#E63946"
                fill="url(#areaGrad)"
                strokeWidth={2}
                dot={{ fill: "#E63946", r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#E63946", strokeWidth: 0 }}
                unit="%"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={card}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "#64748b" }}>Status das Ações</h3>
          <DonutChart slices={statusSlices} total={total} centerLabel="ações" />
        </div>
      </div>

      {/* Row 2: Bar chart by channel + Priority Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2" style={card}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#64748b" }}>Ações por Canal</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byChannel} layout="vertical" barSize={12} barGap={3} style={{ background: "transparent" }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="channel" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} width={145} />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(255,255,255,0.025)" }}
              />
              <Bar dataKey="count" name="Total"     fill="#C0303B" radius={[0, 4, 4, 0]} />
              <Bar dataKey="done"  name="Concluído" fill="#15803D" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={card}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "#64748b" }}>Prioridade</h3>
          <DonutChart slices={prioritySlices} total={actions.length} centerLabel="ações" />
        </div>
      </div>

      {/* Row 3: Stacked bar + Assignees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2" style={card}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#64748b" }}>Status por Mês</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byMonth} barSize={26} style={{ background: "transparent" }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(255,255,255,0.025)" }}
              />
              <Legend content={renderLegend} />
              <Bar dataKey="done"       name="Concluído"    fill="#15803D" stackId="a" />
              <Bar dataKey="in_progress" name="Em Progresso" fill="#1D4ED8" stackId="a" />
              <Bar dataKey="pending"    name="Pendente"     fill="#92400E" stackId="a" />
              <Bar dataKey="blocked"    name="Bloqueado"    fill="#B91C1C" stackId="a" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={card}>
          <h3 className="text-sm font-semibold mb-5" style={{ color: "#64748b" }}>Por Responsável</h3>
          <div className="space-y-3">
            {assigneeData.map(a => (
              <div key={a.name} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(192,48,59,0.12)", border: "1px solid rgba(192,48,59,0.20)" }}
                >
                  <span className="text-xs font-bold" style={{ color: "#E63946" }}>{a.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium truncate" style={{ color: "#cbd5e1" }}>{a.name}</span>
                    <span className="text-xs ml-2" style={{ color: "#475569" }}>{a.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${total > 0 ? (a.count / total) * 100 : 0}%`,
                        background: "linear-gradient(90deg, #C0303B, #8B1A22)",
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
