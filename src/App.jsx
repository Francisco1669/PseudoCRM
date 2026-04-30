import { useMemo, useState } from "react";
import DashboardVendedor from "./components/DashboardVendedor";
import FunilVendasKanban from "./components/FunilVendasKanban";
import RepositorioCotacoes from "./components/RepositorioCotacoes";
import PainelGerencial from "./components/PainelGerencial";
import {
  cotacoesHistorico,
  initialLeads,
  rotasBase,
  seedSellerPerformance,
  sellerTarget,
  STAGES
} from "./data/mockData";
import { formatMonthLabel } from "./utils/formatters";

const sections = [
  { id: "home", title: "Dashboard do Vendedor" },
  { id: "kanban", title: "Funil de Vendas" },
  { id: "memoria", title: "Repositório de Cotações e Rotas" },
  { id: "gestao", title: "Painel Gerencial" }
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

export default function App() {
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const [selectedPeriod, setSelectedPeriod] = useState("2026-04");
  const [quickSearch, setQuickSearch] = useState("");
  const [leads, setLeads] = useState(withInitialOrder(initialLeads));
  const [pendingCloseLead, setPendingCloseLead] = useState(null);

  const periodOptions = useMemo(() => {
    const set = new Set(allPeriods);
    leads.forEach((lead) => set.add(lead.mesRef));
    cotacoesHistorico.forEach((item) => set.add(item.mesRef));
    return Array.from(set).sort();
  }, [leads]);

  const leadsFechadosDoMes = useMemo(
    () => leads.filter((lead) => lead.etapa === "Fechamento" && lead.mesRef === selectedPeriod),
    [leads, selectedPeriod]
  );

  const sellerProjection = useMemo(() => {
    const baseRows = seedSellerPerformance[selectedPeriod] || [];
    const map = new Map(baseRows.map((row) => [row.vendedor, { ...row }]));

    leadsFechadosDoMes.forEach((lead) => {
      const current = map.get(lead.vendedor) || {
        vendedor: lead.vendedor,
        cargas: 0,
        receita: 0,
        oportunidades: 12
      };
      current.cargas += 1;
      current.receita += Number(lead.valorFechado || 0);
      current.oportunidades = Math.max(current.oportunidades, current.cargas + 8);
      map.set(lead.vendedor, current);
    });

    return Array.from(map.values())
      .map((row) => ({
        ...row,
        conversao: row.oportunidades > 0 ? (row.cargas / row.oportunidades) * 100 : 0
      }))
      .sort((a, b) => b.receita - a.receita);
  }, [leadsFechadosDoMes, selectedPeriod]);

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
    const funilResumo = STAGES.map((stage) => ({
      etapa: stage,
      total: mine.filter((lead) => lead.etapa === stage).length
    }));
    const proximos = mine
      .filter((lead) => lead.etapa !== "Fechamento")
      .slice(0, 4)
      .map((lead) => `${lead.nome}: ${lead.origem} -> ${lead.destino}`);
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
      const targetItems = withoutDragged
        .filter((x) => x.etapa === targetStage)
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const insertIndex = targetIndex === null ? targetItems.length : Math.max(0, Math.min(targetIndex, targetItems.length));
      const moved = {
        ...dragged,
        etapa: targetStage,
        mesRef: targetStage === "Fechamento" ? selectedPeriod : dragged.mesRef,
        updatedAt: new Date().toISOString().slice(0, 10)
      };

      const rebuiltTarget = [...targetItems.slice(0, insertIndex), moved, ...targetItems.slice(insertIndex)].map(
        (item, idx) => ({ ...item, sortOrder: idx })
      );

      const other = withoutDragged.filter((x) => x.etapa !== targetStage);
      return normalizeOrders([...other, ...rebuiltTarget]);
    });
  };

  const closeLeadWithValue = (leadId, value) => {
    const parsed = Number(String(value).replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) return false;

    const pending = pendingCloseLead;

    setLeads((current) => {
      const updated = current.map((item) =>
        item.id === leadId
          ? {
              ...item,
              valorFechado: parsed,
              updatedAt: new Date().toISOString().slice(0, 10)
            }
          : item
      );

      const lead = updated.find((x) => x.id === leadId);
      if (!lead) return updated;

      if (lead.etapa === "Fechamento") {
        return updated.map((item) =>
          item.id === leadId ? { ...item, mesRef: selectedPeriod } : item
        );
      }

      const targetIndex = pending?.targetIndex ?? null;
      const withoutDragged = updated.filter((x) => x.id !== leadId);
      const targetItems = withoutDragged
        .filter((x) => x.etapa === "Fechamento")
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const insertIndex = targetIndex === null ? targetItems.length : Math.max(0, Math.min(targetIndex, targetItems.length));

      const moved = {
        ...lead,
        etapa: "Fechamento",
        mesRef: selectedPeriod,
        updatedAt: new Date().toISOString().slice(0, 10)
      };

      const rebuilt = [...targetItems.slice(0, insertIndex), moved, ...targetItems.slice(insertIndex)].map((item, idx) => ({
        ...item,
        sortOrder: idx
      }));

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
    setLeads((current) =>
      normalizeOrders(
        current.map((item) =>
          item.id === leadId
            ? {
                ...item,
                ...payload,
                updatedAt: new Date().toISOString().slice(0, 10)
              }
            : item
        )
      )
    );
  };

  const deleteLead = (leadId) => {
    setLeads((current) => normalizeOrders(current.filter((item) => item.id !== leadId)));
  };

  const cancelCloseModal = () => setPendingCloseLead(null);

  const currentLeadForModal = pendingCloseLead ? leads.find((lead) => lead.id === pendingCloseLead.leadId) : null;

  const commonProps = {
    selectedPeriod,
    setSelectedPeriod,
    periodOptions,
    periodLabel: formatMonthLabel(selectedPeriod)
  };

  const views = {
    home: (
      <DashboardVendedor
        sellerMonth={sellerMonth}
        periodLabel={formatMonthLabel(selectedPeriod)}
        dashboardData={dashboardData}
      />
    ),
    kanban: (
      <FunilVendasKanban
        leads={leads}
        moveLeadToStage={moveLeadToStage}
        pendingCloseLead={currentLeadForModal}
        closeLeadWithValue={closeLeadWithValue}
        cancelCloseModal={cancelCloseModal}
        createLead={createLead}
        updateLead={updateLead}
        deleteLead={deleteLead}
      />
    ),
    memoria: (
      <RepositorioCotacoes
        rotasBase={rotasBase}
        cotacoesHistorico={cotacoesHistorico}
        quickSearch={quickSearch}
        setQuickSearch={setQuickSearch}
        {...commonProps}
      />
    ),
    gestao: <PainelGerencial ranking={sellerProjection} {...commonProps} />
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="px-5 py-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700">AvanteTecnologia</p>
          <h1 className="mt-2 text-lg font-bold text-slate-900">CRM Logística</h1>
        </div>

        <nav className="overflow-x-auto px-4 pb-4 sm:px-6 lg:px-0 lg:py-2">
          <ul className="flex min-w-max gap-2 lg:min-w-0 lg:flex-col lg:gap-1">
            {sections.map((section) => {
              const isActive = activeTab === section.id;
              return (
                <li key={section.id}>
                  <button
                    onClick={() => setActiveTab(section.id)}
                    className={`block w-full px-5 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? "border-l-4 border-cyan-700 bg-cyan-50 text-cyan-800"
                        : "border-l-4 border-transparent text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {section.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{sections.find((s) => s.id === activeTab)?.title}</h2>
            <p className="text-sm text-slate-500">Período ativo: {formatMonthLabel(selectedPeriod)}</p>
          </div>
          <label className="min-w-[220px] text-sm font-medium text-slate-700">
            Mês de Referência
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:ring"
            >
              {periodOptions.map((period) => (
                <option key={period} value={period}>
                  {formatMonthLabel(period)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {views[activeTab]}
      </main>
    </div>
  );
}
