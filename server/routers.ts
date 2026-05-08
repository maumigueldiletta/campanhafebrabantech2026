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
        { title: "Email 4: Urgência FebrabanTech", description: "Assunto: 'Nos veja ao vivo na FebrabanTech 2026 - Reserve sua agenda'. Conteúdo: Anúncio da presença na feira, o que será demonstrado, como agendar.", month: "Julho", startDate: "22 Jul", endDate: "22 Jul", channel: "Email Marketing", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "30+ agendamentos pré-feira", notes: "Criar link de calendário para agendamento", sortOrder: 14 },
        { title: "Formalização de Parcerias", description: "Fechar acordos de parceria com pelo menos 2 empresas (Matera, Google Cloud ou outras). Definir como serão apresentadas na feira.", month: "Julho", startDate: "1 Jul", endDate: "31 Jul", channel: "Parcerias / Outbound", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "2 parcerias formalizadas", notes: "Pode ser MOU ou carta de intenção", sortOrder: 15 },
        { title: "Email 5: Blitz Final de Agendamentos", description: "Assunto: 'Últimas vagas para demo exclusiva na FebrabanTech'. Conteúdo: Urgência, benefícios de agendar, o que verão na demo. CTA: Agendar agora.", month: "Agosto", startDate: "3 Ago", endDate: "3 Ago", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "50+ agendamentos adicionais", notes: "Segmentar para quem abriu emails anteriores", sortOrder: 16 },
        { title: "Preparação do Estande e Materiais", description: "Finalizar design do estande. Imprimir materiais (banners, flyers, cartões). Preparar demo do CoreFlow e LIA. Testar todos os equipamentos.", month: "Agosto", startDate: "10 Ago", endDate: "22 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "Estande 100% pronto 2 dias antes", notes: "Testar demo em ambiente de produção", sortOrder: 17 },
        { title: "Série LinkedIn: Contagem Regressiva", description: "Posts de contagem regressiva para a feira. 30 dias, 15 dias, 7 dias, 1 dia antes. Gerar expectativa e visibilidade.", month: "Agosto", startDate: "24 Jul", endDate: "23 Ago", channel: "LinkedIn (Orgânico)", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "1.000+ impressões por post", notes: "Hashtags: #FebrabanTech2026 #CoreFlow #LIA", sortOrder: 18 },
        { title: "DIA 1 DA FEIRA - 24 de Agosto", description: "Execução no estande: Realizar demos, escanear crachás, qualificar leads (CEO vs CTO), distribuir materiais. Gravar vídeos curtos para LinkedIn.", month: "Agosto", startDate: "24 Ago", endDate: "24 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "250-400 visitas, 50-70 demos", notes: "Classificar leads: A (quente), B (morno), C (frio)", sortOrder: 19 },
        { title: "DIA 2 DA FEIRA - 25 de Agosto", description: "Continuar execução. Reuniões pré-agendadas. Networking com parceiros. Postagens ao vivo no LinkedIn.", month: "Agosto", startDate: "25 Ago", endDate: "25 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "300-500 visitas, 60-80 demos", notes: "Foco em reuniões com leads A agendados", sortOrder: 20 },
        { title: "DIA 3 DA FEIRA - 26 de Agosto", description: "Último dia. Maximizar demos. Coletar contatos restantes. Fazer balanço do evento. Postar conteúdo de encerramento.", month: "Agosto", startDate: "26 Ago", endDate: "26 Ago", channel: "Evento / Feira", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "250-400 visitas, 40-60 demos", notes: "Tirar foto do estande para conteúdo pós-feira", sortOrder: 21 },
        { title: "Triagem de Leads Pós-Feira", description: "Organizar todos os contatos coletados. Classificar por temperatura (A/B/C). Inserir no CRM. Definir próximos passos para cada lead.", month: "Agosto", startDate: "27 Ago", endDate: "29 Ago", channel: "CRM (Pipedrive/Outro)", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "100% dos leads no CRM em 48h", notes: "Usar template de qualificação padrão", sortOrder: 22 },
        { title: "Email 6: Follow-up Pós-Feira (Leads A)", description: "Assunto: 'Foi um prazer te conhecer na FebrabanTech'. Conteúdo personalizado para leads quentes. CTA: Agendar reunião de aprofundamento.", month: "Setembro", startDate: "1 Set", endDate: "1 Set", channel: "Email Marketing", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "40%+ taxa de abertura, 20+ reuniões agendadas", notes: "Personalizar com nome e empresa de cada lead", sortOrder: 23 },
        { title: "Email 7: Follow-up Pós-Feira (Leads B)", description: "Assunto: 'Conteúdo exclusivo para quem visitou nosso estande'. Conteúdo: Resumo do que foi demonstrado, material complementar. CTA: Agendar demo completa.", month: "Setembro", startDate: "3 Set", endDate: "3 Set", channel: "Email Marketing", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "25%+ abertura, 10+ demos agendadas", notes: "Incluir link para vídeo da demo gravada", sortOrder: 24 },
        { title: "Reuniões Comerciais de Aprofundamento", description: "Realizar reuniões de aprofundamento com leads A e B. Apresentar proposta comercial. Definir próximos passos.", month: "Setembro", startDate: "1 Set", endDate: "30 Set", channel: "Vendas / Reuniões", status: "pending" as const, priority: "critical" as const, assignee: "Você", metrics: "100-150 reuniões realizadas, 20-30% em proposta", notes: "Usar deck de vendas atualizado com demos da feira", sortOrder: 25 },
        { title: "Webinar Pós-Feira: Principais Insights", description: "Webinar aberto: 'As principais dores que ouvimos na FebrabanTech e como resolver em 30 dias'. Conteúdo baseado no feedback da feira.", month: "Setembro", startDate: "16 Set", endDate: "16 Set", channel: "Webinar / Evento Online", status: "pending" as const, priority: "medium" as const, assignee: "Você", metrics: "100+ participantes, 30+ leads qualificados", notes: "Usar insights reais coletados na feira", sortOrder: 26 },
        { title: "Post LinkedIn: Resultados da FebrabanTech", description: "Post com resultados e destaques da participação na feira. Fotos, números, depoimentos. Gerar credibilidade e FOMO para quem não foi.", month: "Setembro", startDate: "2 Set", endDate: "2 Set", channel: "LinkedIn (Orgânico)", status: "pending" as const, priority: "high" as const, assignee: "Você", metrics: "2.000+ impressões, 100+ reações", notes: "Incluir fotos do estande e demos", sortOrder: 27 },
      ];

      for (const item of seedData) {
        await createAction(item);
      }
      await logActivity({ actorName: "Sistema", eventType: "seed_completed", description: "Dados iniciais do calendário FebrabanTech 2026 carregados" });
      return { seeded: true, count: seedData.length };
    }),
  }),
  fairNotes: router({
    list: publicProcedure.query(async () => getAllFairNotes()),

    create: publicProcedure
      .input(z.object({
        content: z.string().min(1),
        category: z.string().optional(),
        authorName: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        await createFairNote({
          content: input.content,
          category: input.category ?? "geral",
          authorName: input.authorName ?? ctx.user?.name ?? "Você",
          pinned: false,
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
});

export type AppRouter = typeof appRouter;
