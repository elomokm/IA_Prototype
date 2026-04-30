import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm" style={{ color: entry.color }}>
          {entry.name === 'reel' ? 'Reel' : 'Budget'} : {entry.value.toLocaleString('fr-FR')} k
        </p>
      ))}
    </div>
  );
}

export default function RevenueChart({ revenus = [] }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-1">Revenus locatifs : Reel vs Budget</h3>
      <p className="text-xs text-slate-500 mb-4">En milliers d'euros — Exercice 2024</p>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={revenus} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorReel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorBudget" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="mois" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}
            formatter={(value) => (value === 'reel' ? 'Reel' : 'Budget')}
          />
          <Area type="monotone" dataKey="budget" stroke="#64748b" strokeDasharray="5 5" fill="url(#colorBudget)" strokeWidth={2} />
          <Area type="monotone" dataKey="reel" stroke="#6366f1" fill="url(#colorReel)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
