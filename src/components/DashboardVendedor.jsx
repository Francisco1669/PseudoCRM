import { Card, CardContent } from "./ui/Card";
import { formatCurrency } from "../utils/formatters";

export default function DashboardVendedor({ sellerMonth, periodLabel }) {
  const { metaMensal, faturamentoMes, cargasFechadasMes, metaCargas, bonusUnlocked } = sellerMonth;
  const percentual = Math.min(100, Math.round((faturamentoMes / metaMensal) * 100));
  const cargasRestantes = Math.max(metaCargas - cargasFechadasMes, 0);

  let alerta = "Falta muito para bater a meta. Priorize novas prospecções.";
  let alertaClass = "border-amber-300 bg-amber-50 text-amber-900";

  if (percentual >= 50 && percentual < 90) {
    alerta = "Falta pouco. Você está na zona de aceleração do mês.";
    alertaClass = "border-blue-300 bg-blue-50 text-blue-900";
  }

  if (percentual >= 90 && percentual < 100) {
    alerta = `Faltam ${cargasRestantes} cargas para bater a meta, acelere.`;
    alertaClass = "border-emerald-300 bg-emerald-50 text-emerald-900";
  }

  if (percentual >= 100) {
    alerta = "Meta batida. Mantenha o ritmo para ampliar o bônus.";
    alertaClass = "border-emerald-300 bg-emerald-50 text-emerald-900";
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Termômetro de Meta Individual</p>
            <p className="mt-1 text-xs text-slate-500">Período: {periodLabel}</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
              <h3 className="text-3xl font-bold text-slate-900">{percentual}%</h3>
              <p className="text-sm font-medium text-slate-500">
                {formatCurrency(faturamentoMes)} de {formatCurrency(metaMensal)}
              </p>
            </div>
            <div className="mt-4 h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-emerald-600 transition-all"
                style={{ width: `${percentual}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Cargas fechadas: {cargasFechadasMes}</span>
              <span>Meta de cargas: {metaCargas}</span>
            </div>
          </CardContent>
        </Card>

        <Card className={`border ${alertaClass}`}>
          <CardContent>
            <p className="text-xs font-semibold uppercase tracking-wider">Alerta Dinâmico de Desempenho</p>
            <p className="mt-3 text-lg font-medium leading-relaxed">{alerta}</p>
          </CardContent>
        </Card>
      </div>

      <Card className={bonusUnlocked ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Indicador de Bônus</p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {bonusUnlocked ? "Bônus desbloqueado para o mês." : "Bônus ainda não desbloqueado."}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              bonusUnlocked ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
            }`}
          >
            {bonusUnlocked ? "Ativo" : "Pendente"}
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
