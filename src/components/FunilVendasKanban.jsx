import { useMemo, useState } from "react";
import { STAGES } from "../data/mockData";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../utils/formatters";

function CloseLeadModal({ lead, onClose, onConfirm }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    const ok = onConfirm(lead.id, value);
    if (!ok) {
      setError("Informe um valor válido maior que zero para concluir o fechamento.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-slate-900">Trava de Fechamento</h4>
        <p className="mt-1 text-sm text-slate-600">
          Informe o valor financeiro da carga para fechar: <span className="font-semibold">{lead.nome}</span>
        </p>
        <label className="mt-4 block text-sm font-medium text-slate-700">
          Valor da carga (R$)
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            placeholder="Ex: 12500"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 focus:ring"
          />
        </label>
        {error ? <p className="mt-2 text-sm font-medium text-red-600">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">
            Cancelar
          </button>
          <button onClick={handleConfirm} className="rounded-md bg-cyan-700 px-3 py-2 text-sm font-semibold text-white hover:bg-cyan-800">
            Confirmar Fechamento
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FunilVendasKanban({
  leads,
  moveLeadToStage,
  pendingCloseLead,
  closeLeadWithValue,
  cancelCloseModal
}) {
  const [draggedLeadId, setDraggedLeadId] = useState(null);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((stage) => [stage, []]));
    leads.forEach((lead) => {
      map[lead.etapa].push(lead);
    });
    return map;
  }, [leads]);

  return (
    <>
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[1120px] gap-4 lg:min-w-0 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedLeadId) moveLeadToStage(draggedLeadId, stage);
                setDraggedLeadId(null);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{stage}</h3>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {grouped[stage].length}
                </span>
              </div>
              <div className="space-y-3">
                {grouped[stage].map((lead) => (
                  <Card
                    key={lead.id}
                    className="cursor-grab border-slate-200 bg-white active:cursor-grabbing"
                    draggable
                    onDragStart={() => setDraggedLeadId(lead.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{lead.nome}</p>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                          {lead.id}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">Rota: {lead.origem} {"->"} {lead.destino}</p>
                      <p className="mt-1 text-xs text-slate-600">Telefone: {lead.telefone}</p>
                      <p className="text-xs text-slate-600">E-mail: {lead.email}</p>
                      <p className="mt-1 text-xs text-slate-600">Vendedor: {lead.vendedor}</p>
                      {lead.valorFechado ? (
                        <p className="mt-2 text-sm font-bold text-emerald-700">Fechado em {formatCurrency(lead.valorFechado)}</p>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {pendingCloseLead ? (
        <CloseLeadModal lead={pendingCloseLead} onClose={cancelCloseModal} onConfirm={closeLeadWithValue} />
      ) : null}
    </>
  );
}

