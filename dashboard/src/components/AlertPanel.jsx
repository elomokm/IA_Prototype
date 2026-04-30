import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

const iconMap = {
  critique: AlertTriangle,
  warning: AlertCircle,
  info: Info,
};

const styleMap = {
  critique: 'border-red-500/30 bg-red-500/5',
  warning: 'border-amber-500/30 bg-amber-500/5',
  info: 'border-blue-500/30 bg-blue-500/5',
};

const iconColorMap = {
  critique: 'text-red-400',
  warning: 'text-amber-400',
  info: 'text-blue-400',
};

export default function AlertPanel({ alertes = [] }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-1">Alertes actives</h3>
      <p className="text-xs text-slate-500 mb-4">{alertes.filter(a => a.type === 'critique').length} critiques, {alertes.filter(a => a.type === 'warning').length} avertissements</p>
      <div className="space-y-3">
        {alertes.map((alerte) => {
          const Icon = iconMap[alerte.type] || Info;
          return (
            <div key={alerte.id} className={`flex items-start gap-3 p-3 rounded-lg border ${styleMap[alerte.type] || styleMap.info}`}>
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColorMap[alerte.type] || iconColorMap.info}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-300">{alerte.message}</p>
                <p className="text-xs text-slate-500 mt-1">{alerte.date}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
