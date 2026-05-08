import CalendarView from "@/components/CalendarView";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 sticky top-0 z-50 bg-gray-950/95 backdrop-blur">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center">
                <span className="text-white font-bold">FB</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">FebrabanTech 2026</h1>
                <p className="text-xs text-gray-400">Calendário de Ação</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">24-26 de Agosto</p>
              <p className="text-xs text-red-500 font-semibold">Anhembi, São Paulo</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <CalendarView />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16 bg-gray-950">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold mb-3">Sobre</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Calendário estratégico de ações de marketing, vendas e parcerias para a FebrabanTech 2026, com foco em CoreFlow e LIA.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold mb-3">Período</h3>
              <ul className="text-gray-400 text-sm space-y-2">
                <li>• Maio: Setup e Infraestrutura</li>
                <li>• Junho: Conscientização</li>
                <li>• Julho: Demanda Paga</li>
                <li>• Agosto: Execução</li>
                <li>• Setembro: Follow-up</li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-3">Metas Principais</h3>
              <ul className="text-gray-400 text-sm space-y-2">
                <li>• 2.000+ leads ativados</li>
                <li>• 100-150 demos pré-agendadas</li>
                <li>• 800-1.200 visitas ao estande</li>
                <li>• 100-150 reuniões agendadas</li>
                <li>• 20-30% conversão em oportunidade</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <p className="text-gray-500 text-sm">
                © 2026 Diletta Solutions. Todos os direitos reservados.
              </p>
              <p className="text-gray-500 text-sm mt-4 md:mt-0">
                Powered by CoreFlow & LIA
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
