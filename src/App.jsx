import { useMemo, useState } from "react";
import { LayoutDashboard, KanbanSquare, Folders, BarChart3, Package2 } from "lucide-react";
import DashboardVendedor from "./components/DashboardVendedor";
import FunilVendasKanban from "./components/FunilVendasKanban";
import RepositorioCotacoes from "./components/RepositorioCotacoes";
import PainelGerencial from "./components/PainelGerencial";
import {
  cotacoesHistorico as seedCotacoesHistorico,
  initialLeads,
  rotasBase as seedRotasBase,
  seedSellerPerformance,
  sellerTarget,
  STAGES
} from "./data/mockData";
import { formatMonthLabel } from "./utils/formatters";

const sections = [
  { id: "home", title: "Dashboard do Vendedor", icon: LayoutDashboard },
  { id: "kanban", title: "Funil de Vendas", icon: KanbanSquare },
  { id: "memoria", title: "Rotas e Clientes", icon: Folders },
  { id: "gestao", title: "Painel Gerencial", icon: BarChart3 }
];

const allPeriods = Object.keys(seedSellerPerformance).sort();

function withInitialOrder(leads) {
  const counter = Object.fromEntries(STAGES.map((stage) => [stage, 0]));
  return leads.map((lead) => {
    const idx = counter[lead.etapa] || 0;
    counter[lead.etapa] = idx + 1;
    return { ...lead, sortOrder: idx };
  });
}

function normalizeOrders(leads) {
  const grouped = Object.fromEntries(STAGES.map((stage) => [stage, []]));
  leads.forEach((lead) => grouped[lead.etapa].push(lead));
  STAGES.forEach((stage) => {
    grouped[stage]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .forEach((lead, index) => {
        lead.sortOrder = index;
      });
  });
  return [...leads];
}

function makeInitialClientes(leads, cotacoes) {
  const map = new Map();
  let idx = 1;
  leads.forEach((lead) => {
    if (!map.has(lead.nome)) {
      map.set(lead.nome, {
        id: `CL${String(idx++).padStart(3, "0")}`,
        nome: lead.nome,
        telefone: lead.telefone,
        email: lead.email,
        ultimaRota: `${lead.origem} -> ${lead.destino}`
      });
    }
  });
  cotacoes.forEach((cot) => {
    if (!map.has(cot.cliente)) {
      map.set(cot.cliente, {
        id: `CL${String(idx++).padStart(3, "0")}`,
        nome: cot.cliente,
        telefone: "(00) 90000-0000",
        email: `${cot.cliente.toLowerCase().replace(/\s+/g, "")}@cliente.com`,
        ultimaRota: `${cot.origem} -> ${cot.destino}`
      });
    }
  });
  return Array.from(map.values());
}

function getPeriodYear(period) {
  return period.split("-")[0];
}

export default function App() {
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const [selectedPeriod, setSelectedPeriod] = useState("2026-04");
  const [periodMode, setPeriodMode] = useState("monthly");
  const [quickSearch, setQuickSearch] = useState("");
  const [leads, setLeads] = useState(withInitialOrder(initialLeads));
  const [rotasBase, setRotasBase] = useState(seedRotasBase);
  const [cotacoesHistorico] = useState(seedCotacoesHistorico);
  const [clientes, setClientes] = useState(makeInitialClientes(initialLeads, seedCotacoesHistorico));
  const [pendingCloseLead, setPendingCloseLead] = useState(null);

  const periodOptions = useMemo(() => {
    const set = new Set(allPeriods);
    leads.forEach((lead) => set.add(lead.mesRef));
    cotacoesHistorico.forEach((item) => set.add(item.mesRef));
    return Array.from(set).sort();
  }, [leads, cotacoesHistorico]);

  const selectedYear = getPeriodYear(selectedPeriod);

  const leadsFechadosFiltrados = useMemo(() => {
    return leads.filter((lead) => {
      if (lead.etapa !== "Fechamento") return false;
      if (periodMode === "monthly") return lead.mesRef === selectedPeriod;
      return lead.mesRef.startsWith(`${selectedYear}-`);
    });
  }, [leads, selectedPeriod, periodMode, selectedYear]);

  const sellerProjection = useMemo(() => {
    const baseRows =
      periodMode === "monthly"
        ? seedSellerPerformance[selectedPeriod] || []
        : Object.entries(seedSellerPerformance)
            .filter(([period]) => period.startsWith(`${selectedYear}-`))
            .flatMap(([, rows]) => rows);

    const map = new Map();
    baseRows.forEach((row) => {
      const current = map.get(row.vendedor) || { vendedor: row.vendedor, cargas: 0, receita: 0, oportunidades: 0 };
      current.cargas += row.cargas;
      current.receita += row.receita;
      current.oportunidades += row.oportunidades;
      map.set(row.vendedor, current);
    });

    leadsFechadosFiltrados.forEach((lead) => {
      const current = map.get(lead.vendedor) || { vendedor: lead.vendedor, cargas: 0, receita: 0, oportunidades: 12 };
      current.cargas += 1;
      current.receita += Number(lead.valorFechado || 0);
      current.oportunidades = Math.max(current.oportunidades, current.cargas + 8);
      map.set(lead.vendedor, current);
    });

    return Array.from(map.values())
      .map((row) => ({ ...row, conversao: row.oportunidades > 0 ? (row.cargas / row.oportunidades) * 100 : 0 }))
      .sort((a, b) => b.receita - a.receita);
  }, [leadsFechadosFiltrados, selectedPeriod, periodMode, selectedYear]);

  const sellerMonth = useMemo(() => {
    const match = sellerProjection.find((row) => row.vendedor === sellerTarget.nome);
    return {
      metaMensal: sellerTarget.metaMensal,
      metaCargas: sellerTarget.metaCargas,
      faturamentoMes: match?.receita || 0,
      cargasFechadasMes: match?.cargas || 0,
      bonusUnlocked: (match?.receita || 0) >= sellerTarget.metaMensal
    };
  }, [sellerProjection]);

  const dashboardData = useMemo(() => {
    const mine = leads.filter((lead) => lead.vendedor === sellerTarget.nome);
    const funilResumo = STAGES.map((stage) => ({ etapa: stage, total: mine.filter((lead) => lead.etapa === stage).length }));
    const proximos = mine.filter((lead) => lead.etapa !== "Fechamento").slice(0, 4).map((lead) => `${lead.nome}: ${lead.origem} -> ${lead.destino}`);
    return {
      funilResumo,
      proximos,
      rankPosicao: Math.max(1, sellerProjection.findIndex((x) => x.vendedor === sellerTarget.nome) + 1),
      topReceita: sellerProjection[0]?.receita || 0
    };
  }, [leads, sellerProjection]);

  const moveLeadToStage = (leadId, targetStage, targetIndex = null) => {
    const currentLead = leads.find((item) => item.id === leadId);
    if (!currentLead) return;
    if (targetStage === "Fechamento" && currentLead.etapa !== "Fechamento" && !currentLead.valorFechado) {
      setPendingCloseLead({ leadId, targetStage, targetIndex });
      return;
    }

    setLeads((current) => {
      const dragged = current.find((x) => x.id === leadId);
      if (!dragged) return current;
      const withoutDragged = current.filter((x) => x.id !== leadId);
      const targetItems = withoutDragged.filter((x) => x.etapa === targetStage).sort((a, b) => a.sortOrder - b.sortOrder);
      const insertIndex = targetIndex === null ? targetItems.length : Math.max(0, Math.min(targetIndex, targetItems.length));
      const moved = { ...dragged, etapa: targetStage, mesRef: targetStage === "Fechamento" ? selectedPeriod : dragged.mesRef, updatedAt: new Date().toISOString().slice(0, 10) };
      const rebuiltTarget = [...targetItems.slice(0, insertIndex), moved, ...targetItems.slice(insertIndex)].map((item, idx) => ({ ...item, sortOrder: idx }));
      const other = withoutDragged.filter((x) => x.etapa !== targetStage);
      return normalizeOrders([...other, ...rebuiltTarget]);
    });
  };

  const closeLeadWithValue = (leadId, value) => {
    const parsed = Number(String(value).replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) return false;
    const pending = pendingCloseLead;

    setLeads((current) => {
      const updated = current.map((item) => (item.id === leadId ? { ...item, valorFechado: parsed, updatedAt: new Date().toISOString().slice(0, 10) } : item));
      const lead = updated.find((x) => x.id === leadId);
      if (!lead) return updated;

      if (lead.etapa === "Fechamento") {
        return updated.map((item) => (item.id === leadId ? { ...item, mesRef: selectedPeriod } : item));
      }

      const targetIndex = pending?.targetIndex ?? null;
      const withoutDragged = updated.filter((x) => x.id !== leadId);
      const targetItems = withoutDragged.filter((x) => x.etapa === "Fechamento").sort((a, b) => a.sortOrder - b.sortOrder);
      const insertIndex = targetIndex === null ? targetItems.length : Math.max(0, Math.min(targetIndex, targetItems.length));
      const moved = { ...lead, etapa: "Fechamento", mesRef: selectedPeriod, updatedAt: new Date().toISOString().slice(0, 10) };
      const rebuilt = [...targetItems.slice(0, insertIndex), moved, ...targetItems.slice(insertIndex)].map((item, idx) => ({ ...item, sortOrder: idx }));
      const other = withoutDragged.filter((x) => x.etapa !== "Fechamento");
      return normalizeOrders([...other, ...rebuilt]);
    });

    setPendingCloseLead(null);
    return true;
  };

  const createLead = (stage, payload) => {
    setLeads((current) => {
      const maxId = current.reduce((max, item) => Math.max(max, Number(item.id.slice(1)) || 0), 0);
      const nextId = `L${String(maxId + 1).padStart(3, "0")}`;
      const stageCount = current.filter((item) => item.etapa === stage).length;
      const lead = {
        id: nextId,
        nome: payload.nome,
        telefone: payload.telefone,
        email: payload.email,
        origem: payload.origem,
        destino: payload.destino,
        etapa: stage,
        vendedor: payload.vendedor || sellerTarget.nome,
        mesRef: selectedPeriod,
        updatedAt: new Date().toISOString().slice(0, 10),
        sortOrder: stageCount,
        ...(payload.valorFechado ? { valorFechado: Number(payload.valorFechado) } : {})
      };
      return normalizeOrders([...current, lead]);
    });
  };

  const updateLead = (leadId, payload) => {
    setLeads((current) => normalizeOrders(current.map((item) => (item.id === leadId ? { ...item, ...payload, updatedAt: new Date().toISOString().slice(0, 10) } : item))));
  };

  const deleteLead = (leadId) => setLeads((current) => normalizeOrders(current.filter((item) => item.id !== leadId)));

  const createCliente = (payload) => {
    setClientes((current) => {
      const maxId = current.reduce((max, item) => Math.max(max, Number(item.id.slice(2)) || 0), 0);
      return [...current, { id: `CL${String(maxId + 1).padStart(3, "0")}`, ...payload }];
    });
  };
  const updateCliente = (id, payload) => setClientes((current) => current.map((item) => (item.id === id ? { ...item, ...payload } : item)));
  const deleteCliente = (id) => setClientes((current) => current.filter((item) => item.id !== id));
  const createRota = (payload) => {
    setRotasBase((current) => {
      const maxId = current.reduce((max, item) => Math.max(max, Number(item.id.slice(1)) || 0), 0);
      return [...current, { id: `R${String(maxId + 1).padStart(3, "0")}`, ...payload }];
    });
  };
  const updateRota = (id, payload) => setRotasBase((current) => current.map((item) => (item.id === id ? { ...item, ...payload } : item)));
  const deleteRota = (id) => setRotasBase((current) => current.filter((item) => item.id !== id));

  const currentLeadForModal = pendingCloseLead ? leads.find((lead) => lead.id === pendingCloseLead.leadId) : null;

  const commonProps = { selectedPeriod, setSelectedPeriod, periodOptions, periodLabel: formatMonthLabel(selectedPeriod), periodMode, setPeriodMode };

  const views = {
    home: <DashboardVendedor sellerMonth={sellerMonth} periodLabel={formatMonthLabel(selectedPeriod)} dashboardData={dashboardData} />,
    kanban: <FunilVendasKanban leads={leads} moveLeadToStage={moveLeadToStage} pendingCloseLead={currentLeadForModal} closeLeadWithValue={closeLeadWithValue} cancelCloseModal={() => setPendingCloseLead(null)} createLead={createLead} updateLead={updateLead} deleteLead={deleteLead} />,
    memoria: <RepositorioCotacoes clientes={clientes} rotasBase={rotasBase} cotacoesHistorico={cotacoesHistorico} quickSearch={quickSearch} setQuickSearch={setQuickSearch} createCliente={createCliente} updateCliente={updateCliente} deleteCliente={deleteCliente} createRota={createRota} updateRota={updateRota} deleteRota={deleteRota} {...commonProps} />,
    gestao: <PainelGerencial ranking={sellerProjection} {...commonProps} />
  };

  return (
    <div className="min-h-screen bg-avante-soft/30 text-slate-900 lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="border-b border-avante-light/30 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:shadow-sm">
        <div className="border-b border-avante-light/20 bg-avante-primary/5 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-md border border-avante-light/30">
              <img src="/image.png" alt="Logotipo Avante" className="h-8 w-8 object-contain" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-avante-dark">Avante</p>
              <h1 className="text-base font-extrabold text-avante-primary">CRM Logística</h1>
            </div>
          </div>
        </div>

        <nav className="overflow-x-auto px-4 pb-4 pt-6 sm:px-6 lg:px-3 lg:py-6">
          <ul className="flex min-w-max gap-2 lg:min-w-0 lg:flex-col lg:gap-2">
            {sections.map((section) => {
              const isActive = activeTab === section.id;
              const Icon = section.icon;
              return (
                <li key={section.id}>
                  <button
                    onClick={() => setActiveTab(section.id)}
                    style={isActive ? { backgroundColor: '#C0239A', color: '#ffffff' } : {}}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold transition-all ${
                      isActive
                        ? "shadow-md shadow-avante-primary/30"
                        : "text-avante-dark hover:bg-avante-soft/80"
                    }`}
                  >
                    <Icon size={18} className={isActive ? "text-white" : "text-avante-light"} />
                    {section.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-8 rounded-2xl border border-avante-light/20 bg-white px-6 py-5 shadow-sm sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-avante-soft text-avante-primary">
               {(() => {
                 const ActiveIcon = sections.find(s => s.id === activeTab)?.icon || LayoutDashboard;
                 return <ActiveIcon size={24} />;
               })()}
            </div>
            <div>
              <h2 className="text-2xl font-black text-avante-dark">{sections.find((s) => s.id === activeTab)?.title}</h2>
              <p className="text-sm font-medium text-avante-light">Período ativo: {formatMonthLabel(selectedPeriod)}</p>
            </div>
          </div>
          <label className="min-w-[240px] text-xs font-bold uppercase tracking-wider text-avante-dark">
            Mês de Referência
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="mt-1 w-full cursor-pointer rounded-lg border-2 border-avante-light/40 bg-white px-4 py-2.5 text-sm font-bold text-avante-dark outline-none ring-avante-primary/50 transition focus:border-avante-primary focus:ring-4"
            >
              {periodOptions.map((period) => (
                <option key={period} value={period}>
                  {formatMonthLabel(period)}
                </option>
              ))}
            </select>
          </label>
        </header>
        {views[activeTab]}
      </main>
    </div>
  );
}
