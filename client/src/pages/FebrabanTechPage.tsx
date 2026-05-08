import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { trpc } from "@/lib/trpc";
import { Search, ExternalLink, Calendar, MapPin, Users, Mic2, Tag, Zap, Shield, Globe, Brain, CreditCard, Lock, Leaf, Scale, Rocket, StickyNote, Pin, PinOff, Trash2, Plus, Edit3, Check, X } from "lucide-react";
import { toast } from "sonner";

// ─── DATA ────────────────────────────────────────────────────────────────────

const EVENT_INFO = {
  dates: "24, 25 e 26 de Agosto de 2026",
  location: "Distrito Anhembi, São Paulo — Av. Olavo Fontoura, 1209 – Santana",
  theme: "Agentes inteligentes, liderança humana",
  edition: "36ª edição",
  area: "42.000 m²",
  visitors: "60.000+ esperados",
  stages: "6 palcos simultâneos",
  url: "https://febrabantech.febraban.org.br",
};

const SPEAKERS = [
  {
    name: "Joseph E. Stiglitz",
    role: "Prêmio Nobel de Economia",
    org: "Universidade de Columbia",
    type: "Internacional",
    relevance: "Economia digital e impacto da IA nos mercados financeiros",
    tags: ["Economia", "IA", "Regulação"],
  },
  {
    name: "Joel Mokyr",
    role: "Historiador Econômico",
    org: "Prêmio Nobel 2025",
    type: "Internacional",
    relevance: "Como inovação tecnológica impulsiona crescimento sustentado",
    tags: ["Inovação", "Economia", "Tecnologia"],
  },
  {
    name: "John Maeda",
    role: "Autor & Tecnólogo",
    org: "Referência global em design e tecnologia",
    type: "Internacional",
    relevance: "Traduz o impacto da tecnologia nos negócios e na sociedade",
    tags: ["Design", "Tecnologia", "Negócios"],
  },
  {
    name: "Radia Perlman",
    role: "Dell Technologies Fellow",
    org: "Dell Technologies",
    type: "Internacional",
    relevance: '"Mãe da internet" — criadora do protocolo STP. Foco em infraestrutura e segurança',
    tags: ["Infraestrutura", "Segurança", "Redes"],
  },
  {
    name: "Isaac Sidney",
    role: "Presidente",
    org: "Febraban",
    type: "Nacional",
    relevance: "Abertura e direcionamento estratégico do setor bancário brasileiro",
    tags: ["Bancário", "Regulação", "Estratégia"],
  },
  {
    name: "Milton Maluhy Filho",
    role: "CEO",
    org: "Itaú Unibanco",
    type: "Nacional",
    relevance: "Visão do maior banco privado do Brasil sobre IA e transformação digital",
    tags: ["Bancário", "IA", "Digital"],
  },
  {
    name: "Marcelo Noronha",
    role: "CEO",
    org: "Bradesco",
    type: "Nacional",
    relevance: "Estratégia de digitalização e uso de IA no Bradesco",
    tags: ["Bancário", "IA", "Digital"],
  },
  {
    name: "Tarciana Medeiros",
    role: "Presidente",
    org: "Banco do Brasil",
    type: "Nacional",
    relevance: "Transformação digital e inclusão financeira",
    tags: ["Bancário", "Inclusão", "Digital"],
  },
  {
    name: "Carlos Vieira",
    role: "Presidente",
    org: "Caixa Econômica Federal",
    type: "Nacional",
    relevance: "Inovação em banco público e serviços digitais",
    tags: ["Bancário", "Público", "Digital"],
  },
  {
    name: "Roberto Sallouti",
    role: "CEO",
    org: "BTG Pactual",
    type: "Nacional",
    relevance: "Fintech banking e estratégia digital do BTG",
    tags: ["Fintech", "Digital", "Investimentos"],
  },
];

const TRACKS = [
  {
    id: 1,
    title: "Engenharia do futuro: do humano ao híbrido na Era dos Agentes de IA",
    description: "A IA não está só automatizando tarefas; está modificando o jeito de trabalhar, criar e decidir. Como construir times e sistemas híbridos?",
    icon: Brain,
    color: "#8B5CF6",
    relevance: "ALTA",
    relevanceNote: "LIA é exatamente um agente de IA transacional — encaixa perfeitamente nesta trilha",
    tags: ["IA", "Agentes", "Futuro do Trabalho"],
  },
  {
    id: 2,
    title: "Open Finance: segurança e privacidade vs. interoperabilidade",
    description: "O Open Finance brasileiro entra em nova fase. Como equilibrar abertura de dados com proteção e privacidade?",
    icon: Globe,
    color: "#3B82F6",
    relevance: "ALTA",
    relevanceNote: "CoreFlow oferece flexibilidade multi-core sem fricção — resposta direta ao desafio de interoperabilidade",
    tags: ["Open Finance", "Segurança", "Dados"],
  },
  {
    id: 3,
    title: "Agentes de IA em rede: é o fim da Era dos Assistentes?",
    description: "Transição da era dos assistentes para a rede de agentes autônomos. O que muda para bancos e fintechs?",
    icon: Zap,
    color: "#E63946",
    relevance: "ALTA",
    relevanceNote: "LIA é o produto que materializa esta transição no setor financeiro — demo perfeita para esta trilha",
    tags: ["IA", "Agentes Autônomos", "Futuro"],
  },
  {
    id: 4,
    title: "Acesso à IA no setor financeiro",
    description: "Democratização e inclusão digital. Como levar IA a todos os segmentos e perfis de clientes bancários?",
    icon: Users,
    color: "#22C55E",
    relevance: "MÉDIA",
    relevanceNote: "CoreFlow torna infraestrutura AI Ready — habilitador para democratização da IA",
    tags: ["IA", "Inclusão", "Democratização"],
  },
  {
    id: 5,
    title: "Pix e meios de pagamento: próximos passos",
    description: "Pix Automático, Pix por aproximação e novos serviços. O que vem por aí nos meios de pagamento?",
    icon: CreditCard,
    color: "#C97B2A",
    relevance: "MÉDIA",
    relevanceNote: "LIA executa transações reais incluindo Pix — demonstração direta de valor",
    tags: ["Pix", "Pagamentos", "Inovação"],
  },
  {
    id: 6,
    title: "Blockchain e Tokenização",
    description: "Economia tokenizada e ativos digitais. Como o setor financeiro está se preparando para a tokenização?",
    icon: Tag,
    color: "#F59E0B",
    relevance: "BAIXA",
    relevanceNote: "Oportunidade futura de integração com CoreFlow",
    tags: ["Blockchain", "Tokenização", "DeFi"],
  },
  {
    id: 7,
    title: "Cibersegurança 360°",
    description: "Integração entre mundo físico e digital para prevenção de fraudes e proteção de dados bancários.",
    icon: Shield,
    color: "#EF4444",
    relevance: "ALTA",
    relevanceNote: "Segurança é o pilar #1 da Diletta — CoreFlow tem anti-fraude, alçadas e observabilidade nativas",
    tags: ["Segurança", "Fraude", "Compliance"],
  },
  {
    id: 8,
    title: "Sustentabilidade e ESG no setor financeiro",
    description: "Finanças verdes, impacto social e relatórios de sustentabilidade para instituições financeiras.",
    icon: Leaf,
    color: "#10B981",
    relevance: "BAIXA",
    relevanceNote: "Tangencial — CoreFlow pode reduzir custos operacionais (eficiência = sustentabilidade)",
    tags: ["ESG", "Sustentabilidade", "Impacto"],
  },
  {
    id: 9,
    title: "Regulação e Compliance",
    description: "Novas regras do Banco Central, LGPD, e o futuro do compliance no setor financeiro.",
    icon: Scale,
    color: "#6B7280",
    relevance: "MÉDIA",
    relevanceNote: "CoreFlow inclui regras de negócio e alçadas — compliance by design",
    tags: ["Regulação", "LGPD", "Compliance"],
  },
  {
    id: 10,
    title: "Fintechs & Startups",
    description: "Inovação, novos modelos de negócio e o ecossistema de startups financeiras no Brasil.",
    icon: Rocket,
    color: "#8B5CF6",
    relevance: "ALTA",
    relevanceNote: "Fintechs escaladas são ICP prioritário — CoreFlow + LIA são produtos feitos para elas",
    tags: ["Fintech", "Startup", "Inovação"],
  },
];

const COMPANIES = [
  { name: "Google", category: "Tecnologia / IA", role: "Patrocinador e parceiro de infraestrutura de IA", url: "https://cloud.google.com", relevance: "Parceria estratégica potencial para infra CoreFlow", tags: ["IA", "Cloud", "Infraestrutura"] },
  { name: "Guardsquare", category: "Segurança", role: "Segurança de aplicações móveis", url: "https://www.guardsquare.com", relevance: "Alinhamento com pilar de segurança da Diletta", tags: ["Segurança", "Mobile"] },
  { name: "Prove", category: "Identidade Digital", role: "Autenticação e identidade digital — patrocinador do Febraban SEC", url: "https://www.prove.com", relevance: "Complementar ao CoreFlow — autenticação + orquestração", tags: ["Autenticação", "Identidade", "Segurança"] },
  { name: "Febraban", category: "Organizadora", role: "Federação Brasileira de Bancos — organizadora do evento", url: "https://febraban.org.br", relevance: "Relacionamento institucional essencial", tags: ["Bancário", "Regulação"] },
  { name: "Itaú Unibanco", category: "Banco", role: "Maior banco privado do Brasil — CEO como keynote speaker", url: "https://www.itau.com.br", relevance: "ICP prioritário para CoreFlow e LIA", tags: ["Bancário", "Digital", "IA"] },
  { name: "Bradesco", category: "Banco", role: "Segundo maior banco privado — CEO como keynote speaker", url: "https://www.bradesco.com.br", relevance: "ICP prioritário — grande investidor em tecnologia", tags: ["Bancário", "Digital"] },
  { name: "Banco do Brasil", category: "Banco Público", role: "Maior banco público — Presidente como keynote speaker", url: "https://www.bb.com.br", relevance: "Oportunidade de parceria para setor público", tags: ["Bancário", "Público"] },
  { name: "Caixa Econômica Federal", category: "Banco Público", role: "Banco público com foco em habitação e FGTS", url: "https://www.caixa.gov.br", relevance: "Grande volume transacional — fit para CoreFlow", tags: ["Bancário", "Público"] },
  { name: "BTG Pactual", category: "Fintech/Banco", role: "Maior banco de investimentos da América Latina", url: "https://www.btgpactual.com", relevance: "Fintech banking — ICP ideal para LIA", tags: ["Fintech", "Investimentos", "Digital"] },
  { name: "Matera", category: "Core Banking", role: "Plataforma de core banking e BaaS", url: "https://www.matera.com", relevance: "Parceiro estratégico — CoreFlow já integra com Matera", tags: ["Core Banking", "BaaS", "Parceria"] },
];

const NEWS = [
  {
    title: "FebrabanTech 2026 destaca parceria entre IA autônoma e liderança humana",
    summary: "O evento deste ano tem como tema central 'Agentes inteligentes, liderança humana', refletindo a transição do setor financeiro para uma era de agentes de IA autônomos que trabalham em colaboração com equipes humanas.",
    date: "Março 2026",
    category: "Tema do Evento",
    url: "https://febrabantech.febraban.org.br/febrabantech/noticias/febraban-tech-2026-destaca-parceria-entre-ia-autonoma-e-lideranca-humana",
    tags: ["IA", "Tema", "Agentes"],
  },
  {
    title: "FebrabanTech 2026 abre inscrições para congressistas",
    summary: "As inscrições para a 36ª edição do maior evento de tecnologia do setor financeiro da América Latina estão abertas. O evento acontece no novo Distrito Anhembi, com espaço 71% maior.",
    date: "Fevereiro 2026",
    category: "Inscrições",
    url: "https://febrabantech.febraban.org.br/febrabantech/noticias/febraban-tech-2026-abre-inscricoes-para-congressistas",
    tags: ["Inscrições", "Logística"],
  },
  {
    title: "Novo local: Distrito Anhembi amplia capacidade em 71%",
    summary: "A mudança para o Distrito Anhembi permite acomodar mais de 60.000 visitantes nos 3 dias de evento, com 42.000 m² de área e 6 palcos simultâneos no novo Auditório Febraban.",
    date: "Janeiro 2026",
    category: "Logística",
    url: "https://febrabantech.febraban.org.br",
    tags: ["Local", "Capacidade", "Logística"],
  },
  {
    title: "Joseph Stiglitz e Radia Perlman confirmados como keynote speakers",
    summary: "O Prêmio Nobel de Economia Joseph Stiglitz e Radia Perlman, conhecida como 'mãe da internet', estão entre os keynote speakers internacionais confirmados para 2026.",
    date: "Abril 2026",
    category: "Speakers",
    url: "https://febrabantech.febraban.org.br",
    tags: ["Speakers", "Internacional", "IA"],
  },
  {
    title: "CEOs dos principais bancos brasileiros confirmados",
    summary: "Os presidentes do Itaú, Bradesco, Banco do Brasil, Caixa Econômica Federal e BTG Pactual confirmaram presença como keynote speakers, tornando o evento o maior encontro de lideranças do setor financeiro.",
    date: "Abril 2026",
    category: "Speakers",
    url: "https://febrabantech.febraban.org.br",
    tags: ["Speakers", "Bancos", "Liderança"],
  },
];

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

const RELEVANCE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  ALTA:  { bg: "rgba(230,57,70,0.12)",  text: "#E63946", label: "Alta Relevância" },
  MÉDIA: { bg: "rgba(59,130,246,0.12)", text: "#3B82F6", label: "Média Relevância" },
  BAIXA: { bg: "rgba(107,114,128,0.1)", text: "#6B7280", label: "Baixa Relevância" },
};

const cardStyle: React.CSSProperties = {
  background: "rgba(15,18,40,0.85)",
  border: "1px solid rgba(255,255,255,0.06)",
  borderRadius: "16px",
  padding: "20px",
  backdropFilter: "blur(8px)",
  transition: "border-color 0.2s",
};

function TagBadge({ tag }: { tag: string }) {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full"
      style={{ background: "rgba(255,255,255,0.05)", color: "#475569", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      {tag}
    </span>
  );
}

// ─── NOTE CARD COMPONENT ─────────────────────────────────────────────────────

function NoteCard({
  note,
  editingId,
  editContent,
  setEditingId,
  setEditContent,
  onUpdate,
  onDelete,
  onTogglePin,
}: {
  note: { id: number; content: string; category: string; authorName: string; pinned: boolean; createdAt: Date };
  editingId: number | null;
  editContent: string;
  setEditingId: (id: number | null) => void;
  setEditContent: (v: string) => void;
  onUpdate: (id: number, content: string) => void;
  onDelete: (id: number) => void;
  onTogglePin: (id: number, pinned: boolean) => void;
}) {
  const catStyle = NOTE_CATEGORY_COLORS[note.category] ?? { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" };
  const isEditing = editingId === note.id;

  return (
    <div
      className="rounded-2xl p-4 transition-all"
      style={{
        background: note.pinned ? "oklch(0.13 0.015 255)" : "oklch(0.11 0.010 255)",
        border: note.pinned ? "1px solid rgba(201,123,42,0.25)" : "1px solid oklch(0.18 0.010 255)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize"
            style={{ background: catStyle.bg, color: catStyle.text, border: `1px solid ${catStyle.text}30` }}
          >
            {note.category}
          </span>
          {note.pinned && (
            <span className="text-xs" style={{ color: "#C97B2A" }}>★ Fixada</span>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onTogglePin(note.id, !note.pinned)}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: note.pinned ? "#C97B2A" : "oklch(0.35 0.008 255)" }}
            title={note.pinned ? "Desafixar" : "Fixar"}
          >
            {note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => { setEditingId(note.id); setEditContent(note.content); }}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: "oklch(0.35 0.008 255)" }}
            title="Editar"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            className="p-1.5 rounded-lg transition-all"
            style={{ color: "oklch(0.35 0.008 255)" }}
            title="Excluir"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      {isEditing ? (
        <div>
          <textarea
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
            rows={3}
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none resize-none mb-2"
            style={{ background: "oklch(0.09 0.010 255)", border: "1px solid oklch(0.22 0.010 255)", color: "#e2e8f0" }}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => onUpdate(note.id, editContent)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: "rgba(34,197,94,0.12)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.25)" }}
            >
              <Check className="h-3 w-3" /> Salvar
            </button>
            <button
              onClick={() => setEditingId(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: "rgba(255,255,255,0.04)", color: "oklch(0.45 0.008 255)", border: "1px solid oklch(0.18 0.010 255)" }}
            >
              <X className="h-3 w-3" /> Cancelar
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "#94a3b8" }}>{note.content}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: "1px solid oklch(0.16 0.010 255)" }}>
        <span className="text-xs" style={{ color: "oklch(0.35 0.008 255)" }}>{note.authorName}</span>
        <span className="text-xs" style={{ color: "oklch(0.30 0.008 255)" }}>
          {new Date(note.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}

type TabId = "overview" | "tracks" | "speakers" | "companies" | "news" | "notes";

const NOTE_CATEGORIES = ["geral", "estratégia", "parceria", "lead", "concorrência", "produto", "logística"];

const NOTE_CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  geral:         { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" },
  estratégia:    { bg: "rgba(230,57,70,0.12)",   text: "#E63946" },
  parceria:      { bg: "rgba(59,130,246,0.12)",  text: "#3B82F6" },
  lead:          { bg: "rgba(34,197,94,0.10)",   text: "#22C55E" },
  concorrência:  { bg: "rgba(239,68,68,0.10)",   text: "#EF4444" },
  produto:       { bg: "rgba(139,92,246,0.12)",  text: "#8B5CF6" },
  logística:     { bg: "rgba(201,123,42,0.12)",  text: "#C97B2A" },
};

export default function FebrabanTechPage() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [search, setSearch] = useState("");

  // Notes state
  const { data: notes = [], refetch: refetchNotes } = trpc.fairNotes.list.useQuery();
  const createNote = trpc.fairNotes.create.useMutation({ onSuccess: () => { refetchNotes(); setNewNoteContent(""); setNewNoteCategory("geral"); toast.success("Anotação salva!"); }, onError: () => toast.error("Erro ao salvar") });
  const updateNote = trpc.fairNotes.update.useMutation({ onSuccess: () => { refetchNotes(); setEditingId(null); toast.success("Atualizado!"); } });
  const deleteNote = trpc.fairNotes.delete.useMutation({ onSuccess: () => { refetchNotes(); toast.success("Removido!"); } });
  const togglePin  = trpc.fairNotes.togglePin.useMutation({ onSuccess: () => refetchNotes() });

  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNoteCategory, setNewNoteCategory] = useState("geral");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [noteSearch, setNoteSearch] = useState("");
  const [noteCatFilter, setNoteCatFilter] = useState("all");
  const [relevanceFilter, setRelevanceFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "overview", label: "Visão Geral" },
    { id: "tracks", label: "Trilhas", count: TRACKS.length },
    { id: "speakers", label: "Speakers", count: SPEAKERS.length },
    { id: "companies", label: "Empresas", count: COMPANIES.length },
    { id: "news", label: "Notícias", count: NEWS.length },
    { id: "notes", label: "Anotações", count: notes.length },
  ];

  const filteredNotes = notes.filter((n: any) => {
    if (noteCatFilter !== "all" && n.category !== noteCatFilter) return false;
    if (noteSearch && !n.content.toLowerCase().includes(noteSearch.toLowerCase())) return false;
    return true;
  });
  const pinnedNotes = filteredNotes.filter((n: any) => n.pinned);
  const unpinnedNotes = filteredNotes.filter((n: any) => !n.pinned);

  const filteredTracks = TRACKS.filter(t => {
    if (relevanceFilter !== "all" && t.relevance !== relevanceFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filteredSpeakers = SPEAKERS.filter(s => {
    if (typeFilter !== "all" && s.type !== typeFilter) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.org.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filteredCompanies = COMPANIES.filter(c => {
    if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.role.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filteredNews = NEWS.filter(n => {
    if (categoryFilter !== "all" && n.category !== categoryFilter) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.summary.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AppLayout title="FebrabanTech 2026" subtitle="Informações estratégicas sobre o maior evento de tecnologia financeira da América Latina">

      {/* Event Hero Card */}
      <div
        className="mb-6 rounded-2xl p-6 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(230,57,70,0.08) 0%, rgba(15,18,40,0.95) 60%)",
          border: "1px solid rgba(230,57,70,0.2)",
        }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5" style={{
          background: "radial-gradient(circle, #E63946 0%, transparent 70%)",
          transform: "translate(30%, -30%)",
        }} />
        <div className="relative z-10">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "rgba(230,57,70,0.15)", color: "#E63946", border: "1px solid rgba(230,57,70,0.3)" }}>
                  {EVENT_INFO.edition}
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.25)" }}>
                  Inscrições Abertas
                </span>
              </div>
              <h2 className="text-2xl font-black mb-1" style={{ color: "#f1f5f9" }}>FebrabanTech 2026</h2>
              <p className="text-base font-medium mb-4" style={{ color: "#E63946" }}>"{EVENT_INFO.theme}"</p>
              <div className="flex flex-wrap gap-4 text-sm" style={{ color: "#64748b" }}>
                <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{EVENT_INFO.dates}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Distrito Anhembi, São Paulo</span>
                <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{EVENT_INFO.visitors}</span>
              </div>
            </div>
            <a
              href={EVENT_INFO.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: "rgba(230,57,70,0.12)", border: "1px solid rgba(230,57,70,0.3)", color: "#E63946" }}
            >
              Site Oficial <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
            {[
              { label: "Área", value: EVENT_INFO.area },
              { label: "Visitantes", value: "60.000+" },
              { label: "Palcos", value: EVENT_INFO.stages.split(" ")[0] + " palcos" },
              { label: "Trilhas", value: `${TRACKS.length} trilhas` },
            ].map(stat => (
              <div key={stat.label} className="text-center p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <p className="text-lg font-black" style={{ color: "#e2e8f0" }}>{stat.value}</p>
                <p className="text-xs mt-0.5" style={{ color: "#475569" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 p-1 rounded-xl overflow-x-auto" style={{ background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.05)" }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setSearch(""); setRelevanceFilter("all"); setTypeFilter("all"); setCategoryFilter("all"); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
            style={activeTab === tab.id ? {
              background: "rgba(230,57,70,0.15)",
              color: "#E63946",
              border: "1px solid rgba(230,57,70,0.25)",
            } : {
              color: "#475569",
              border: "1px solid transparent",
            }}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)", color: "#374151" }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search Bar (for non-overview tabs) */}
      {activeTab !== "overview" && (
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#475569" }} />
            <input
              type="text"
              placeholder="Buscar..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
              style={{ background: "rgba(15,18,40,0.9)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0" }}
            />
          </div>

          {activeTab === "tracks" && (
            <div className="flex gap-2">
              {["all", "ALTA", "MÉDIA", "BAIXA"].map(r => (
                <button
                  key={r}
                  onClick={() => setRelevanceFilter(r)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={relevanceFilter === r ? {
                    background: r === "all" ? "rgba(230,57,70,0.15)" : `${RELEVANCE_STYLE[r]?.bg}`,
                    color: r === "all" ? "#E63946" : RELEVANCE_STYLE[r]?.text,
                    border: `1px solid ${r === "all" ? "rgba(230,57,70,0.3)" : `${RELEVANCE_STYLE[r]?.text}40`}`,
                  } : { background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569" }}
                >
                  {r === "all" ? "Todas" : RELEVANCE_STYLE[r]?.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === "speakers" && (
            <div className="flex gap-2">
              {["all", "Nacional", "Internacional"].map(t => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={typeFilter === t ? {
                    background: "rgba(230,57,70,0.15)", color: "#E63946", border: "1px solid rgba(230,57,70,0.3)",
                  } : { background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569" }}
                >
                  {t === "all" ? "Todos" : t}
                </button>
              ))}
            </div>
          )}

          {(activeTab === "companies" || activeTab === "news") && (
            <div className="flex gap-2 flex-wrap">
              {(activeTab === "companies"
                ? ["all", ...Array.from(new Set(COMPANIES.map(c => c.category)))]
                : ["all", ...Array.from(new Set(NEWS.map(n => n.category)))]
              ).map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={categoryFilter === cat ? {
                    background: "rgba(230,57,70,0.15)", color: "#E63946", border: "1px solid rgba(230,57,70,0.3)",
                  } : { background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569" }}
                >
                  {cat === "all" ? "Todas" : cat}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── OVERVIEW TAB ── */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {/* Strategic Alignment */}
          <div style={cardStyle}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: "#94a3b8" }}>Alinhamento Estratégico CoreFlow + LIA</h3>
            <div className="space-y-3">
              {[
                { pilar: "Segurança", tema: "Cibersegurança 360°", match: "CoreFlow tem anti-fraude, alçadas e observabilidade nativas", color: "#E63946" },
                { pilar: "Flexibilidade Multi-Core", tema: "Open Finance: interoperabilidade", match: "CoreFlow é independente do core bancário — zero lock-in", color: "#3B82F6" },
                { pilar: "Independência Técnica", tema: "Engenharia do futuro: IA híbrida", match: "Múltiplos parceiros sem fricção — arquitetura modular", color: "#8B5CF6" },
                { pilar: "AI Ready", tema: "Agentes de IA em rede", match: "LIA é o agente transacional que o mercado está buscando", color: "#22C55E" },
                { pilar: "Ganhos de Escala", tema: "Fintechs & Startups", match: "Produtos e serviços mais relevantes e mais rápidos", color: "#C97B2A" },
              ].map(item => (
                <div key={item.pilar} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="w-1 h-full min-h-[40px] rounded-full flex-shrink-0 mt-0.5" style={{ background: item.color, opacity: 0.7 }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: `${item.color}15`, color: item.color, border: `1px solid ${item.color}30` }}>
                        {item.pilar}
                      </span>
                      <span className="text-xs" style={{ color: "#374151" }}>→</span>
                      <span className="text-xs font-medium" style={{ color: "#64748b" }}>{item.tema}</span>
                    </div>
                    <p className="text-xs" style={{ color: "#475569" }}>{item.match}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Trilhas de Alta Relevância", value: TRACKS.filter(t => t.relevance === "ALTA").length, color: "#E63946" },
              { label: "Keynote Speakers", value: SPEAKERS.length, color: "#3B82F6" },
              { label: "Empresas Mapeadas", value: COMPANIES.length, color: "#22C55E" },
              { label: "Dias para a Feira", value: Math.max(0, Math.ceil((new Date("2026-08-24").getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))), color: "#C97B2A" },
            ].map(stat => (
              <div key={stat.label} style={{ ...cardStyle, textAlign: "center", padding: "16px" }}>
                <p className="text-3xl font-black" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs mt-1" style={{ color: "#475569" }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TRACKS TAB ── */}
      {activeTab === "tracks" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTracks.map(track => {
            const IconComp = track.icon;
            const rel = RELEVANCE_STYLE[track.relevance];
            return (
              <div key={track.id} style={cardStyle} className="hover:border-opacity-20 transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${track.color}15`, border: `1px solid ${track.color}25` }}>
                    <IconComp className="h-4 w-4" style={{ color: track.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug" style={{ color: "#e2e8f0" }}>{track.title}</p>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: rel.bg, color: rel.text, border: `1px solid ${rel.text}30` }}>
                        {rel.label}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-xs mb-3 leading-relaxed" style={{ color: "#475569" }}>{track.description}</p>
                <div className="p-2.5 rounded-lg mb-3" style={{ background: `${track.color}08`, border: `1px solid ${track.color}15` }}>
                  <p className="text-xs" style={{ color: track.color }}>
                    <span className="font-semibold">Relevância para Diletta: </span>{track.relevanceNote}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {track.tags.map(tag => <TagBadge key={tag} tag={tag} />)}
                </div>
              </div>
            );
          })}
          {filteredTracks.length === 0 && (
            <div className="col-span-2 text-center py-12" style={{ color: "#475569" }}>Nenhuma trilha encontrada com os filtros aplicados.</div>
          )}
        </div>
      )}

      {/* ── SPEAKERS TAB ── */}
      {activeTab === "speakers" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSpeakers.map(speaker => (
            <div key={speaker.name} style={cardStyle}>
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-black"
                  style={{ background: "rgba(230,57,70,0.1)", border: "1px solid rgba(230,57,70,0.2)", color: "#E63946" }}
                >
                  {speaker.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>{speaker.name}</p>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                      style={speaker.type === "Internacional"
                        ? { background: "rgba(139,92,246,0.12)", color: "#8B5CF6", border: "1px solid rgba(139,92,246,0.25)" }
                        : { background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.25)" }
                      }
                    >
                      {speaker.type}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: "#E63946" }}>{speaker.role}</p>
                  <p className="text-xs" style={{ color: "#475569" }}>{speaker.org}</p>
                </div>
              </div>
              <p className="text-xs mb-3 leading-relaxed" style={{ color: "#374151" }}>{speaker.relevance}</p>
              <div className="flex flex-wrap gap-1.5">
                {speaker.tags.map(tag => <TagBadge key={tag} tag={tag} />)}
              </div>
            </div>
          ))}
          {filteredSpeakers.length === 0 && (
            <div className="col-span-3 text-center py-12" style={{ color: "#475569" }}>Nenhum speaker encontrado.</div>
          )}
        </div>
      )}

      {/* ── COMPANIES TAB ── */}
      {activeTab === "companies" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCompanies.map(company => (
            <div key={company.name} style={cardStyle}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <p className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>{company.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block" style={{ background: "rgba(255,255,255,0.04)", color: "#475569", border: "1px solid rgba(255,255,255,0.06)" }}>
                    {company.category}
                  </span>
                </div>
                <a
                  href={company.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg transition-all flex-shrink-0"
                  style={{ background: "rgba(255,255,255,0.04)", color: "#475569" }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="text-xs mb-2" style={{ color: "#475569" }}>{company.role}</p>
              <div className="p-2.5 rounded-lg mb-3" style={{ background: "rgba(230,57,70,0.06)", border: "1px solid rgba(230,57,70,0.1)" }}>
                <p className="text-xs" style={{ color: "#94a3b8" }}>
                  <span className="font-semibold text-red-400">Oportunidade: </span>{company.relevance}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {company.tags.map(tag => <TagBadge key={tag} tag={tag} />)}
              </div>
            </div>
          ))}
          {filteredCompanies.length === 0 && (
            <div className="col-span-2 text-center py-12" style={{ color: "#475569" }}>Nenhuma empresa encontrada.</div>
          )}
        </div>
      )}

      {/* ── NOTES TAB ── */}
      {activeTab === "notes" && (
        <div className="space-y-5">
          {/* New Note Form */}
          <div
            className="rounded-2xl p-5"
            style={{ background: "oklch(0.11 0.010 255)", border: "1px solid oklch(0.18 0.010 255)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <StickyNote className="h-4 w-4" style={{ color: "#E63946" }} />
              <span className="text-sm font-semibold" style={{ color: "#e2e8f0" }}>Nova Anotação</span>
            </div>
            <textarea
              value={newNoteContent}
              onChange={e => setNewNoteContent(e.target.value)}
              placeholder="Escreva sua anotação sobre a feira, leads, estratégia, parceiros..."
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none mb-3"
              style={{ background: "oklch(0.09 0.010 255)", border: "1px solid oklch(0.20 0.010 255)", color: "#e2e8f0" }}
            />
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex gap-2 flex-wrap">
                {NOTE_CATEGORIES.map(cat => {
                  const style = NOTE_CATEGORY_COLORS[cat] ?? { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" };
                  return (
                    <button
                      key={cat}
                      onClick={() => setNewNoteCategory(cat)}
                      className="px-2.5 py-1 rounded-full text-xs font-medium capitalize transition-all"
                      style={newNoteCategory === cat
                        ? { background: style.bg, color: style.text, border: `1px solid ${style.text}40` }
                        : { background: "oklch(0.09 0.010 255)", color: "oklch(0.40 0.008 255)", border: "1px solid oklch(0.18 0.010 255)" }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => { if (newNoteContent.trim()) createNote.mutate({ content: newNoteContent.trim(), category: newNoteCategory }); }}
                disabled={!newNoteContent.trim() || createNote.isPending}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{ background: newNoteContent.trim() ? "rgba(230,57,70,0.15)" : "rgba(255,255,255,0.03)", color: newNoteContent.trim() ? "#E63946" : "oklch(0.35 0.008 255)", border: `1px solid ${newNoteContent.trim() ? "rgba(230,57,70,0.3)" : "oklch(0.18 0.010 255)"}` }}
              >
                <Plus className="h-3.5 w-3.5" /> Salvar
              </button>
            </div>
          </div>

          {/* Search + Filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "#475569" }} />
              <input
                type="text"
                placeholder="Buscar anotações..."
                value={noteSearch}
                onChange={e => setNoteSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
                style={{ background: "rgba(15,18,40,0.9)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0" }}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setNoteCatFilter("all")}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                style={noteCatFilter === "all" ? { background: "rgba(230,57,70,0.15)", color: "#E63946", border: "1px solid rgba(230,57,70,0.3)" } : { background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569" }}
              >Todas</button>
              {NOTE_CATEGORIES.map(cat => {
                const s = NOTE_CATEGORY_COLORS[cat] ?? { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" };
                return (
                  <button key={cat} onClick={() => setNoteCatFilter(cat)} className="px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all"
                    style={noteCatFilter === cat ? { background: s.bg, color: s.text, border: `1px solid ${s.text}40` } : { background: "rgba(15,18,40,0.8)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569" }}
                  >{cat}</button>
                );
              })}
            </div>
          </div>

          {/* Pinned Notes */}
          {pinnedNotes.length > 0 && (
            <div>
              <p className="text-xs font-semibold mb-3 flex items-center gap-1.5" style={{ color: "#C97B2A" }}>
                <Pin className="h-3.5 w-3.5" /> Fixadas ({pinnedNotes.length})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pinnedNotes.map((note: any) => (
                  <NoteCard key={note.id} note={note} editingId={editingId} editContent={editContent}
                    setEditingId={setEditingId} setEditContent={setEditContent}
                    onUpdate={(id, content) => updateNote.mutate({ id, content })}
                    onDelete={(id) => deleteNote.mutate({ id })}
                    onTogglePin={(id, pinned) => togglePin.mutate({ id, pinned })}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Regular Notes */}
          {unpinnedNotes.length > 0 ? (
            <div>
              {pinnedNotes.length > 0 && (
                <p className="text-xs font-semibold mb-3" style={{ color: "oklch(0.40 0.008 255)" }}>Todas as anotações</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unpinnedNotes.map((note: any) => (
                  <NoteCard key={note.id} note={note} editingId={editingId} editContent={editContent}
                    setEditingId={setEditingId} setEditContent={setEditContent}
                    onUpdate={(id, content) => updateNote.mutate({ id, content })}
                    onDelete={(id) => deleteNote.mutate({ id })}
                    onTogglePin={(id, pinned) => togglePin.mutate({ id, pinned })}
                  />
                ))}
              </div>
            </div>
          ) : filteredNotes.length === 0 && (
            <div className="text-center py-16" style={{ color: "#475569" }}>
              <StickyNote className="h-10 w-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma anotação ainda.</p>
              <p className="text-xs mt-1 opacity-60">Use o formulário acima para registrar insights, leads e estratégias.</p>
            </div>
          )}
        </div>
      )}

      {/* ── NEWS TAB ── */}
      {activeTab === "news" && (
        <div className="space-y-4">
          {filteredNews.map((news, i) => (
            <a
              key={i}
              href={news.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block transition-all"
              style={{ ...cardStyle, textDecoration: "none" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "rgba(230,57,70,0.12)", color: "#E63946", border: "1px solid rgba(230,57,70,0.25)" }}>
                      {news.category}
                    </span>
                    <span className="text-xs" style={{ color: "#374151" }}>{news.date}</span>
                  </div>
                  <p className="text-sm font-semibold mb-2" style={{ color: "#e2e8f0" }}>{news.title}</p>
                  <p className="text-xs leading-relaxed mb-3" style={{ color: "#475569" }}>{news.summary}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {news.tags.map(tag => <TagBadge key={tag} tag={tag} />)}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 flex-shrink-0 mt-1" style={{ color: "#374151" }} />
              </div>
            </a>
          ))}
          {filteredNews.length === 0 && (
            <div className="text-center py-12" style={{ color: "#475569" }}>Nenhuma notícia encontrada.</div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
