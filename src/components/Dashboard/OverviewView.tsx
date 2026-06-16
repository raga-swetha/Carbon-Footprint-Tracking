import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, TrendingDown, CheckCircle, Globe } from 'lucide-react';

interface Stats {
  totalProducts: number;
  totalEmissions: number;
  verifiedTransactions: number;
  activeOrganizations: number;
}

export function OverviewView() {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalEmissions: 0,
    verifiedTransactions: 0,
    activeOrganizations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const [productsRes, emissionsRes, transactionsRes, orgsRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('product_journey').select('carbon_emissions'),
        supabase.from('blockchain_transactions').select('id', { count: 'exact', head: true }).eq('status', 'verified'),
        supabase.from('organizations').select('id', { count: 'exact', head: true }),
      ]);

      const totalEmissions = emissionsRes.data?.reduce((sum, item) => sum + Number(item.carbon_emissions || 0), 0) || 0;

      setStats({
        totalProducts: productsRes.count || 0,
        totalEmissions: Math.round(totalEmissions),
        verifiedTransactions: transactionsRes.count || 0,
        activeOrganizations: orgsRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    {
      label: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Total Emissions (kg CO₂)',
      value: stats.totalEmissions.toLocaleString(),
      icon: TrendingDown,
      color: 'from-orange-500 to-red-600',
      bgColor: 'bg-orange-50',
    },
    {
      label: 'Verified Transactions',
      value: stats.verifiedTransactions,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Active Organizations',
      value: stats.activeOrganizations,
      icon: Globe,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">Real-time carbon footprint tracking across your supply chain</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <Icon className="w-6 h-6 text-gray-700" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">About Carbon Tracking</h3>
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>
            This system tracks carbon emissions throughout your supply chain using blockchain technology
            for transparency and immutability.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="border-l-4 border-green-500 pl-4">
              <h4 className="font-semibold text-gray-900">Transparent Tracking</h4>
              <p className="text-sm text-gray-600 mt-1">
                Every carbon emission entry is recorded on a blockchain ledger for complete transparency.
              </p>
            </div>
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-gray-900">Real-Time Data</h4>
              <p className="text-sm text-gray-600 mt-1">
                Monitor carbon footprints at each stage of your supply chain in real-time.
              </p>
            </div>
            <div className="border-l-4 border-orange-500 pl-4">
              <h4 className="font-semibold text-gray-900">Verified Records</h4>
              <p className="text-sm text-gray-600 mt-1">
                All transactions are verified by authorized auditors ensuring data accuracy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
