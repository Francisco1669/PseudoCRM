import { useMemo } from "react";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency, formatMonthLabel } from "../utils/formatters";

export default function PainelGerencial({ ranking, selectedPeriod, setSelectedPeriod, periodOptions }) {
  const resumo = useMemo(() => {
    const volume = ranking.reduce((sum, item) => sum + item.cargas, 0);
    const receita = ranking.reduce((sum, item) => sum + item.receita, 0);
    return { volume, receita };
  }, [ranking]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">
          Relatório gerencial de <span className="font-bold">{formatMonthLabel(selectedPeriod)}</span>
        </p>
        <label className="min-w-[220px] text-sm font-medium text-slate-700">
          Filtro de Período
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-300 focus:ring"
          >
            {periodOptions.map((period) => (
              <option key={period} value={period}>
                {formatMonthLabel(period)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Volume Total de Cargas Mês</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{resumo.volume}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Valor Gerado (R$)</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{formatCurrency(resumo.receita)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white shadow-sm">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead className="bg-slate-900 text-left text-xs uppercase tracking-wider text-slate-100">
            <tr>
              <th className="border-b border-slate-950 px-4 py-3">Vendedor</th>
              <th className="border-b border-slate-950 px-4 py-3">Cargas Fechadas</th>
              <th className="border-b border-slate-950 px-4 py-3">Receita</th>
              <th className="border-b border-slate-950 px-4 py-3">Conversão</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((item, idx) => (
              <tr key={item.vendedor} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                <td className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">{item.vendedor}</td>
                <td className="border-b border-slate-200 px-4 py-3">{item.cargas}</td>
                <td className="border-b border-slate-200 px-4 py-3">{formatCurrency(item.receita)}</td>
                <td className="border-b border-slate-200 px-4 py-3">{item.conversao.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
