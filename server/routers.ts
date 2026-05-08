import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  getAllActions,
  getActionById,
  createAction,
  updateAction,
  deleteAction,
  getCommentsByActionId,
  createComment,
  getRecentActivity,
  logActivity,
  getAllGoals,
  updateGoal,
  getAllFairNotes,
  createFairNote,
  updateFairNote,
  deleteFairNote,
  toggleFairNotePin,
  getDependenciesForAction,
  getDependentsOfAction,
  addActionDependency,
  removeActionDependency,
  getAllDependencies,
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  getSetting,
  setSetting,
} from "./db";

const actionStatusEnum = z.enum(["pending", "in_progress", "done", "blocked", "cancelled"]);
const actionPriorityEnum = z.enum(["low", "medium", "high", "critical"]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  actions: router({
    list: publicProcedure.query(async () => getAllActions()),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getActionById(input.id)),

    create: publicProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        month: z.string(),
        startDate: z.string(),
        endDate: z.string().optional(),
        channel: z.string(),
        status: actionStatusEnum.optional(),
        priority: actionPriorityEnum.optional(),
        assignee: z.string().optional(),
        metrics: z.string().optional(),
        notes: z.string().optional(),
        meetingNotes: z.string().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await createAction({ ...input, status: input.status ?? "pending", priority: input.priority ?? "medium" });
        await logActivity({ actorName: ctx.user?.name ?? "Sistema", eventType: "action_created", description: `Nova ação criada: "${input.title}"` });
        return { success: true };
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
        month: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        channel: z.string().optional(),
        status: actionStatusEnum.optional(),
        priority: actionPriorityEnum.optional(),
        assignee: z.string().optional(),
        metrics: z.string().optional(),
        notes: z.string().optional(),
        meetingNotes: z.string().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const existing = await getActionById(id);
        await updateAction(id, data);
        const actorName = ctx.user?.name ?? "Sistema";
        const statusLabels: Record<string, string> = { pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado" };
        if (data.status && existing?.status !== data.status) {
          await logActivity({ actionId: id, actorName, eventType: "status_changed", description: `Status de "${existing?.title}" alterado para "${statusLabels[data.status] ?? data.status}"` });
        } else {
          await logActivity({ actionId: id, actorName, eventType: "action_updated", description: `Ação "${existing?.title ?? id}" atualizada` });
        }
        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const existing = await getActionById(input.id);
        await deleteAction(input.id);
        await logActivity({ actionId: input.id, actorName: ctx.user?.name ?? "Sistema", eventType: "action_deleted", description: `Ação "${existing?.title ?? input.id}" arquivada` });
        return { success: true };
      }),

    getComments: publicProcedure
      .input(z.object({ actionId: z.number() }))
      .query(async ({ input }) => getCommentsByActionId(input.actionId)),

    addComment: publicProcedure
      .input(z.object({ actionId: z.number(), content: z.string().min(1), authorName: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const authorName = input.authorName ?? ctx.user?.name ?? "Usuário";
        await createComment({ actionId: input.actionId, content: input.content, authorName });
        const existing = await getActionById(input.actionId);
        await logActivity({ actionId: input.actionId, actorName: authorName, eventType: "comment_added", description: `Comentário adicionado em "${existing?.title ?? input.actionId}"` });
        return { success: true };
      }),
  }),

  activity: router({
    recent: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => getRecentActivity(input.limit ?? 20)),
  }),

  goals: router({
    list: publicProcedure.query(async () => getAllGoals()),

    update: publicProcedure
      .input(z.object({ key: z.string(), current: z.number().min(0) }))
      .mutation(async ({ input, ctx }) => {
        await updateGoal(input.key, input.current);
        await logActivity({ actorName: ctx.user?.name ?? "Sistema", eventType: "goal_updated", description: `Meta "${input.key}" atualizada para ${input.current}` });
        return { success: true };
      }),
  }),

  quickStatus: router({
    update: publicProcedure
      .input(z.object({ id: z.number(), status: z.enum(["pending", "in_progress", "done", "blocked", "cancelled"]) }))
      .mutation(async ({ input, ctx }) => {
        const existing = await getActionById(input.id);
        await updateAction(input.id, { status: input.status });
        const statusLabels: Record<string, string> = { pending: "Pendente", in_progress: "Em Progresso", done: "Concluído", blocked: "Bloqueado", cancelled: "Cancelado" };
        await logActivity({ actionId: input.id, actorName: ctx.user?.name ?? "Sistema", eventType: "status_changed", description: `Status de "${existing?.title}" alterado para "${statusLabels[input.status] ?? input.status}"` });
        return { success: true };
      }),
  }),

  fairNotes: router({
    list: publicProcedure.query(async () => getAllFairNotes()),

    create: publicProcedure
      .input(z.object({
        content: z.string().min(1),
        category: z.string().optional(),
        authorName: z.string().optional(),
        pinned: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await createFairNote({
          content: input.content,
          category: input.category ?? "geral",
          authorName: input.authorName ?? ctx.user?.name ?? "Você",
          pinned: input.pinned ?? false,
        });
        return { success: true };
      }),

    update: publicProcedure
      .input(z.object({ id: z.number(), content: z.string().min(1) }))
      .mutation(async ({ input }) => {
        await updateFairNote(input.id, input.content);
        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFairNote(input.id);
        return { success: true };
      }),

    togglePin: publicProcedure
      .input(z.object({ id: z.number(), pinned: z.boolean() }))
      .mutation(async ({ input }) => {
        await toggleFairNotePin(input.id, input.pinned);
        return { success: true };
      }),
  }),

  // ─── Dependencies ────────────────────────────────────────────────────────
  dependencies: router({
    listAll: publicProcedure.query(async () => getAllDependencies()),

    forAction: publicProcedure
      .input(z.object({ actionId: z.number() }))
      .query(async ({ input }) => getDependenciesForAction(input.actionId)),

    dependents: publicProcedure
      .input(z.object({ actionId: z.number() }))
      .query(async ({ input }) => getDependentsOfAction(input.actionId)),

    add: publicProcedure
      .input(z.object({ actionId: z.number(), dependsOnId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (input.actionId === input.dependsOnId) {
          throw new Error("Uma ação não pode depender de si mesma");
        }
        await addActionDependency({ actionId: input.actionId, dependsOnId: input.dependsOnId });
        const [actionA, actionB] = await Promise.all([getActionById(input.actionId), getActionById(input.dependsOnId)]);
        await logActivity({
          actorName: ctx.user?.name ?? "Sistema",
          eventType: "dependency_added",
          description: `Dependência criada: "${actionA?.title}" depende de "${actionB?.title}"`,
        });
        return { success: true };
      }),

    remove: publicProcedure
      .input(z.object({ actionId: z.number(), dependsOnId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await removeActionDependency(input.actionId, input.dependsOnId);
        const [actionA, actionB] = await Promise.all([getActionById(input.actionId), getActionById(input.dependsOnId)]);
        await logActivity({
          actorName: ctx.user?.name ?? "Sistema",
          eventType: "dependency_removed",
          description: `Dependência removida: "${actionA?.title}" e "${actionB?.title}"`,
        });
        return { success: true };
      }),
  }),

  // ─── Leads ───────────────────────────────────────────────────────────────
  leads: router({
    list: publicProcedure.query(async () => getAllLeads()),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getLeadById(input.id)),

    create: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        company: z.string().min(1),
        role: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        interest: z.enum(["coreflow", "lia", "both", "undefined"]).optional(),
        temperature: z.enum(["hot", "warm", "cold"]).optional(),
        status: z.enum(["new", "contacted", "demo_scheduled", "proposal", "closed_won", "closed_lost"]).optional(),
        nextAction: z.string().optional(),
        notes: z.string().optional(),
        capturedAt: z.string().optional(),
        capturedBy: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await createLead({
          ...input,
          interest: input.interest ?? "undefined",
          temperature: input.temperature ?? "warm",
          status: input.status ?? "new",
          capturedBy: input.capturedBy ?? ctx.user?.name ?? "Você",
        });
        await logActivity({
          actorName: ctx.user?.name ?? "Sistema",
          eventType: "lead_created",
          description: `Novo lead cadastrado: "${input.name}" (${input.company})`,
        });
        return { success: true };
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        company: z.string().min(1).optional(),
        role: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        interest: z.enum(["coreflow", "lia", "both", "undefined"]).optional(),
        temperature: z.enum(["hot", "warm", "cold"]).optional(),
        status: z.enum(["new", "contacted", "demo_scheduled", "proposal", "closed_won", "closed_lost"]).optional(),
        nextAction: z.string().optional(),
        notes: z.string().optional(),
        capturedAt: z.string().optional(),
        capturedBy: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const existing = await getLeadById(id);
        await updateLead(id, data);
        await logActivity({
          actorName: ctx.user?.name ?? "Sistema",
          eventType: "lead_updated",
          description: `Lead "${existing?.name ?? id}" atualizado`,
        });
        return { success: true };
      }),

    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const existing = await getLeadById(input.id);
        await deleteLead(input.id);
        await logActivity({
          actorName: ctx.user?.name ?? "Sistema",
          eventType: "lead_deleted",
          description: `Lead "${existing?.name ?? input.id}" removido`,
        });
        return { success: true };
      }),
  }),

  // ─── Settings (Modo Leitura) ─────────────────────────────────────────────
  settings: router({
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        const value = await getSetting(input.key);
        return { value };
      }),

    set: publicProcedure
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        await setSetting(input.key, input.value);
        return { success: true };
      }),

    verifyReadPassword: publicProcedure
      .input(z.object({ password: z.string() }))
      .mutation(async ({ input }) => {
        const storedPassword = await getSetting("read_password");
        // Default password if not set
        const effectivePassword = storedPassword ?? "febrabantech2026";
        const isValid = input.password === effectivePassword;
        return { valid: isValid };
      }),
  }),

  seed: router({
    run: publicProcedure.mutation(async () => {
      const existing = await getAllActions();
      if (existing.length > 0) return { seeded: false, message: "Dados já existem" };

      const seedData = [
        { title: "Higienização do CRM", description: "Exportar os 5.000 leads. Limpar emails inválidos. Segmentar em duas listas: (A) Já clientes/Conversados e (B) Frios/Primeiro Contato.", month: "Maio", startDate: "13 Mai", endDate: "17 Mai", channel: "CRM (Pipedrive/Outro)", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "5.000 leads segmentados", notes: "Crucial para não queimar domínio de email", sortOrder: 1 },
        { title: "Configurar Ferramenta de Email Marketing", description: "Escolher e configurar plataforma (RD Station, Mailchimp, HubSpot). Configurar domínio de envio (SPF, DKIM, DMARC). Criar templates base alinhados ao Design System.", month: "Maio", startDate: "13 Mai", endDate: "20 Mai", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "Plataforma configurada e testada", notes: "Orçamento: R$ 200-400/mês para ferramenta", sortOrder: 2 },
        { title: "Criar Landing Page Principal", description: "Landing page de pré-cadastro para a FebrabanTech 2026. Headline: 'Venha ver o futuro do banking em operação'. Formulário de agendamento de demo. Seção de produtos CoreFlow e LIA.", month: "Maio", startDate: "13 Mai", endDate: "24 Mai", channel: "Website / Landing Page", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "Landing page ao ar com formulário funcional", notes: "Usar Design System: Dark Theme, Vermelho, Branco", sortOrder: 3 },
        { title: "Prospecção de Parcerias Estratégicas", description: "Identificar contatos na Matera, Google Cloud e OpenAI/Anthropic. Preparar pitch deck de parceria. Enviar primeiros emails de contato.", month: "Maio", startDate: "20 Mai", endDate: "31 Mai", channel: "Parcerias / Outbound", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "3 parcerias contatadas, 1 reunião agendada", notes: "Foco em Matera (já mencionada) e Google Cloud", sortOrder: 4 },
        { title: "Atualização do Site Diletta", description: "Adicionar seção de CoreFlow e LIA no site principal. Criar páginas de produto dedicadas. Adicionar CTA para agendamento de demo.", month: "Maio", startDate: "20 Mai", endDate: "31 Mai", channel: "Website / Landing Page", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "Site atualizado com páginas de produto", notes: "Manter identidade visual da Diletta", sortOrder: 5 },
        { title: "Email 1: Conscientização (Base Fria)", description: "Assunto: 'Por que seu core banking está travando sua inovação?' Conteúdo: Dores do mercado, dados do setor, teaser do CoreFlow. CTA: Leia o artigo completo.", month: "Junho", startDate: "3 Jun", endDate: "3 Jun", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "25%+ taxa de abertura, 8%+ clique", notes: "Segmentar para lista B (frios). Não vender ainda.", sortOrder: 6 },
        { title: "Artigo LinkedIn: Segurança em Canais Bancários", description: "Artigo longo (1.500 palavras) sobre as vulnerabilidades de segurança em canais bancários e como a orquestração resolve.", month: "Junho", startDate: "5 Jun", endDate: "5 Jun", channel: "LinkedIn (Orgânico)", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "500+ impressões, 50+ reações", notes: "Usar dados do setor para credibilidade", sortOrder: 7 },
        { title: "Email 2: Nurturing (Base Quente)", description: "Assunto: 'Como a [Empresa] pode ter independência técnica do seu core bancário'. Conteúdo: Apresentação do CoreFlow, casos de uso, flexibilidade multi-core. CTA: Agendar conversa.", month: "Junho", startDate: "17 Jun", endDate: "17 Jun", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "20%+ taxa de abertura, 5%+ agendamentos", notes: "Personalizar com nome da empresa quando possível", sortOrder: 8 },
        { title: "Webinar Fechado: CoreFlow em Ação", description: "Webinar exclusivo para base quente (50-100 participantes). Tema: 'Como orquestrar seu core bancário sem reescrever o legado'. Demo ao vivo do CoreFlow.", month: "Junho", startDate: "25 Jun", endDate: "25 Jun", channel: "Webinar / Evento Online", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "50+ participantes, 20+ leads qualificados", notes: "Gravar para reutilizar como conteúdo", sortOrder: 9 },
        { title: "Série LinkedIn: 5 Pilares do CoreFlow", description: "Série de 5 posts (1 por semana) sobre os 5 pilares de valor: Segurança, Flexibilidade, Independência Técnica, AI Ready, Ganhos de Escala.", month: "Junho", startDate: "2 Jun", endDate: "30 Jun", channel: "LinkedIn (Orgânico)", status: "pending" as const, priority: "medium" as const, assignee: "Você", metrics: "200+ impressões por post", notes: "Usar design visual do Design System", sortOrder: 10 },
        { title: "Ativar LinkedIn Ads", description: "Criar campanhas de LinkedIn Ads segmentadas para CEOs, CTOs, CIOs, CISOs de bancos médios e fintechs. Budget: R$ 1.500/mês. Objetivo: tráfego para landing page.", month: "Julho", startDate: "1 Jul", endDate: "31 Jul", channel: "LinkedIn Ads (Pago)", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "500+ cliques, 50+ leads gerados", notes: "Testar 2-3 criativos diferentes", sortOrder: 11 },
        { title: "Email 3: Apresentação da LIA", description: "Assunto: 'Conheça a LIA: a primeira atendente bancária que conversa, entende e executa'. Conteúdo: Demo da LIA, canais de integração, casos de uso. CTA: Ver demo da LIA.", month: "Julho", startDate: "8 Jul", endDate: "8 Jul", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "25%+ abertura, 10%+ clique no vídeo/demo", notes: "Incluir vídeo ou GIF da LIA em ação", sortOrder: 12 },
        { title: "Outbound SDR: Prospecção Ativa", description: "Pesquisar e contatar 50 prospects qualificados (CEOs/CTOs de bancos médios e fintechs). Usar LinkedIn Sales Navigator + email personalizado.", month: "Julho", startDate: "1 Jul", endDate: "31 Jul", channel: "Outbound / SDR", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "50 prospects contatados, 20+ demos agendadas", notes: "Script de abordagem focado em dor de segurança", sortOrder: 13 },
        { title: "Vídeo Demo CoreFlow (2 min)", description: "Produzir vídeo de demonstração do CoreFlow de 2 minutos. Mostrar integração multi-core, dashboard de orquestração, logs em tempo real.", month: "Julho", startDate: "1 Jul", endDate: "15 Jul", channel: "Conteúdo / Vídeo", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "Vídeo publicado no LinkedIn e YouTube", notes: "Usar gravação de tela + narração profissional", sortOrder: 14 },
        { title: "Kit de Materiais para a Feira", description: "Criar todos os materiais físicos e digitais para a FebrabanTech: banners, roll-ups, flyers, cartões de visita, apresentação no tablet, brindes.", month: "Julho", startDate: "15 Jul", endDate: "31 Jul", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "Kit completo aprovado e enviado para produção", notes: "Orçamento: R$ 1.500 para materiais físicos", sortOrder: 15 },
        { title: "Email 4: Convite Exclusivo FebrabanTech", description: "Assunto: '[Nome], te esperamos no estande da Diletta na FebrabanTech'. Conteúdo: Convite personalizado para visitar o estande, agenda de demos, link para agendar horário.", month: "Agosto", startDate: "3 Ago", endDate: "3 Ago", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "30%+ abertura, 10%+ agendamentos confirmados", notes: "Enviar para lista A (quentes) e lista B (frios engajados)", sortOrder: 16 },
        { title: "Ativação das Demos no Estande", description: "Configurar estação de demonstração do CoreFlow e LIA no estande. Treinar equipe para conduzir demos de 15 minutos. Criar roteiro de demo padronizado.", month: "Agosto", startDate: "10 Ago", endDate: "23 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "Equipe treinada, demos funcionando", notes: "Testar conexão de internet e equipamentos com antecedência", sortOrder: 17 },
        { title: "FebrabanTech 2026 - Dia 1 (24/08)", description: "Primeiro dia da feira. Foco em networking e primeiras demos. Registrar todos os contatos no CRM em tempo real. Meta: 100 visitas ao estande.", month: "Agosto", startDate: "24 Ago", endDate: "24 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "100+ visitas, 30+ leads capturados", notes: "Chegar 1h antes para setup. Ter power banks e tablets carregados.", sortOrder: 18 },
        { title: "FebrabanTech 2026 - Dia 2 (25/08)", description: "Segundo dia da feira. Foco em demos agendadas e reuniões qualificadas. Meta: 40 demos realizadas.", month: "Agosto", startDate: "25 Ago", endDate: "25 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "40+ demos, 20+ reuniões qualificadas", notes: "Priorizar CEOs e CTOs de bancos médios", sortOrder: 19 },
        { title: "FebrabanTech 2026 - Dia 3 (26/08)", description: "Terceiro dia da feira. Foco em fechamento de conversas e agendamento de follow-ups. Meta: 30 demos e 50 follow-ups agendados.", month: "Agosto", startDate: "26 Ago", endDate: "26 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "30+ demos, 50+ follow-ups agendados", notes: "Coletar cartões e fazer fotos do estande para conteúdo", sortOrder: 20 },
        { title: "Follow-up Imediato Pós-Feira (Quentes)", description: "Enviar email personalizado para todos os leads quentes captados na feira dentro de 48h. Incluir materiais solicitados, link para agendar demo completa.", month: "Agosto", startDate: "27 Ago", endDate: "31 Ago", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "100% dos leads quentes contactados em 48h", notes: "Personalizar com o que foi discutido no estande", sortOrder: 21 },
        { title: "Relatório de Resultados da Feira", description: "Compilar todos os resultados da FebrabanTech: leads capturados, demos realizadas, reuniões agendadas, ROI estimado. Apresentar para a diretoria.", month: "Agosto", startDate: "28 Ago", endDate: "31 Ago", channel: "Relatório / Análise", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "Relatório completo entregue", notes: "Incluir fotos, métricas e próximos passos", sortOrder: 22 },
        { title: "Campanha de Nurturing Pós-Feira", description: "Sequência de 3 emails para leads mornos da feira. Conteúdo: case studies, ROI calculado, depoimentos de clientes. Objetivo: converter em demos.", month: "Setembro", startDate: "3 Set", endDate: "30 Set", channel: "Email Marketing", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "30%+ taxa de conversão para demo", notes: "Segmentar por interesse: CoreFlow vs LIA", sortOrder: 23 },
        { title: "Reuniões de Follow-up (Pipeline)", description: "Conduzir reuniões de follow-up com todos os leads qualificados da feira. Apresentar proposta comercial para os mais avançados.", month: "Setembro", startDate: "1 Set", endDate: "30 Set", channel: "Vendas / Reuniões", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "50+ reuniões realizadas, 10+ propostas enviadas", notes: "Usar CRM para rastrear pipeline", sortOrder: 24 },
        { title: "Conteúdo Pós-Feira: Recap e Insights", description: "Publicar artigo e vídeo com os principais insights da FebrabanTech 2026. Tendências observadas, conversas relevantes, posicionamento da Diletta.", month: "Setembro", startDate: "3 Set", endDate: "10 Set", channel: "LinkedIn (Orgânico)", status: "pending" as const, priority: "medium" as const, assignee: "Você", metrics: "1.000+ impressões, 100+ reações", notes: "Usar fotos e dados reais da feira", sortOrder: 25 },
        { title: "Avaliação Final da Campanha", description: "Análise completa dos resultados de toda a campanha (maio-setembro). ROI calculado, lições aprendidas, recomendações para 2027.", month: "Setembro", startDate: "25 Set", endDate: "30 Set", channel: "Relatório / Análise", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "Relatório final entregue com recomendações", notes: "Comparar com metas originais", sortOrder: 26 },
        { title: "Configurar Remarketing (Google/LinkedIn)", description: "Instalar pixel de remarketing no site. Criar audiências de visitantes da landing page. Ativar campanhas de remarketing para leads que não converteram.", month: "Julho", startDate: "15 Jul", endDate: "31 Jul", channel: "LinkedIn Ads (Pago)", status: "pending" as const, priority: "medium" as const, assignee: "Você", metrics: "Pixel instalado, audiências criadas", notes: "Budget adicional: R$ 500/mês para remarketing", sortOrder: 27 },
      ];

      for (const item of seedData) {
        await createAction(item);
      }

      return { seeded: true, count: seedData.length };
    }),
  }),
});

export type AppRouter = typeof appRouter;
