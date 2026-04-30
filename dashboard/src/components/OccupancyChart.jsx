import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
      <p className="text-white text-sm font-medium">{payload[0].payload.nom}</p>
      <p className="text-slate-400 text-xs mt-1">Occupation : {payload[0].value}%</p>
    </div>
  );
}

export default function OccupancyChart({ actifs = [] }) {
  const data = actifs
    .map(a => ({ nom: a.nom.split(' — ')[0].replace('Centre ', '').replace('Galerie ', '').replace('Retail Park ', ''), taux: a.tauxOccupation }))
    .sort((a, b) => b.taux - a.taux);

  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-1">Taux d'occupation par actif</h3>
      <p className="text-xs text-slate-500 mb-4">Seuil critique : 85% — Ligne rouge</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="nom" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" height={60} />
          <YAxis domain={[70, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={85} stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1.5} />
          <Bar dataKey="taux" radius={[4, 4, 0, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.taux < 85 ? '#ef4444' : entry.taux < 90 ? '#f59e0b' : '#6366f1'} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
