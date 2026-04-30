import { Building2, TrendingUp, DollarSign, Users } from 'lucide-react';
import KPICard from './components/KPICard';
import RevenueChart from './components/RevenueChart';
import OccupancyChart from './components/OccupancyChart';
import AssetsTable from './components/AssetsTable';
import AlertPanel from './components/AlertPanel';
import AIAssistant from './components/AIAssistant';
import usePortfolio from './hooks/usePortfolio';
import useAlerts from './hooks/useAlerts';
import useRevenus from './hooks/useRevenus';

function App() {
  const { portfolio, actifs, error: portfolioError } = usePortfolio();
  const { alertes } = useAlerts();
  const { revenus } = useRevenus();

  if (!portfolio) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-sm">
            {portfolioError ? `Erreur : ${portfolioError} — Verifiez que le backend tourne sur localhost:3001` : 'Chargement du portefeuille...'}
          </p>
        </div>
      </div>
    );
  }

  const ecartBudget = ((portfolio.loyersEncaisses2024 - portfolio.loyersBudget2024) / portfolio.loyersBudget2024 * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">TAKER Intelligence</h1>
              <p className="text-xs text-slate-500">Portefeuille Retail — Tableau de bord</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Live — API connectee</span>
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="AUM Total"
            value={`${(portfolio.aum / 1_000_000_000).toFixed(2)} Md`}
            subtitle={`${portfolio.nbActifs} actifs`}
            icon={Building2}
            trend={3.2}
          />
          <KPICard
            title="Taux d'occupation"
            value={`${portfolio.tauxOccupationMoyen}%`}
            subtitle="Moy. portefeuille"
            icon={Users}
            trend={-1.2}
            alert={portfolio.tauxOccupationMoyen < 90}
          />
          <KPICard
            title="Loyers encaisses"
            value={`${(portfolio.loyersEncaisses2024 / 1_000_000).toFixed(1)}M`}
            subtitle={`Budget: ${(portfolio.loyersBudget2024 / 1_000_000).toFixed(1)}M`}
            icon={DollarSign}
            trend={parseFloat(ecartBudget)}
          />
          <KPICard
            title="Surface totale"
            value={`${(portfolio.totalSurface / 1_000).toFixed(0)}k m2`}
            subtitle="Portefeuille national"
            icon={TrendingUp}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RevenueChart revenus={revenus} />
          <OccupancyChart actifs={actifs} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <AlertPanel alertes={alertes} />
          </div>
          <div className="lg:col-span-2">
            <AssetsTable actifs={actifs} />
          </div>
        </div>
      </main>

      <AIAssistant />

      <footer className="border-t border-slate-700/50 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xs text-slate-600">TAKER Intelligence — Prototype Demo</span>
          <span className="text-xs text-slate-600">Powered by Claude AI + n8n</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
