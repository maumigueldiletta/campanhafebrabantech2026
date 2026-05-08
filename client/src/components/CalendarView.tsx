import { useState, useMemo } from "react";
import { CalendarAction, calendarData, months, channels } from "@/lib/calendarData";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Download } from "lucide-react";

export default function CalendarView() {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredActions = useMemo(() => {
    return calendarData.filter((action) => {
      const matchMonth = !selectedMonth || action.month === selectedMonth;
      const matchChannel = !selectedChannel || action.channel === selectedChannel;
      const matchSearch =
        !searchTerm ||
        action.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        action.description.toLowerCase().includes(searchTerm.toLowerCase());

      return matchMonth && matchChannel && matchSearch;
    });
  }, [selectedMonth, selectedChannel, searchTerm]);

  const groupedByMonth = useMemo(() => {
    const grouped: Record<string, CalendarAction[]> = {};
    filteredActions.forEach((action) => {
      if (!grouped[action.month]) {
        grouped[action.month] = [];
      }
      grouped[action.month].push(action);
    });
    return grouped;
  }, [filteredActions]);

  const handleExport = () => {
    const csv = [
      ["Data", "Mês", "Ação", "Descrição", "Canal", "Notas", "Métricas"],
      ...calendarData.map((action) => [
        action.date,
        action.month,
        action.title,
        action.description,
        action.channel,
        action.notes || "",
        action.metrics || "",
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calendario_febrabantech_2026.csv";
    a.click();
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Calendário de Ação</h1>
          <p className="text-gray-400">FebrabanTech 2026 - Marketing, Vendas e Parcerias</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="block text-sm font-semibold text-gray-300 mb-2">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Buscar ações..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-900 border-gray-700 text-white placeholder-gray-500"
              />
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-semibold text-gray-300 mb-2">Mês</label>
            <Select value={selectedMonth || "all"} onValueChange={(value) => setSelectedMonth(value === "all" ? null : value)}>
              <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                <SelectValue placeholder="Todos os meses" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                <SelectItem value="all">Todos os meses</SelectItem>
                {months.map((month) => (
                  <SelectItem key={month} value={month}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-semibold text-gray-300 mb-2">Canal</label>
            <Select value={selectedChannel || "all"} onValueChange={(value) => setSelectedChannel(value === "all" ? null : value)}>
              <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                <SelectValue placeholder="Todos os canais" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700 max-h-48">
                <SelectItem value="all">Todos os canais</SelectItem>
                {channels.map((channel) => (
                  <SelectItem key={channel} value={channel}>
                    {channel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleExport}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-900 border-gray-700 p-4">
          <p className="text-gray-400 text-sm font-medium">Total de Ações</p>
          <p className="text-3xl font-bold text-white mt-2">{calendarData.length}</p>
        </Card>
        <Card className="bg-gray-900 border-gray-700 p-4">
          <p className="text-gray-400 text-sm font-medium">Ações Filtradas</p>
          <p className="text-3xl font-bold text-red-500 mt-2">{filteredActions.length}</p>
        </Card>
        <Card className="bg-gray-900 border-gray-700 p-4">
          <p className="text-gray-400 text-sm font-medium">Meses Cobertos</p>
          <p className="text-3xl font-bold text-white mt-2">{months.length}</p>
        </Card>
        <Card className="bg-gray-900 border-gray-700 p-4">
          <p className="text-gray-400 text-sm font-medium">Canais Utilizados</p>
          <p className="text-3xl font-bold text-white mt-2">{channels.length}</p>
        </Card>
      </div>

      {/* Timeline */}
      <div className="space-y-8">
        {months.map((month) => {
          const monthActions = groupedByMonth[month];
          if (!monthActions || monthActions.length === 0) return null;

          return (
            <div key={month} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{month.substring(0, 3)}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{month}</h2>
                  <p className="text-gray-400 text-sm">{monthActions.length} ações planejadas</p>
                </div>
              </div>

              <div className="grid gap-4">
                {monthActions.map((action, idx) => (
                  <Card
                    key={action.id}
                    className="bg-gray-900 border-gray-700 hover:border-red-600 transition-colors p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-full bg-red-600/20 border border-red-600 flex items-center justify-center flex-shrink-0 mt-1">
                            <span className="text-red-500 font-bold text-sm">{idx + 1}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-white">{action.title}</h3>
                            <p className="text-gray-400 text-sm mt-1">{action.date}</p>
                          </div>
                        </div>

                        <p className="text-gray-300 leading-relaxed">{action.description}</p>

                        <div className="flex flex-wrap gap-2 pt-2">
                          <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                            {action.channel}
                          </Badge>
                          {action.metrics && (
                            <Badge variant="outline" className="border-red-600 text-red-400">
                              Meta: {action.metrics}
                            </Badge>
                          )}
                        </div>

                        {action.notes && (
                          <div className="bg-gray-800/50 border-l-2 border-red-600 pl-3 py-2 mt-3">
                            <p className="text-sm text-gray-300">
                              <span className="font-semibold text-gray-200">Nota:</span> {action.notes}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {filteredActions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">Nenhuma ação encontrada com os filtros selecionados.</p>
        </div>
      )}
    </div>
  );
}
