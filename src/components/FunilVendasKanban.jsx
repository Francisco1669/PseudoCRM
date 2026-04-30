import { useMemo, useState } from "react";
import { STAGES, sellerTarget } from "../data/mockData";
import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../utils/formatters";
import { Plus, GripVertical, Edit2, Trash2, ArrowRight, Clock3, History } from "lucide-react";

const initialForm = {
  nome: "",
  telefone: "",
  email: "",
  origem: "",
  destino: "",
  vendedor: sellerTarget.nome,
  valorEstimado: "",
  valorFechado: ""
};

function daysWithoutAdvance(lastMovedAt) {
  if (!lastMovedAt) return 0;
  const now = new Date();
  const date = new Date(`${lastMovedAt}T00:00:00`);
  return Math.floor((now - date) / (1000 * 60 * 60 * 24));
}

function LeadFormModal({ title, stage, initialData, onCancel, onSubmit }) {
  const [form, setForm] = useState(initialData || initialForm);
  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = () => {
    if (!form.nome || !form.telefone || !form.email || !form.origem || !form.destino) return;
    const payload = {
      ...form,
      ...(form.valorEstimado ? { valorEstimado: Number(form.valorEstimado) } : {}),
      ...(form.valorFechado ? { valorFechado: Number(form.valorFechado) } : {})
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-avante-dark">{title}</h4>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Nome do cliente" value={form.nome} onChange={(e) => handleChange("nome", e.target.value)} />
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Telefone" value={form.telefone} onChange={(e) => handleChange("telefone", e.target.value)} />
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm sm:col-span-2" placeholder="E-mail" value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Origem" value={form.origem} onChange={(e) => handleChange("origem", e.target.value)} />
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Destino" value={form.destino} onChange={(e) => handleChange("destino", e.target.value)} />
          <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Vendedor" value={form.vendedor} onChange={(e) => handleChange("vendedor", e.target.value)} />
          {(stage === "Cotação" || form.valorEstimado) ? <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Valor estimado (R$)" value={form.valorEstimado} onChange={(e) => handleChange("valorEstimado", e.target.value)} /> : null}
          {(stage === "Fechamento" || form.valorFechado) ? <input className="rounded-md border border-avante-light/50 px-3 py-2 text-sm" placeholder="Valor fechado (R$)" value={form.valorFechado} onChange={(e) => handleChange("valorFechado", e.target.value)} /> : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium">Cancelar</button>
          <button onClick={submit} className="rounded-md bg-avante-primary px-3 py-2 text-sm font-semibold text-white hover:bg-avante-dark">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function RequirementModal({ lead, type, onClose, onConfirm }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const label = type === "estimate" ? "valor estimado" : "valor final";

  const handleConfirm = () => {
    const ok = onConfirm(lead.id, value);
    if (!ok) setError(`Informe um ${label} válido maior que zero.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-avante-dark">Campo obrigatório da etapa</h4>
        <p className="mt-1 text-sm text-slate-600">
          Para avançar <span className="font-semibold">{lead.nome}</span>, informe o {label}.
        </p>
        <input value={value} onChange={(e) => { setValue(e.target.value); setError(""); }} placeholder="Ex: 12500" className="mt-3 w-full rounded-md border border-avante-light/50 px-3 py-2 text-sm" />
        {error ? <p className="mt-2 text-sm font-medium text-red-600">{error}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium">Cancelar</button>
          <button onClick={handleConfirm} className="rounded-md bg-avante-primary px-3 py-2 text-sm font-semibold text-white hover:bg-avante-dark">Confirmar</button>
        </div>
      </div>
    </div>
  );
}

export default function FunilVendasKanban({
  leads,
  moveLeadToStage,
  pendingRequirement,
  pendingRequirementType,
  satisfyPendingRequirement,
  cancelPendingRequirement,
  createLead,
  updateLead,
  deleteLead,
  globalSearch,
  leadHistoryById
}) {
  const [drag, setDrag] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const [createStage, setCreateStage] = useState(null);
  const [editingLead, setEditingLead] = useState(null);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((stage) => [stage, []]));
    leads.forEach((lead) => map[lead.etapa].push(lead));
    STAGES.forEach((stage) => map[stage].sort((a, b) => a.sortOrder - b.sortOrder));
    return map;
  }, [leads]);

  const getDraggedLeadId = (event) => {
    const fromTransfer = event.dataTransfer?.getData("text/plain");
    return fromTransfer || drag?.leadId || null;
  };

  const onDropStage = (event, stage, index = null) => {
    event.preventDefault();
    event.stopPropagation();
    const leadId = getDraggedLeadId(event);
    if (!leadId) return;
    const fallbackIndex = index === null ? grouped[stage].length : index;
    moveLeadToStage(leadId, stage, fallbackIndex);
    setDrag(null);
    setOverStage(null);
  };

  return (
    <>
      <div className="mb-3 rounded-lg border border-avante-light/30 bg-white px-4 py-2 text-xs font-semibold text-avante-dark">
        {globalSearch ? `Busca global ativa: "${globalSearch}"` : "Arraste os cards para avançar no funil comercial."}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[1180px] gap-4 lg:min-w-0 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(stage);
              }}
              onDragLeave={() => setOverStage((current) => (current === stage ? null : current))}
              onDrop={(e) => onDropStage(e, stage)}
              className={`rounded-lg border p-3 transition ${overStage === stage ? "border-avante-primary bg-avante-soft/70" : "border-avante-light/40 bg-slate-50"}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-avante-dark">{stage}</h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-avante-dark shadow-sm">{grouped[stage].length}</span>
                </div>
                <button onClick={() => setCreateStage(stage)} className="flex items-center gap-1 rounded bg-white px-2.5 py-1.5 text-xs font-bold text-avante-primary transition-colors hover:bg-avante-soft hover:text-avante-dark shadow-sm">
                  <Plus size={14} /> Novo
                </button>
              </div>

              {grouped[stage].length === 0 ? (
                <div className="rounded-lg border border-dashed border-avante-light/40 bg-white/70 p-4 text-center">
                  <p className="text-xs font-semibold text-slate-500">Sem cards nesta etapa.</p>
                  <button onClick={() => setCreateStage(stage)} className="mt-2 rounded-md bg-avante-primary px-3 py-1.5 text-xs font-bold text-white">Criar oportunidade</button>
                </div>
              ) : null}

              <div className="space-y-3">
                {grouped[stage].map((lead, index) => {
                  const days = daysWithoutAdvance(lead.lastMovedAt || lead.updatedAt);
                  const history = leadHistoryById[lead.id] || [];
                  const lastEvents = history.slice(-2).reverse();

                  return (
                    <div key={lead.id} onDragOver={(e) => e.preventDefault()} onDrop={(e) => onDropStage(e, stage, index)}>
                      <Card draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", lead.id); e.dataTransfer.effectAllowed = "move"; setDrag({ leadId: lead.id }); }} className="group cursor-grab border-avante-light/30 bg-white active:cursor-grabbing hover:border-avante-primary hover:shadow-md transition-all">
                        <CardContent className="p-3.5 relative">
                          <div className="absolute right-2 top-3 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100 cursor-grab active:cursor-grabbing">
                            <GripVertical size={16} />
                          </div>
                          <div className="flex items-start justify-between gap-2 pr-6">
                            <p className="text-sm font-black text-avante-dark leading-tight">{lead.nome}</p>
                          </div>
                          <div className="mt-1.5 mb-2 inline-flex rounded bg-avante-soft px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-avante-primary">
                            {lead.id}
                          </div>

                          {days > 3 ? (
                            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              <Clock3 size={10} /> {days} dias sem avanço
                            </div>
                          ) : (
                            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <Clock3 size={10} /> atualizado há {days}d
                            </div>
                          )}

                          <div className="space-y-1.5 text-xs font-medium text-slate-600">
                            <p className="flex items-center gap-1">
                              Rota: <span className="font-bold text-slate-800">{lead.origem}</span> <ArrowRight size={10} className="text-avante-light" /> <span className="font-bold text-slate-800">{lead.destino}</span>
                            </p>
                            <p>T: {lead.telefone}</p>
                            <p className="truncate">E: {lead.email}</p>
                            {stage === "Fechamento" ? <p>V: {lead.vendedor}</p> : null}
                            {lead.valorEstimado ? <p>Estimativa: <span className="font-bold text-avante-dark">{formatCurrency(lead.valorEstimado)}</span></p> : null}
                          </div>

                          {lead.valorFechado ? <p className="mt-2 text-sm font-black text-avante-primary">Fechamento: {formatCurrency(lead.valorFechado)}</p> : null}

                          <div className="mt-3 rounded-md border border-avante-light/30 bg-avante-soft/40 p-2">
                            <p className="mb-1 flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-avante-dark"><History size={10} /> Linha do tempo</p>
                            {lastEvents.length ? (
                              <div className="space-y-1 text-[10px] text-slate-600">
                                {lastEvents.map((evt) => (
                                  <p key={evt.id}>{evt.actor} moveu {evt.fromStage} {'->'} {evt.toStage}</p>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[10px] text-slate-500">Sem movimentações registradas.</p>
                            )}
                          </div>

                          <div className="mt-4 flex justify-between gap-2 pt-3 border-t border-slate-100">
                            <button onClick={() => setEditingLead(lead)} className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-50 px-2 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 border border-slate-200">
                              <Edit2 size={12} /> Editar
                            </button>
                            <button onClick={() => deleteLead(lead.id)} className="flex items-center justify-center rounded-md bg-red-50/50 px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 hover:text-red-700 border border-red-100">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {pendingRequirement ? (
        <RequirementModal
          lead={pendingRequirement}
          type={pendingRequirementType}
          onClose={cancelPendingRequirement}
          onConfirm={satisfyPendingRequirement}
        />
      ) : null}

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
            valorEstimado: editingLead.valorEstimado || "",
            valorFechado: editingLead.valorFechado || ""
          }}
          onCancel={() => setEditingLead(null)}
          onSubmit={(payload) => {
            updateLead(editingLead.id, payload);
            setEditingLead(null);
          }}
        />
      ) : null}
    </>
  );
}
