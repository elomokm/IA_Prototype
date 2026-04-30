const statutStyles = {
  performant: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  stable: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'sous-performance': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  critique: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function AssetsTable({ actifs = [] }) {
  return (
    <div className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-xl overflow-hidden">
      <div className="p-5 border-b border-slate-700/50">
        <h3 className="text-white font-semibold">Actifs du portefeuille</h3>
        <p className="text-xs text-slate-500 mt-1">{actifs.length} centres commerciaux</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50">
              <th className="text-left p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Actif</th>
              <th className="text-right p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Surface</th>
              <th className="text-right p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Occupation</th>
              <th className="text-right p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Loyer annuel</th>
              <th className="text-right p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Ecart budget</th>
              <th className="text-right p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Rendement</th>
              <th className="text-center p-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Statut</th>
            </tr>
          </thead>
          <tbody>
            {actifs.map((actif) => {
              const ecart = ((actif.loyerAnnuel - actif.budget) / actif.budget * 100).toFixed(1);
              return (
                <tr key={actif.id} className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                  <td className="p-3">
                    <div className="text-white font-medium">{actif.nom.split(' — ')[0]}</div>
                    <div className="text-slate-500 text-xs">{actif.ville}</div>
                  </td>
                  <td className="p-3 text-right text-slate-300">{actif.surface.toLocaleString('fr-FR')} m2</td>
                  <td className="p-3 text-right">
                    <span className={actif.tauxOccupation < 85 ? 'text-red-400 font-medium' : 'text-slate-300'}>
                      {actif.tauxOccupation}%
                    </span>
                  </td>
                  <td className="p-3 text-right text-slate-300">{(actif.loyerAnnuel / 1_000_000).toFixed(1)}M</td>
                  <td className="p-3 text-right">
                    <span className={`font-medium ${ecart >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {ecart >= 0 ? '+' : ''}{ecart}%
                    </span>
                  </td>
                  <td className="p-3 text-right text-slate-300">{actif.rendement}%</td>
                  <td className="p-3 text-center">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs border ${statutStyles[actif.statut] || ''}`}>
                      {actif.statut}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
