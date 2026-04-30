import { useMemo } from "react";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency, formatMonthLabel } from "../utils/formatters";
import { BarChart3, PieChart, Focus, Medal } from "lucide-react";

export default function PainelGerencial({ ranking, selectedPeriod, setSelectedPeriod, periodOptions, periodMode, setPeriodMode }) {
  const resumo = useMemo(() => {
    const volume = ranking.reduce((sum, item) => sum + item.cargas, 0);
    const receita = ranking.reduce((sum, item) => sum + item.receita, 0);
    return { volume, receita };
  }, [ranking]);

  const labelPeriodo = periodMode === "yearly" ? `ano de ${selectedPeriod.slice(0, 4)}` : formatMonthLabel(selectedPeriod);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm font-medium text-slate-600 flex items-center gap-2">
          <Focus size={16} className="text-avante-primary" />
          Relatório gerencial de <span className="font-bold text-avante-dark">{labelPeriodo}</span>
        </p>
        <div className="flex min-w-[220px] flex-wrap gap-2">
          <label className="text-sm font-medium text-avante-dark">
            Granularidade
            <select
              value={periodMode}
              onChange={(e) => setPeriodMode(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-avante-light/40 bg-white px-3 py-2 text-sm font-bold text-avante-dark outline-none ring-avante-primary/50 transition focus:border-avante-primary focus:ring-4"
            >
              <option value="monthly">Mensal</option>
              <option value="yearly">Anual</option>
            </select>
          </label>
          <label className="text-sm font-medium text-avante-dark">
            Filtro de Período
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-avante-light/40 bg-white px-3 py-2 text-sm font-bold text-avante-dark outline-none ring-avante-primary/50 transition focus:border-avante-primary focus:ring-4"
            >
              {periodOptions.map((period) => (
                <option key={period} value={period}>
                  {formatMonthLabel(period)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-avante-light/40 bg-white">
          <CardContent>
            <div className="flex items-center gap-2 text-avante-dark">
              <BarChart3 size={18} />
              <p className="text-xs font-bold uppercase tracking-wider text-avante-dark/80">
                {periodMode === "yearly" ? "Volume Total de Cargas (Ano)" : "Volume Total de Cargas Mês"}
              </p>
            </div>
            <p className="mt-4 text-4xl font-black text-avante-primary">{resumo.volume}</p>
          </CardContent>
        </Card>
        <Card className="border-avante-light/40 bg-white">
          <CardContent>
            <div className="flex items-center gap-2 text-avante-dark">
              <PieChart size={18} />
              <p className="text-xs font-bold uppercase tracking-wider text-avante-dark/80">
                {periodMode === "yearly" ? "Valor Gerado no Ano (R$)" : "Valor Gerado (R$)"}
              </p>
            </div>
            <p className="mt-4 text-4xl font-black text-avante-primary">{formatCurrency(resumo.receita)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="overflow-hidden rounded-xl border border-avante-light/30 bg-white shadow-sm">
        <div className="border-b border-avante-light/20 bg-avante-soft/60 px-6 py-4">
          <div className="flex items-center gap-2 text-avante-dark">
            <Medal size={20} className="text-avante-primary" />
            <h3 className="text-sm font-bold uppercase tracking-wider">Desempenho da Equipe Comercial</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="bg-avante-primary/5 text-left text-xs font-bold uppercase tracking-wider text-avante-dark">
              <tr>
                <th className="px-6 py-4">Vendedor</th>
                <th className="px-6 py-4 text-center">Cargas Fechadas</th>
                <th className="px-6 py-4 text-right">Receita</th>
                <th className="px-6 py-4 text-center">Conversão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-avante-light/20">
              {ranking.map((item, idx) => (
                <tr key={item.vendedor} className={`transition-colors hover:bg-avante-soft/40 ${idx === 0 ? "bg-avante-soft/20" : ""}`}>
                  <td className="px-6 py-4 font-bold text-avante-dark">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black shadow-sm ${idx === 0 ? "bg-avante-primary text-white" : "bg-white text-avante-light border border-avante-light/30"}`}>
                        {idx + 1}
                      </div>
                      {item.vendedor}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">{item.cargas}</td>
                  <td className="px-6 py-4 text-right font-black text-avante-primary">{formatCurrency(item.receita)}</td>
                  <td className="px-6 py-4 text-center font-bold text-slate-700">
                    <span className="rounded-full bg-avante-soft px-3 py-1 text-xs text-avante-primary">
                      {item.conversao.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

