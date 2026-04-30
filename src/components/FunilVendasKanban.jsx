import { useMemo, useState } from "react";
import { STAGES, sellerTarget } from "../data/mockData";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../utils/formatters";

const initialForm = {
  nome: "",
  telefone: "",
  email: "",
  origem: "",
  destino: "",
  vendedor: sellerTarget.nome,
  valorFechado: ""
};

function LeadFormModal({ title, stage, initialData, onCancel, onSubmit }) {
  const [form, setForm] = useState(initialData || initialForm);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    if (!form.nome || !form.telefone || !form.email || !form.origem || !form.destino) return;
    const payload = {
      ...form,
      ...(stage === "Fechamento" && form.valorFechado ? { valorFechado: Number(form.valorFechado) } : {})
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-slate-900">{title}</h4>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Nome do cliente" value={form.nome} onChange={(e) => handleChange("nome", e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Telefone" value={form.telefone} onChange={(e) => handleChange("telefone", e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm sm:col-span-2" placeholder="E-mail" value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Origem" value={form.origem} onChange={(e) => handleChange("origem", e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Destino" value={form.destino} onChange={(e) => handleChange("destino", e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Vendedor" value={form.vendedor} onChange={(e) => handleChange("vendedor", e.target.value)} />
          {stage === "Fechamento" ? (
            <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Valor fechado (R$)" value={form.valorFechado} onChange={(e) => handleChange("valorFechado", e.target.value)} />
          ) : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium">Cancelar</button>
          <button onClick={submit} className="rounded-md bg-cyan-700 px-3 py-2 text-sm font-semibold text-white">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function CloseLeadModal({ lead, onClose, onConfirm }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    const ok = onConfirm(lead.id, value);
    if (!ok) setError("Informe um valor válido maior que zero para concluir o fechamento.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-slate-900">Trava de Fechamento</h4>
        <p className="mt-1 text-sm text-slate-600">Informe o valor da carga para fechar: <span className="font-semibold">{lead.nome}</span></p>
        <input value={value} onChange={(e) => { setValue(e.target.value); setError(""); }} placeholder="Ex: 12500" className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        {error ? <p className="mt-2 text-sm font-medium text-red-600">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium">Cancelar</button>
          <button onClick={handleConfirm} className="rounded-md bg-cyan-700 px-3 py-2 text-sm font-semibold text-white">Confirmar Fechamento</button>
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
  cancelCloseModal,
  createLead,
  updateLead,
  deleteLead
}) {
  const [drag, setDrag] = useState(null);
  const [createStage, setCreateStage] = useState(null);
  const [editingLead, setEditingLead] = useState(null);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((stage) => [stage, []]));
    leads.forEach((lead) => map[lead.etapa].push(lead));
    STAGES.forEach((stage) => map[stage].sort((a, b) => a.sortOrder - b.sortOrder));
    return map;
  }, [leads]);

  return (
    <>
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[1180px] gap-4 lg:min-w-0 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!drag?.leadId) return;
                moveLeadToStage(drag.leadId, stage, grouped[stage].length);
                setDrag(null);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{stage}</h3>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">{grouped[stage].length}</span>
                </div>
                <button onClick={() => setCreateStage(stage)} className="rounded border border-cyan-200 bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-800">+ Novo</button>
              </div>

              <div className="space-y-2">
                {grouped[stage].map((lead, index) => (
                  <div
                    key={lead.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.stopPropagation();
                      if (!drag?.leadId) return;
                      moveLeadToStage(drag.leadId, stage, index);
                      setDrag(null);
                    }}
                  >
                    <Card className="cursor-grab border-slate-200 bg-white active:cursor-grabbing" draggable onDragStart={() => setDrag({ leadId: lead.id })}>
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{lead.nome}</p>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">{lead.id}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">Rota: {lead.origem} {"->"} {lead.destino}</p>
                        <p className="text-xs text-slate-600">Telefone: {lead.telefone}</p>
                        <p className="text-xs text-slate-600">E-mail: {lead.email}</p>
                        <p className="text-xs text-slate-600">Vendedor: {lead.vendedor}</p>
                        {lead.valorFechado ? <p className="mt-1 text-sm font-bold text-emerald-700">Fechado em {formatCurrency(lead.valorFechado)}</p> : null}

                        <div className="mt-3 flex justify-end gap-2">
                          <button onClick={() => setEditingLead(lead)} className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700">Editar</button>
                          <button onClick={() => deleteLead(lead.id)} className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700">Remover</button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {pendingCloseLead ? <CloseLeadModal lead={pendingCloseLead} onClose={cancelCloseModal} onConfirm={closeLeadWithValue} /> : null}

      {createStage ? (
        <LeadFormModal
          title={`Novo card em ${createStage}`}
          stage={createStage}
          onCancel={() => setCreateStage(null)}
          onSubmit={(payload) => {
            createLead(createStage, payload);
            setCreateStage(null);
          }}
        />
      ) : null}

      {editingLead ? (
        <LeadFormModal
          title={`Editar ${editingLead.id}`}
          stage={editingLead.etapa}
          initialData={{
            nome: editingLead.nome,
            telefone: editingLead.telefone,
            email: editingLead.email,
            origem: editingLead.origem,
            destino: editingLead.destino,
            vendedor: editingLead.vendedor,
            valorFechado: editingLead.valorFechado || ""
          }}
          onCancel={() => setEditingLead(null)}
          onSubmit={(payload) => {
            updateLead(editingLead.id, {
              ...payload,
              ...(editingLead.etapa === "Fechamento" && payload.valorFechado
                ? { valorFechado: Number(payload.valorFechado), mesRef: new Date().toISOString().slice(0, 7) }
                : {})
            });
            setEditingLead(null);
          }}
        />
      ) : null}
    </>
  );
}

