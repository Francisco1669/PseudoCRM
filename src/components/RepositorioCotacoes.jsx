import { useMemo } from "react";
import { formatCurrency, formatDateBR, formatMonthLabel } from "../utils/formatters";

const statusClassMap = {
  Aprovada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Revisão: "bg-amber-50 text-amber-800 border-amber-200",
  Negociando: "bg-blue-50 text-blue-800 border-blue-200"
};

function auditTableWrapper(children) {
  return <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white shadow-sm">{children}</div>;
}

export default function RepositorioCotacoes({
  rotasBase,
  cotacoesHistorico,
  quickSearch,
  setQuickSearch,
  selectedPeriod,
  setSelectedPeriod,
  periodOptions
}) {
  const normalizedSearch = quickSearch.trim().toLowerCase();

  const filteredRotas = useMemo(() => {
    return rotasBase.filter((row) => {
      if (!normalizedSearch) return true;
      const blob = `${row.origem} ${row.destino} ${row.parceiro}`.toLowerCase();
      return blob.includes(normalizedSearch);
    });
  }, [rotasBase, normalizedSearch]);

  const filteredHistorico = useMemo(() => {
    return cotacoesHistorico.filter((row) => {
      if (row.mesRef !== selectedPeriod) return false;
      if (!normalizedSearch) return true;
      const blob = `${row.cliente} ${row.origem} ${row.destino} ${row.parceiro}`.toLowerCase();
      return blob.includes(normalizedSearch);
    });
  }, [cotacoesHistorico, normalizedSearch, selectedPeriod]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="text-sm font-medium text-slate-700">
          Filtro rápido por origem, destino, parceiro ou cliente
          <input
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Ex: São Paulo Uruguaiana"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 focus:ring"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Período do histórico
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

      <section className="space-y-2">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Base de Rotas e Custos</h3>
        {auditTableWrapper(
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className="bg-slate-900 text-left text-xs uppercase tracking-wider text-slate-100">
              <tr>
                <th className="border-b border-slate-950 px-4 py-3">Origem</th>
                <th className="border-b border-slate-950 px-4 py-3">Destino</th>
                <th className="border-b border-slate-950 px-4 py-3">Parceiro de Transporte</th>
                <th className="border-b border-slate-950 px-4 py-3">Custo Base</th>
                <th className="border-b border-slate-950 px-4 py-3">Data</th>
              </tr>
            </thead>
            <tbody>
              {filteredRotas.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                  <td className="border-b border-slate-200 px-4 py-3">{row.origem}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.destino}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.parceiro}</td>
                  <td className="border-b border-slate-200 px-4 py-3 font-semibold">{formatCurrency(row.custoBase)}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{formatDateBR(row.data)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Histórico de Cotações Enviadas ({formatMonthLabel(selectedPeriod)})
        </h3>
        {auditTableWrapper(
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead className="bg-slate-900 text-left text-xs uppercase tracking-wider text-slate-100">
              <tr>
                <th className="border-b border-slate-950 px-4 py-3">Cliente</th>
                <th className="border-b border-slate-950 px-4 py-3">Origem</th>
                <th className="border-b border-slate-950 px-4 py-3">Destino</th>
                <th className="border-b border-slate-950 px-4 py-3">Parceiro</th>
                <th className="border-b border-slate-950 px-4 py-3">Custo Base</th>
                <th className="border-b border-slate-950 px-4 py-3">Data</th>
                <th className="border-b border-slate-950 px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistorico.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                  <td className="border-b border-slate-200 px-4 py-3 font-semibold">{row.cliente}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.origem}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.destino}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.parceiro}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{formatCurrency(row.custoBase)}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{formatDateBR(row.data)}</td>
                  <td className="border-b border-slate-200 px-4 py-3">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${statusClassMap[row.status]}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
