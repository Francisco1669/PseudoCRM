import { useMemo, useState } from "react";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency, formatMonthLabel } from "../utils/formatters";
import { BarChart3, PieChart, Focus, Medal, ShieldCheck, FileDown } from "lucide-react";

function pctVariation(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

function statusByMeta(receita, meta) {
  if (receita > meta * 1.05) return { label: "Acima", className: "bg-emerald-100 text-emerald-800 border-emerald-300" };
  if (receita >= meta * 0.9) return { label: "Na meta", className: "bg-amber-100 text-amber-800 border-amber-300" };
  return { label: "Abaixo", className: "bg-red-100 text-red-700 border-red-300" };
}

export default function PainelGerencial({
  ranking,
  previousRanking,
  selectedPeriod,
  setSelectedPeriod,
  periodOptions,
  periodMode,
  setPeriodMode,
  globalSearch,
  onGenerateReport,
  metaMensalTarget
}) {
  const [auditMode, setAuditMode] = useState(false);

  const resumo = useMemo(() => {
    const volume = ranking.reduce((sum, item) => sum + item.cargas, 0);
    const receita = ranking.reduce((sum, item) => sum + item.receita, 0);
    const ticketMedio = volume > 0 ? receita / volume : 0;
    const conversaoMedia = ranking.length > 0 ? ranking.reduce((sum, item) => sum + item.conversao, 0) / ranking.length : 0;
    return { volume, receita, ticketMedio, conversaoMedia };
  }, [ranking]);

  const resumoPrev = useMemo(() => {
    const volume = previousRanking.reduce((sum, item) => sum + item.cargas, 0);
    const receita = previousRanking.reduce((sum, item) => sum + item.receita, 0);
    const ticketMedio = volume > 0 ? receita / volume : 0;
    const conversaoMedia = previousRanking.length > 0 ? previousRanking.reduce((sum, item) => sum + item.conversao, 0) / previousRanking.length : 0;
    return { volume, receita, ticketMedio, conversaoMedia };
  }, [previousRanking]);

  const kpis = [
    { key: "volume", label: periodMode === "yearly" ? "Volume anual" : "Volume mensal", value: resumo.volume, prev: resumoPrev.volume, money: false, icon: BarChart3 },
    { key: "receita", label: periodMode === "yearly" ? "Receita anual" : "Receita mensal", value: resumo.receita, prev: resumoPrev.receita, money: true, icon: PieChart },
    { key: "ticket", label: "Ticket médio", value: resumo.ticketMedio, prev: resumoPrev.ticketMedio, money: true, icon: Focus },
    { key: "conv", label: "Conversão média", value: resumo.conversaoMedia, prev: resumoPrev.conversaoMedia, money: false, percent: true, icon: Medal }
  ];

  const labelPeriodo = periodMode === "yearly" ? `ano de ${selectedPeriod.slice(0, 4)}` : formatMonthLabel(selectedPeriod);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm font-medium text-slate-600 flex items-center gap-2">
          <Focus size={16} className="text-avante-primary" />
          Relatório gerencial de <span className="font-bold text-avante-dark">{labelPeriodo}</span>
          {globalSearch ? <span className="rounded-full bg-avante-soft px-2 py-0.5 text-xs font-semibold text-avante-dark">Filtro: {globalSearch}</span> : null}
        </p>
        <div className="flex min-w-[220px] flex-wrap gap-2">
          <button
            onClick={() => setAuditMode((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-3 py-2 text-xs font-bold ${auditMode ? "border-avante-primary bg-avante-primary text-white" : "border-avante-light bg-white text-avante-dark"}`}
          >
            <ShieldCheck size={14} /> Modo auditoria
          </button>
          <button
            onClick={onGenerateReport}
            className="inline-flex items-center gap-1 rounded-md border border-avante-light bg-white px-3 py-2 text-xs font-bold text-avante-primary"
          >
            <FileDown size={14} /> Gerar relatório
          </button>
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

      <div className="grid gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const delta = pctVariation(kpi.value, kpi.prev);
          const deltaClass = delta >= 0 ? "text-emerald-700" : "text-red-700";

          return (
            <Card key={kpi.key} className="border-avante-light/40 bg-white">
              <CardContent>
                <div className="flex items-center gap-2 text-avante-dark">
                  <Icon size={16} className="text-avante-primary" />
                  <p className="text-xs font-bold uppercase tracking-wider text-avante-dark/80">{kpi.label}</p>
                </div>
                <p className="mt-3 text-2xl font-black text-avante-primary">
                  {kpi.percent ? `${kpi.value.toFixed(1)}%` : kpi.money ? formatCurrency(kpi.value) : kpi.value}
                </p>
                <p className={`mt-1 text-xs font-bold ${deltaClass}`}>{delta >= 0 ? "+" : ""}{delta.toFixed(1)}% vs período anterior</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className={`overflow-hidden rounded-xl border bg-white shadow-sm ${auditMode ? "border-avante-dark" : "border-avante-light/30"}`}>
        <div className={`px-6 py-4 ${auditMode ? "border-b border-avante-dark bg-avante-dark text-white" : "border-b border-avante-light/20 bg-avante-soft/60 text-avante-dark"}`}>
          <div className="flex items-center gap-2">
            <Medal size={20} className={auditMode ? "text-white" : "text-avante-primary"} />
            <h3 className="text-sm font-bold uppercase tracking-wider">Desempenho da Equipe Comercial</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className={auditMode ? "bg-slate-100 text-slate-900" : "bg-avante-primary/5 text-avante-dark"}>
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider">Vendedor</th>
                <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">Cargas</th>
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider">Receita</th>
                <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">Conversão</th>
                <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider">Meta</th>
              </tr>
            </thead>
            <tbody className={auditMode ? "divide-y divide-slate-300" : "divide-y divide-avante-light/20"}>
              {ranking.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm font-semibold text-slate-500">
                    Nenhum vendedor encontrado para o filtro. Limpe a busca para visualizar o ranking completo.
                  </td>
                </tr>
              ) : (
                ranking.map((item, idx) => {
                  const status = statusByMeta(item.receita, metaMensalTarget);
                  return (
                    <tr key={item.vendedor} className={auditMode ? "hover:bg-slate-50" : `hover:bg-avante-soft/40 ${idx === 0 ? "bg-avante-soft/20" : ""}`}>
                      <td className="px-6 py-4 font-bold text-avante-dark">{item.vendedor}</td>
                      <td className="px-6 py-4 text-center font-bold text-slate-700">{item.cargas}</td>
                      <td className="px-6 py-4 text-right font-black text-avante-primary">{formatCurrency(item.receita)}</td>
                      <td className="px-6 py-4 text-center font-bold text-slate-700">{item.conversao.toFixed(1)}%</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
