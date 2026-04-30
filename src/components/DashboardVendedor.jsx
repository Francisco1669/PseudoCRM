import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../utils/formatters";
import { Unlock, Lock, Target, AlertCircle, Award, TrendingUp, CalendarDays } from "lucide-react";

export default function DashboardVendedor({ sellerMonth, periodLabel, dashboardData }) {
  const { metaMensal, faturamentoMes, cargasFechadasMes, metaCargas, bonusUnlocked } = sellerMonth;
  const percentual = Math.min(100, Math.round((faturamentoMes / metaMensal) * 100));
  const cargasRestantes = Math.max(metaCargas - cargasFechadasMes, 0);

  let alerta = "Falta muito para bater a meta. Priorize novas prospecções.";
  let alertaClass = "border-avante-light/70 bg-avante-soft/70 text-avante-dark";

  if (percentual >= 50 && percentual < 90) {
    alerta = "Falta pouco. Você está na zona de aceleração do mês.";
    alertaClass = "border-avante-primary/40 bg-avante-soft/80 text-avante-dark";
  }

  if (percentual >= 90 && percentual < 100) {
    alerta = `Faltam ${cargasRestantes} cargas para bater a meta, acelere.`;
    alertaClass = "border-avante-primary bg-avante-soft text-avante-dark";
  }

  if (percentual >= 100) {
    alerta = "Meta batida. Mantenha o ritmo para ampliar o bônus.";
    alertaClass = "border-avante-primary bg-avante-soft text-avante-dark";
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="border-avante-light/40 bg-white">
          <CardContent>
            <div className="flex items-center gap-2 text-avante-dark">
              <Target size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Termômetro de Meta Individual</p>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">Período: {periodLabel}</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-3xl font-black text-avante-dark">{percentual}%</h3>
              <p className="text-sm font-bold text-slate-600">
                {formatCurrency(faturamentoMes)} <span className="font-medium">de</span> {formatCurrency(metaMensal)}
              </p>
            </div>
            <div className="mt-4 h-4 w-full overflow-hidden rounded-full bg-avante-soft">
              <div className="h-full rounded-full bg-gradient-to-r from-avante-light to-avante-primary transition-all" style={{ width: `${percentual}%` }} />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Cargas fechadas: <span className="text-avante-primary">{cargasFechadasMes}</span></span>
              <span>Meta de cargas: {metaCargas}</span>
            </div>
          </CardContent>
        </Card>

        <Card className={`border ${alertaClass}`}>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Alerta Dinâmico de Desempenho</p>
            </div>
            <p className="mt-3 text-lg font-bold leading-relaxed">{alerta}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card style={bonusUnlocked ? { backgroundColor: '#C0239A', borderColor: '#C0239A', color: 'white' } : {}} className={bonusUnlocked ? "text-white" : "border-avante-light/40 bg-white"}>
          <CardContent>
            <div className={`flex items-center gap-2 ${bonusUnlocked ? "text-white" : "text-avante-dark"}`}>
              <Award size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Indicador de Bônus</p>
            </div>
            <p className={`mt-1 text-base font-black ${bonusUnlocked ? "text-white" : "text-avante-dark"}`}>{bonusUnlocked ? "Bônus Atingido!" : "Bônus Pendente"}</p>
            <div style={bonusUnlocked ? { backgroundColor: 'white', color: '#C0239A' } : {}} className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide shadow-sm ${bonusUnlocked ? "" : "bg-avante-soft text-avante-dark"}`}>
              {bonusUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
              <span>{bonusUnlocked ? "Desbloqueado" : "Bloqueado"}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-avante-light/40 bg-white">
          <CardContent>
            <div className="flex items-center gap-2 text-avante-dark">
              <TrendingUp size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Pipeline do Vendedor</p>
            </div>
            <div className="mt-3 space-y-2">
              {dashboardData.funilResumo.map((item) => (
                <div key={item.etapa} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">{item.etapa}</span>
                  <span className="rounded-md bg-avante-soft px-2 py-0.5 font-bold text-avante-primary">{item.total}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-avante-light/40 bg-white">
          <CardContent>
            <div className="flex items-center gap-2 text-avante-dark">
              <Award size={16} />
              <p className="text-xs font-bold uppercase tracking-wider">Radar de Performance</p>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <p className="font-medium text-slate-600">Posição no ranking do mês</p>
              <p className="text-3xl font-black text-avante-primary">#{dashboardData.rankPosicao}</p>
              <p className="text-xs font-medium text-slate-500">Maior receita atual: <span className="font-bold text-avante-dark">{formatCurrency(dashboardData.topReceita)}</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-avante-light/40 bg-white">
        <CardContent>
          <div className="flex items-center gap-2 text-avante-dark">
            <CalendarDays size={16} />
            <p className="text-xs font-bold uppercase tracking-wider">Próximos Follow-ups</p>
          </div>
          <ul className="mt-3 grid gap-2 text-sm text-slate-700 md:grid-cols-2">
            {dashboardData.proximos.map((item) => (
              <li key={item} className="rounded border border-avante-light/40 bg-avante-soft/50 px-3 py-2">{item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
