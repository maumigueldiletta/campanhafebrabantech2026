import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus, Search, Pencil, Trash2, Flame, Thermometer, Snowflake,
  Building2, Mail, Phone, User, ChevronRight, Users, TrendingUp, Target
} from "lucide-react";

const INTEREST_LABELS: Record<string, string> = {
  coreflow: "CoreFlow", lia: "LIA", both: "Ambos", undefined: "A definir",
};
const INTEREST_COLORS: Record<string, string> = {
  coreflow: "oklch(0.55 0.19 25)", lia: "oklch(0.55 0.14 280)", both: "oklch(0.60 0.14 155)", undefined: "oklch(0.45 0.008 255)",
};

const TEMPERATURE_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  hot:  { label: "Quente",  icon: <Flame className="h-3.5 w-3.5" />,        color: "oklch(0.65 0.18 25)",  bg: "oklch(0.55 0.19 25 / 0.12)" },
  warm: { label: "Morno",   icon: <Thermometer className="h-3.5 w-3.5" />,  color: "oklch(0.70 0.14 60)",  bg: "oklch(0.60 0.14 60 / 0.12)" },
  cold: { label: "Frio",    icon: <Snowflake className="h-3.5 w-3.5" />,    color: "oklch(0.65 0.14 220)", bg: "oklch(0.55 0.14 220 / 0.12)" },
};

const STATUS_LABELS: Record<string, string> = {
  new: "Novo", contacted: "Contatado", demo_scheduled: "Demo Agendada",
  proposal: "Proposta", closed_won: "Fechado ✓", closed_lost: "Perdido",
};
const STATUS_COLORS: Record<string, string> = {
  new: "oklch(0.55 0.008 255)", contacted: "oklch(0.65 0.14 220)",
  demo_scheduled: "oklch(0.60 0.14 60)", proposal: "oklch(0.65 0.14 280)",
  closed_won: "oklch(0.65 0.14 155)", closed_lost: "oklch(0.50 0.008 255)",
};

type Lead = {
  id: number;
  name: string;
  company: string;
  role?: string | null;
  email?: string | null;
  phone?: string | null;
  interest: "coreflow" | "lia" | "both" | "undefined";
  temperature: "hot" | "warm" | "cold";
  status: "new" | "contacted" | "demo_scheduled" | "proposal" | "closed_won" | "closed_lost";
  nextAction?: string | null;
  notes?: string | null;
  capturedAt?: string | null;
  capturedBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function TemperatureBadge({ temp }: { temp: string }) {
  const cfg = TEMPERATURE_CONFIG[temp];
  if (!cfg) return null;
  return (
    <span
      className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}30` }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

function LeadCard({ lead, onEdit, onDelete }: { lead: Lead; onEdit: (l: Lead) => void; onDelete: (id: number) => void }) {
  const tempCfg = TEMPERATURE_CONFIG[lead.temperature];
  const interestColor = INTEREST_COLORS[lead.interest];

  return (
    <div
      className="p-5 rounded-2xl transition-all hover:scale-[1.002]"
      style={{
        background: "oklch(0.12 0.012 255)",
        border: `1px solid ${lead.temperature === "hot" ? "oklch(0.55 0.19 25 / 0.30)" : "oklch(0.18 0.010 255)"}`,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-base" style={{ color: "oklch(0.90 0.008 255)" }}>{lead.name}</h3>
            <TemperatureBadge temp={lead.temperature} />
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <Building2 className="h-3 w-3 flex-shrink-0" style={{ color: "oklch(0.45 0.008 255)" }} />
            <span className="text-sm" style={{ color: "oklch(0.60 0.008 255)" }}>{lead.company}</span>
            {lead.role && (
              <>
                <span style={{ color: "oklch(0.35 0.008 255)" }}>·</span>
                <span className="text-sm" style={{ color: "oklch(0.50 0.008 255)" }}>{lead.role}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button variant="ghost" size="icon" className="h-7 w-7" style={{ color: "oklch(0.40 0.008 255)" }} onClick={() => onEdit(lead)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" style={{ color: "oklch(0.40 0.008 255)" }} onClick={() => onDelete(lead.id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        {/* Interest */}
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: `${interestColor}15`, color: interestColor, border: `1px solid ${interestColor}30` }}
        >
          {INTEREST_LABELS[lead.interest]}
        </span>
        {/* Status */}
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{ background: `${STATUS_COLORS[lead.status]}15`, color: STATUS_COLORS[lead.status], border: `1px solid ${STATUS_COLORS[lead.status]}30` }}
        >
          {STATUS_LABELS[lead.status]}
        </span>
        {lead.capturedAt && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "oklch(0.16 0.010 255)", color: "oklch(0.50 0.008 255)" }}>
            📅 {lead.capturedAt}
          </span>
        )}
        {lead.capturedBy && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "oklch(0.16 0.010 255)", color: "oklch(0.50 0.008 255)" }}>
            👤 {lead.capturedBy}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {lead.email && (
          <a href={`mailto:${lead.email}`} className="flex items-center gap-1.5 text-xs hover:underline" style={{ color: "oklch(0.55 0.14 220)" }}>
            <Mail className="h-3 w-3" /> {lead.email}
          </a>
        )}
        {lead.phone && (
          <span className="flex items-center gap-1.5 text-xs" style={{ color: "oklch(0.50 0.008 255)" }}>
            <Phone className="h-3 w-3" /> {lead.phone}
          </span>
        )}
      </div>

      {lead.nextAction && (
        <div
          className="mt-3 pl-3 py-2 rounded-r-lg flex items-start gap-2"
          style={{ borderLeft: "2px solid oklch(0.65 0.14 155 / 0.40)", background: "oklch(0.13 0.012 155)" }}
        >
          <ChevronRight className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.65 0.14 155)" }} />
          <p className="text-xs" style={{ color: "oklch(0.55 0.008 255)" }}>
            <span className="font-semibold" style={{ color: "oklch(0.65 0.14 155)" }}>Próxima ação: </span>
            {lead.nextAction}
          </p>
        </div>
      )}

      {lead.notes && (
        <div
          className="mt-2 pl-3 py-2 rounded-r-lg"
          style={{ borderLeft: "2px solid oklch(0.55 0.19 25 / 0.25)", background: "oklch(0.14 0.012 255)" }}
        >
          <p className="text-xs" style={{ color: "oklch(0.50 0.008 255)" }}>
            <span className="font-semibold" style={{ color: "oklch(0.70 0.008 255)" }}>Notas: </span>
            {lead.notes}
          </p>
        </div>
      )}
    </div>
  );
}

function LeadForm({ lead, onClose, onSaved }: { lead?: Lead | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!lead;
  const [form, setForm] = useState({
    name: lead?.name ?? "",
    company: lead?.company ?? "",
    role: lead?.role ?? "",
    email: lead?.email ?? "",
    phone: lead?.phone ?? "",
    interest: lead?.interest ?? "undefined",
    temperature: lead?.temperature ?? "warm",
    status: lead?.status ?? "new",
    nextAction: lead?.nextAction ?? "",
    notes: lead?.notes ?? "",
    capturedAt: lead?.capturedAt ?? "",
    capturedBy: lead?.capturedBy ?? "Você",
  });

  const createMutation = trpc.leads.create.useMutation({ onSuccess: () => { toast.success("Lead cadastrado!"); onSaved(); } });
  const updateMutation = trpc.leads.update.useMutation({ onSuccess: () => { toast.success("Lead atualizado!"); onSaved(); } });

  const handleSubmit = () => {
    if (!form.name.trim() || !form.company.trim()) {
      toast.error("Nome e empresa são obrigatórios");
      return;
    }
    if (isEdit && lead) {
      updateMutation.mutate({ id: lead.id, ...form });
    } else {
      createMutation.mutate(form as any);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-foreground">Nome *</Label>
          <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="João Silva" />
        </div>
        <div>
          <Label className="text-foreground">Empresa *</Label>
          <Input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="Banco XYZ" />
        </div>
        <div>
          <Label className="text-foreground">Cargo</Label>
          <Input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="CTO" />
        </div>
        <div>
          <Label className="text-foreground">Email</Label>
          <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="joao@banco.com" />
        </div>
        <div>
          <Label className="text-foreground">Telefone</Label>
          <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="+55 11 99999-9999" />
        </div>
        <div>
          <Label className="text-foreground">Capturado em</Label>
          <Input value={form.capturedAt} onChange={e => setForm(f => ({ ...f, capturedAt: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="24 Ago" />
        </div>
        <div>
          <Label className="text-foreground">Interesse</Label>
          <Select value={form.interest} onValueChange={v => setForm(f => ({ ...f, interest: v as any }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {Object.entries(INTEREST_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Temperatura</Label>
          <Select value={form.temperature} onValueChange={v => setForm(f => ({ ...f, temperature: v as any }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="hot">🔥 Quente</SelectItem>
              <SelectItem value="warm">🌡️ Morno</SelectItem>
              <SelectItem value="cold">❄️ Frio</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Status</Label>
          <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
            <SelectTrigger className="mt-1 bg-secondary border-border"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card border-border">
              {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-foreground">Capturado por</Label>
          <Input value={form.capturedBy} onChange={e => setForm(f => ({ ...f, capturedBy: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="Você" />
        </div>
        <div className="col-span-2">
          <Label className="text-foreground" style={{ color: "oklch(0.65 0.14 155)" }}>Próxima Ação</Label>
          <Input value={form.nextAction} onChange={e => setForm(f => ({ ...f, nextAction: e.target.value }))} className="mt-1 bg-secondary border-border" placeholder="Ex: Enviar proposta técnica até 30/08" />
        </div>
        <div className="col-span-2">
          <Label className="text-foreground">Notas</Label>
          <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="mt-1 bg-secondary border-border resize-none" rows={3} placeholder="Observações sobre a conversa, interesses específicos, etc." />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} className="border-border">Cancelar</Button>
        <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90" disabled={createMutation.isPending || updateMutation.isPending}>
          {isEdit ? "Salvar Alterações" : "Cadastrar Lead"}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function LeadsPage() {
  const [search, setSearch] = useState("");
  const [filterInterest, setFilterInterest] = useState("all");
  const [filterTemp, setFilterTemp] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: leads = [], isLoading } = trpc.leads.list.useQuery();
  const deleteMutation = trpc.leads.delete.useMutation({ onSuccess: () => toast.success("Lead removido!") });
  const utils = trpc.useUtils();

  const filtered = useMemo(() => (leads as Lead[]).filter(l => {
    if (filterInterest !== "all" && l.interest !== filterInterest) return false;
    if (filterTemp !== "all" && l.temperature !== filterTemp) return false;
    if (filterStatus !== "all" && l.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!l.name.toLowerCase().includes(q) && !l.company.toLowerCase().includes(q) && !(l.role ?? "").toLowerCase().includes(q)) return false;
    }
    return true;
  }), [leads, filterInterest, filterTemp, filterStatus, search]);

  // Stats
  const stats = useMemo(() => {
    const all = leads as Lead[];
    return {
      total: all.length,
      hot: all.filter(l => l.temperature === "hot").length,
      demos: all.filter(l => l.status === "demo_scheduled").length,
      won: all.filter(l => l.status === "closed_won").length,
      coreflow: all.filter(l => l.interest === "coreflow" || l.interest === "both").length,
      lia: all.filter(l => l.interest === "lia" || l.interest === "both").length,
    };
  }, [leads]);

  const handleDelete = (id: number) => {
    if (confirm("Remover este lead?")) {
      deleteMutation.mutate({ id });
      utils.leads.list.invalidate();
    }
  };

  const handleSaved = () => {
    setEditLead(null);
    setShowCreate(false);
    utils.leads.list.invalidate();
  };

  return (
    <AppLayout title="Pipeline de Leads" subtitle="FebrabanTech 2026 · Mini-CRM">
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {[
          { label: "Total de Leads", value: stats.total, icon: <Users className="h-4 w-4" />, color: "oklch(0.65 0.14 220)" },
          { label: "Leads Quentes", value: stats.hot, icon: <Flame className="h-4 w-4" />, color: "oklch(0.65 0.18 25)" },
          { label: "Demos Agendadas", value: stats.demos, icon: <Target className="h-4 w-4" />, color: "oklch(0.65 0.14 60)" },
          { label: "Fechados", value: stats.won, icon: <TrendingUp className="h-4 w-4" />, color: "oklch(0.65 0.14 155)" },
          { label: "CoreFlow", value: stats.coreflow, icon: <span className="text-xs font-bold">CF</span>, color: "oklch(0.65 0.18 25)" },
          { label: "LIA", value: stats.lia, icon: <span className="text-xs font-bold">LI</span>, color: "oklch(0.65 0.14 280)" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-4" style={{ background: "oklch(0.12 0.012 255)", border: "1px solid oklch(0.18 0.010 255)" }}>
            <div className="flex items-center gap-2 mb-1" style={{ color: s.color }}>
              {s.icon}
              <span className="text-xs font-medium" style={{ color: "oklch(0.50 0.008 255)" }}>{s.label}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: "oklch(0.90 0.008 255)" }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, empresa, cargo..." className="pl-9 bg-card border-border" />
        </div>
        <Select value={filterInterest} onValueChange={setFilterInterest}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue placeholder="Interesse" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todos</SelectItem>
            {Object.entries(INTEREST_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTemp} onValueChange={setFilterTemp}>
          <SelectTrigger className="w-36 bg-card border-border"><SelectValue placeholder="Temperatura" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="hot">🔥 Quente</SelectItem>
            <SelectItem value="warm">🌡️ Morno</SelectItem>
            <SelectItem value="cold">❄️ Frio</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44 bg-card border-border"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => setShowCreate(true)} className="bg-primary hover:bg-primary/90 ml-auto">
          <Plus className="h-4 w-4 mr-2" /> Novo Lead
        </Button>
      </div>

      {/* Pipeline columns by status */}
      {filtered.length === 0 && !isLoading ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "oklch(0.55 0.19 25 / 0.10)", border: "1px solid oklch(0.55 0.19 25 / 0.20)" }}>
            <Users className="h-7 w-7" style={{ color: "oklch(0.55 0.19 25)" }} />
          </div>
          <p className="text-lg font-semibold" style={{ color: "oklch(0.70 0.008 255)" }}>
            {(leads as Lead[]).length === 0 ? "Nenhum lead cadastrado ainda" : "Nenhum lead encontrado"}
          </p>
          <p className="text-sm mt-2" style={{ color: "oklch(0.45 0.008 255)" }}>
            {(leads as Lead[]).length === 0 ? "Comece cadastrando os primeiros leads da FebrabanTech 2026" : "Ajuste os filtros para ver mais leads"}
          </p>
          {(leads as Lead[]).length === 0 && (
            <Button onClick={() => setShowCreate(true)} className="mt-4 bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" /> Cadastrar primeiro lead
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(lead => (
            <LeadCard key={lead.id} lead={lead as Lead} onEdit={setEditLead} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-foreground">Novo Lead — FebrabanTech 2026</DialogTitle></DialogHeader>
          <LeadForm onClose={() => setShowCreate(false)} onSaved={handleSaved} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editLead} onOpenChange={open => { if (!open) setEditLead(null); }}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-foreground">Editar Lead</DialogTitle></DialogHeader>
          {editLead && <LeadForm lead={editLead} onClose={() => setEditLead(null)} onSaved={handleSaved} />}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
