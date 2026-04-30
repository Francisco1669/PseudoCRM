import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, KanbanSquare, Folders, BarChart3, Search, UserCircle2 } from "lucide-react";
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
    return {
      ...lead,
      sortOrder: idx,
      lastMovedAt: lead.updatedAt,
      valorEstimado: lead.valorEstimado || (lead.etapa === "Cotação" ? Math.round((lead.valorFechado || 0) * 0.9) : undefined)
    };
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

function includesGlobalSearch(lead, search) {
  if (!search) return true;
  const blob = `${lead.id} ${lead.nome} ${lead.vendedor} ${lead.origem} ${lead.destino}`.toLowerCase();
  return blob.includes(search);
}

function buildHistory(leads, activeUser) {
  const history = {};
  leads.forEach((lead) => {
    history[lead.id] = [
      {
        id: `${lead.id}-seed`,
        leadId: lead.id,
        actor: activeUser,
        fromStage: "-",
        toStage: lead.etapa,
        timestamp: `${lead.updatedAt}T09:00:00`
      }
    ];
  });
  return history;
}

function rankProjectionFor(mode, period, leads) {
  const year = getPeriodYear(period);
  const baseRows =
    mode === "monthly"
      ? seedSellerPerformance[period] || []
      : Object.entries(seedSellerPerformance)
          .filter(([key]) => key.startsWith(`${year}-`))
          .flatMap(([, rows]) => rows);

  const map = new Map();
  baseRows.forEach((row) => {
    const current = map.get(row.vendedor) || { vendedor: row.vendedor, cargas: 0, receita: 0, oportunidades: 0 };
    current.cargas += row.cargas;
    current.receita += row.receita;
    current.oportunidades += row.oportunidades;
    map.set(row.vendedor, current);
  });

  const filteredClosed = leads.filter((lead) => {
    if (lead.etapa !== "Fechamento") return false;
    return mode === "monthly" ? lead.mesRef === period : lead.mesRef.startsWith(`${year}-`);
  });

  filteredClosed.forEach((lead) => {
    const current = map.get(lead.vendedor) || { vendedor: lead.vendedor, cargas: 0, receita: 0, oportunidades: 12 };
    current.cargas += 1;
    current.receita += Number(lead.valorFechado || 0);
    current.oportunidades = Math.max(current.oportunidades, current.cargas + 8);
    map.set(lead.vendedor, current);
  });

  return Array.from(map.values())
    .map((row) => ({ ...row, conversao: row.oportunidades > 0 ? (row.cargas / row.oportunidades) * 100 : 0 }))
    .sort((a, b) => b.receita - a.receita);
}

function SkeletonPane() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-16 rounded-xl bg-avante-soft/70" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-40 rounded-xl bg-avante-soft/60" />
        <div className="h-40 rounded-xl bg-avante-soft/60" />
      </div>
      <div className="h-56 rounded-xl bg-avante-soft/50" />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState(sections[0].id);
  const [selectedPeriod, setSelectedPeriod] = useState("2026-04");
  const [periodMode, setPeriodMode] = useState("monthly");
  const [globalSearch, setGlobalSearch] = useState("");
  const [activeUser] = useState("João Martins");
  const [leads, setLeads] = useState(withInitialOrder(initialLeads));
  const [rotasBase, setRotasBase] = useState(seedRotasBase);
  const [cotacoesHistorico] = useState(seedCotacoesHistorico);
  const [clientes, setClientes] = useState(makeInitialClientes(initialLeads, seedCotacoesHistorico));
  const [pendingRequirement, setPendingRequirement] = useState(null);
  const [leadHistoryById, setLeadHistoryById] = useState(() => buildHistory(withInitialOrder(initialLeads), activeUser));
  const [toastQueue, setToastQueue] = useState([]);
  const [uiLoading, setUiLoading] = useState(true);

  useEffect(() => {
    setUiLoading(true);
    const timer = setTimeout(() => setUiLoading(false), 520);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const addToast = (message, type = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToastQueue((current) => [...current, { id, message, type }]);
    setTimeout(() => {
      setToastQueue((current) => current.filter((t) => t.id !== id));
    }, 2500);
  };

  const normalizedGlobalSearch = globalSearch.trim().toLowerCase();

  const periodOptions = useMemo(() => {
    const set = new Set(allPeriods);
    leads.forEach((lead) => set.add(lead.mesRef));
    cotacoesHistorico.forEach((item) => set.add(item.mesRef));
    return Array.from(set).sort();
  }, [leads, cotacoesHistorico]);

  const currentRanking = useMemo(() => rankProjectionFor(periodMode, selectedPeriod, leads), [periodMode, selectedPeriod, leads]);

  const previousPeriod = useMemo(() => {
    if (periodMode === "monthly") {
      const idx = periodOptions.indexOf(selectedPeriod);
      return idx > 0 ? periodOptions[idx - 1] : selectedPeriod;
    }
    const prevYear = String(Number(getPeriodYear(selectedPeriod)) - 1);
    return `${prevYear}-12`;
  }, [periodMode, periodOptions, selectedPeriod]);

  const previousRanking = useMemo(() => rankProjectionFor(periodMode, previousPeriod, leads), [periodMode, previousPeriod, leads]);

  const filteredRanking = useMemo(() => {
    if (!normalizedGlobalSearch) return currentRanking;
    return currentRanking.filter((row) => row.vendedor.toLowerCase().includes(normalizedGlobalSearch));
  }, [currentRanking, normalizedGlobalSearch]);

  const filteredLeads = useMemo(() => leads.filter((lead) => includesGlobalSearch(lead, normalizedGlobalSearch)), [leads, normalizedGlobalSearch]);

  const sellerMonth = useMemo(() => {
    const match = currentRanking.find((row) => row.vendedor === sellerTarget.nome);
    return {
      metaMensal: sellerTarget.metaMensal,
      metaCargas: sellerTarget.metaCargas,
      faturamentoMes: match?.receita || 0,
      cargasFechadasMes: match?.cargas || 0,
      bonusUnlocked: (match?.receita || 0) >= sellerTarget.metaMensal
    };
  }, [currentRanking]);

  const dashboardData = useMemo(() => {
    const mine = leads.filter((lead) => lead.vendedor === sellerTarget.nome);
    const funilResumo = STAGES.map((stage) => ({ etapa: stage, total: mine.filter((lead) => lead.etapa === stage).length }));
    const proximos = mine
      .filter((lead) => lead.etapa !== "Fechamento")
      .slice(0, 4)
      .map((lead) => `${lead.nome}: ${lead.origem} -> ${lead.destino}`);
    return {
      funilResumo,
      proximos,
      rankPosicao: Math.max(1, currentRanking.findIndex((x) => x.vendedor === sellerTarget.nome) + 1),
      topReceita: currentRanking[0]?.receita || 0
    };
  }, [leads, currentRanking]);

  const appendHistory = (leadId, fromStage, toStage) => {
    setLeadHistoryById((current) => {
      const event = {
        id: `${leadId}-${Date.now()}`,
        leadId,
        actor: activeUser,
        fromStage,
        toStage,
        timestamp: new Date().toISOString()
      };
      return { ...current, [leadId]: [...(current[leadId] || []), event] };
    });
  };

  const moveLeadToStage = (leadId, targetStage, targetIndex = null) => {
    const currentLead = leads.find((item) => item.id === leadId);
    if (!currentLead) return;

    if (targetStage === "Cotação" && currentLead.etapa !== "Cotação" && !currentLead.valorEstimado) {
      setPendingRequirement({ type: "estimate", leadId, targetStage, targetIndex });
      addToast("Informe o valor estimado para entrar em Cotação.", "warning");
      return;
    }

    if (targetStage === "Fechamento" && currentLead.etapa !== "Fechamento" && !currentLead.valorFechado) {
      setPendingRequirement({ type: "close", leadId, targetStage, targetIndex });
      addToast("Informe o valor final para concluir o Fechamento.", "warning");
      return;
    }

    setLeads((current) => {
      const dragged = current.find((x) => x.id === leadId);
      if (!dragged) return current;
      const withoutDragged = current.filter((x) => x.id !== leadId);
      const targetItems = withoutDragged.filter((x) => x.etapa === targetStage).sort((a, b) => a.sortOrder - b.sortOrder);
      const insertIndex = targetIndex === null ? targetItems.length : Math.max(0, Math.min(targetIndex, targetItems.length));
      const moved = {
        ...dragged,
        etapa: targetStage,
        mesRef: targetStage === "Fechamento" ? selectedPeriod : dragged.mesRef,
        lastMovedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10)
      };
      const rebuiltTarget = [...targetItems.slice(0, insertIndex), moved, ...targetItems.slice(insertIndex)].map((item, idx) => ({ ...item, sortOrder: idx }));
      const other = withoutDragged.filter((x) => x.etapa !== targetStage);
      return normalizeOrders([...other, ...rebuiltTarget]);
    });

    appendHistory(leadId, currentLead.etapa, targetStage);
    addToast(`Card ${leadId} movido para ${targetStage}.`, "success");
  };

  const satisfyPendingRequirement = (leadId, value) => {
    const requirement = pendingRequirement;
    if (!requirement || requirement.leadId !== leadId) return false;

    const parsed = Number(String(value).replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) return false;

    setLeads((current) =>
      current.map((item) =>
        item.id === leadId
          ? {
              ...item,
              ...(requirement.type === "estimate" ? { valorEstimado: parsed } : { valorFechado: parsed }),
              updatedAt: new Date().toISOString().slice(0, 10)
            }
          : item
      )
    );

    const nextStage = requirement.targetStage;
    const nextIndex = requirement.targetIndex;
    setPendingRequirement(null);

    setTimeout(() => {
      moveLeadToStage(leadId, nextStage, nextIndex);
      addToast(requirement.type === "estimate" ? "Valor estimado registrado." : "Valor final registrado.", "success");
    }, 0);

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
        lastMovedAt: new Date().toISOString().slice(0, 10),
        sortOrder: stageCount,
        ...(payload.valorEstimado ? { valorEstimado: Number(payload.valorEstimado) } : {}),
        ...(payload.valorFechado ? { valorFechado: Number(payload.valorFechado) } : {})
      };
      return normalizeOrders([...current, lead]);
    });
    addToast("Nova oportunidade criada.", "success");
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
    addToast(`Card ${leadId} atualizado.`, "info");
  };

  const deleteLead = (leadId) => {
    setLeads((current) => normalizeOrders(current.filter((item) => item.id !== leadId)));
    addToast(`Card ${leadId} removido.`, "warning");
  };

  const createCliente = (payload) => {
    setClientes((current) => {
      const maxId = current.reduce((max, item) => Math.max(max, Number(item.id.slice(2)) || 0), 0);
      return [...current, { id: `CL${String(maxId + 1).padStart(3, "0")}`, ...payload }];
    });
    addToast("Cliente cadastrado com sucesso.", "success");
  };

  const updateCliente = (id, payload) => {
    setClientes((current) => current.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    addToast(`Cliente ${id} atualizado.`, "info");
  };

  const deleteCliente = (id) => {
    setClientes((current) => current.filter((item) => item.id !== id));
    addToast(`Cliente ${id} removido.`, "warning");
  };

  const createRota = (payload) => {
    setRotasBase((current) => {
      const maxId = current.reduce((max, item) => Math.max(max, Number(item.id.slice(1)) || 0), 0);
      return [...current, { id: `R${String(maxId + 1).padStart(3, "0")}`, ...payload }];
    });
    addToast("Rota adicionada à base.", "success");
  };

  const updateRota = (id, payload) => {
    setRotasBase((current) => current.map((item) => (item.id === id ? { ...item, ...payload } : item)));
    addToast(`Rota ${id} atualizada.`, "info");
  };

  const deleteRota = (id) => {
    setRotasBase((current) => current.filter((item) => item.id !== id));
    addToast(`Rota ${id} removida.`, "warning");
  };

  const commonProps = {
    selectedPeriod,
    setSelectedPeriod,
    periodOptions,
    periodLabel: formatMonthLabel(selectedPeriod),
    periodMode,
    setPeriodMode
  };

  const filteredPreviousRanking = useMemo(() => {
    if (!normalizedGlobalSearch) return previousRanking;
    return previousRanking.filter((row) => row.vendedor.toLowerCase().includes(normalizedGlobalSearch));
  }, [previousRanking, normalizedGlobalSearch]);

  const views = {
    home: <DashboardVendedor sellerMonth={sellerMonth} periodLabel={formatMonthLabel(selectedPeriod)} dashboardData={dashboardData} />,
    kanban: (
      <FunilVendasKanban
        leads={filteredLeads}
        moveLeadToStage={moveLeadToStage}
        pendingRequirement={pendingRequirement ? leads.find((l) => l.id === pendingRequirement.leadId) : null}
        pendingRequirementType={pendingRequirement?.type || null}
        satisfyPendingRequirement={satisfyPendingRequirement}
        cancelPendingRequirement={() => setPendingRequirement(null)}
        createLead={createLead}
        updateLead={updateLead}
        deleteLead={deleteLead}
        globalSearch={globalSearch}
        leadHistoryById={leadHistoryById}
      />
    ),
    memoria: (
      <RepositorioCotacoes
        clientes={clientes}
        rotasBase={rotasBase}
        cotacoesHistorico={cotacoesHistorico}
        quickSearch={globalSearch}
        setQuickSearch={setGlobalSearch}
        createCliente={createCliente}
        updateCliente={updateCliente}
        deleteCliente={deleteCliente}
        createRota={createRota}
        updateRota={updateRota}
        deleteRota={deleteRota}
        {...commonProps}
      />
    ),
    gestao: (
      <PainelGerencial
        ranking={filteredRanking}
        previousRanking={filteredPreviousRanking}
        globalSearch={globalSearch}
        onGenerateReport={() => addToast("Relatório gerado (mock).", "success")}
        metaMensalTarget={sellerTarget.metaMensal}
        {...commonProps}
      />
    )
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
                    style={isActive ? { backgroundColor: "#C0239A", color: "#ffffff" } : {}}
                    className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold transition-all ${
                      isActive ? "shadow-md shadow-avante-primary/30" : "text-avante-dark hover:bg-avante-soft/80"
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
                const ActiveIcon = sections.find((s) => s.id === activeTab)?.icon || LayoutDashboard;
                return <ActiveIcon size={24} />;
              })()}
            </div>
            <div>
              <h2 className="text-2xl font-black text-avante-dark">{sections.find((s) => s.id === activeTab)?.title}</h2>
              <p className="text-sm font-medium text-avante-light">Período ativo: {formatMonthLabel(selectedPeriod)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[280px] text-xs font-bold uppercase tracking-wider text-avante-dark">
              Busca Global
              <div className="relative mt-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-avante-light" />
                <input
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Cliente, rota, vendedor ou ID do card"
                  className="w-full rounded-lg border-2 border-avante-light/40 bg-white pl-9 pr-3 py-2.5 text-sm font-semibold text-avante-dark outline-none ring-avante-primary/50 transition focus:border-avante-primary focus:ring-4"
                />
              </div>
            </label>
            <label className="min-w-[220px] text-xs font-bold uppercase tracking-wider text-avante-dark">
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
          </div>
        </header>

        <div className="mb-4 rounded-lg border border-avante-light/30 bg-white px-4 py-2 text-sm font-semibold text-avante-dark inline-flex items-center gap-2">
          <UserCircle2 size={16} className="text-avante-primary" /> Usuário ativo: {activeUser}
        </div>

        {uiLoading ? <SkeletonPane /> : views[activeTab]}
      </main>

      <div className="fixed bottom-4 right-4 z-[70] space-y-2">
        {toastQueue.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-lg px-4 py-2 text-sm font-semibold shadow-lg border ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : toast.type === "warning"
                ? "bg-amber-50 border-amber-300 text-amber-800"
                : "bg-white border-avante-light text-avante-dark"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
