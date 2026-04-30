import { useMemo, useState } from "react";
import { formatCurrency, formatDateBR, formatMonthLabel } from "../utils/formatters";
import { Search, CalendarDays, Users, Navigation, History, Plus, Edit2, Trash2 } from "lucide-react";

const statusClassMap = {
  Aprovada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Revisão: "bg-amber-50 text-amber-800 border-amber-200",
  Negociando: "bg-blue-50 text-blue-800 border-blue-200"
};

const blankCliente = { nome: "", telefone: "", email: "", ultimaRota: "" };
const blankRota = { origem: "", destino: "", parceiro: "", custoBase: "", data: "" };

function auditTableWrapper(children) {
  return <div className="overflow-x-auto rounded-lg border border-avante-light/50 bg-white shadow-sm text-avante-dark">{children}</div>;
}

function CrudModal({ title, fields, values, setValues, onCancel, onSave }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-avante-dark/50 p-4">
      <div className="w-full max-w-xl rounded-lg bg-white p-5 shadow-xl">
        <h4 className="text-lg font-bold text-slate-900">{title}</h4>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <input
              key={field.key}
              className={`rounded-md border border-avante-light/50 px-3 py-2 text-sm ${field.full ? "sm:col-span-2" : ""}`}
              placeholder={field.label}
              value={values[field.key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
            />
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-md border border-avante-light/50 px-3 py-2 text-sm font-medium">Cancelar</button>
          <button onClick={onSave} className="rounded-md bg-avante-primary px-3 py-2 text-sm font-semibold text-white">Salvar</button>
        </div>
      </div>
    </div>
  );
}

export default function RepositorioCotacoes({
  clientes,
  rotasBase,
  cotacoesHistorico,
  quickSearch,
  setQuickSearch,
  selectedPeriod,
  setSelectedPeriod,
  periodOptions,
  createCliente,
  updateCliente,
  deleteCliente,
  createRota,
  updateRota,
  deleteRota
}) {
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [clienteDraft, setClienteDraft] = useState(blankCliente);

  const [showRotaModal, setShowRotaModal] = useState(false);
  const [editingRota, setEditingRota] = useState(null);
  const [rotaDraft, setRotaDraft] = useState(blankRota);

  const normalizedSearch = quickSearch.trim().toLowerCase();

  const filteredClientes = useMemo(() => {
    return clientes.filter((row) => {
      if (!normalizedSearch) return true;
      const blob = `${row.nome} ${row.telefone} ${row.email} ${row.ultimaRota}`.toLowerCase();
      return blob.includes(normalizedSearch);
    });
  }, [clientes, normalizedSearch]);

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

  const clienteFields = [
    { key: "nome", label: "Nome do cliente" },
    { key: "telefone", label: "Telefone" },
    { key: "email", label: "E-mail", full: true },
    { key: "ultimaRota", label: "Última rota (Origem -> Destino)", full: true }
  ];

  const rotaFields = [
    { key: "origem", label: "Origem" },
    { key: "destino", label: "Destino" },
    { key: "parceiro", label: "Parceiro de transporte" },
    { key: "custoBase", label: "Custo base (R$)" },
    { key: "data", label: "Data (YYYY-MM-DD)", full: true }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="text-sm font-medium text-avante-dark">
          Filtro rápido por cliente, rota ou parceiro
          <div className="relative mt-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Ex: São Paulo Uruguaiana"
              className="w-full rounded-md border border-avante-light/50 pl-9 pr-3 py-2 text-sm outline-none ring-avante-light focus:ring"
            />
          </div>
        </label>
        <label className="text-sm font-medium text-avante-dark">
          Período do histórico
          <div className="relative mt-1">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full rounded-md border border-avante-light/50 bg-white pl-9 pr-3 py-2 text-sm outline-none ring-avante-light focus:ring"
            >
              {periodOptions.map((period) => (
                <option key={period} value={period}>
                  {formatMonthLabel(period)}
                </option>
              ))}
            </select>
          </div>
        </label>
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-avante-dark">
            <Users className="h-4 w-4 text-avante-primary" />
            Repositório de Clientes
          </h3>
          <button
            onClick={() => {
              setEditingCliente(null);
              setClienteDraft(blankCliente);
              setShowClienteModal(true);
            }}
            className="flex items-center gap-1 rounded border border-avante-light bg-avante-soft px-3 py-1.5 text-xs font-semibold text-avante-primary transition-colors hover:bg-avante-primary hover:text-white"
          >
            <Plus className="h-4 w-4" /> Novo Cliente
          </button>
        </div>
        {auditTableWrapper(
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead style={{ backgroundColor: '#8A1570', color: '#f1f5f9' }} className="text-left text-xs uppercase tracking-wider">
              <tr>
                <th className="border-b border-slate-950 px-4 py-3">Cliente</th>
                <th className="border-b border-slate-950 px-4 py-3">Telefone</th>
                <th className="border-b border-slate-950 px-4 py-3">E-mail</th>
                <th className="border-b border-slate-950 px-4 py-3">Última Rota</th>
                <th className="border-b border-slate-950 px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="text-slate-800">
              {filteredClientes.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-avante-soft/35"}>
                  <td className="border-b border-slate-200 px-4 py-3 font-semibold">{row.nome}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.telefone}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.email}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.ultimaRota}</td>
                  <td className="border-b border-slate-200 px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCliente(row);
                          setClienteDraft({ nome: row.nome, telefone: row.telefone, email: row.email, ultimaRota: row.ultimaRota });
                          setShowClienteModal(true);
                        }}
                        className="rounded border border-avante-light/50 px-2 py-1 text-xs font-medium hover:bg-slate-50 transition-colors"
                        title="Editar Cliente"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteCliente(row.id)}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                        title="Remover Cliente"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-avante-dark">
            <Navigation className="h-4 w-4 text-avante-primary" />
            Base de Rotas e Custos
          </h3>
          <button
            onClick={() => {
              setEditingRota(null);
              setRotaDraft(blankRota);
              setShowRotaModal(true);
            }}
            className="flex items-center gap-1 rounded border border-avante-light bg-avante-soft px-3 py-1.5 text-xs font-semibold text-avante-primary transition-colors hover:bg-avante-primary hover:text-white"
          >
            <Plus className="h-4 w-4" /> Nova Rota
          </button>
        </div>
        {auditTableWrapper(
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead style={{ backgroundColor: '#8A1570', color: '#f1f5f9' }} className="text-left text-xs uppercase tracking-wider">
              <tr>
                <th className="border-b border-slate-950 px-4 py-3">Origem</th>
                <th className="border-b border-slate-950 px-4 py-3">Destino</th>
                <th className="border-b border-slate-950 px-4 py-3">Parceiro de Transporte</th>
                <th className="border-b border-slate-950 px-4 py-3">Custo Base</th>
                <th className="border-b border-slate-950 px-4 py-3">Data</th>
                <th className="border-b border-slate-950 px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="text-slate-800">
              {filteredRotas.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-avante-soft/35"}>
                  <td className="border-b border-slate-200 px-4 py-3">{row.origem}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.destino}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{row.parceiro}</td>
                  <td className="border-b border-slate-200 px-4 py-3 font-semibold">{formatCurrency(row.custoBase)}</td>
                  <td className="border-b border-slate-200 px-4 py-3">{formatDateBR(row.data)}</td>
                  <td className="border-b border-slate-200 px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingRota(row);
                          setRotaDraft({
                            origem: row.origem,
                            destino: row.destino,
                            parceiro: row.parceiro,
                            custoBase: String(row.custoBase),
                            data: row.data
                          });
                          setShowRotaModal(true);
                        }}
                        className="rounded border border-avante-light/50 px-2 py-1 text-xs font-medium hover:bg-slate-50 transition-colors"
                        title="Editar Rota"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteRota(row.id)}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                        title="Remover Rota"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-avante-dark">
          <History className="h-4 w-4 text-avante-primary" />
          Histórico de Cotações Enviadas ({formatMonthLabel(selectedPeriod)})
        </h3>
        {auditTableWrapper(
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead style={{ backgroundColor: '#8A1570', color: '#f1f5f9' }} className="text-left text-xs uppercase tracking-wider">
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
            <tbody className="text-slate-800">
              {filteredHistorico.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-avante-soft/35"}>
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

      {showClienteModal ? (
        <CrudModal
          title={editingCliente ? `Editar Cliente ${editingCliente.id}` : "Novo Cliente"}
          fields={clienteFields}
          values={clienteDraft}
          setValues={setClienteDraft}
          onCancel={() => {
            setShowClienteModal(false);
            setEditingCliente(null);
            setClienteDraft(blankCliente);
          }}
          onSave={() => {
            if (!clienteDraft.nome || !clienteDraft.telefone || !clienteDraft.email) return;
            if (editingCliente) {
              updateCliente(editingCliente.id, clienteDraft);
            } else {
              createCliente(clienteDraft);
            }
            setShowClienteModal(false);
            setEditingCliente(null);
            setClienteDraft(blankCliente);
          }}
        />
      ) : null}

      {showRotaModal ? (
        <CrudModal
          title={editingRota ? `Editar Rota ${editingRota.id}` : "Nova Rota"}
          fields={rotaFields}
          values={rotaDraft}
          setValues={setRotaDraft}
          onCancel={() => {
            setShowRotaModal(false);
            setEditingRota(null);
            setRotaDraft(blankRota);
          }}
          onSave={() => {
            if (!rotaDraft.origem || !rotaDraft.destino || !rotaDraft.parceiro || !rotaDraft.custoBase || !rotaDraft.data) return;
            const payload = { ...rotaDraft, custoBase: Number(rotaDraft.custoBase) };
            if (editingRota) {
              updateRota(editingRota.id, payload);
            } else {
              createRota(payload);
            }
            setShowRotaModal(false);
            setEditingRota(null);
            setRotaDraft(blankRota);
          }}
        />
      ) : null}
    </div>
  );
}


