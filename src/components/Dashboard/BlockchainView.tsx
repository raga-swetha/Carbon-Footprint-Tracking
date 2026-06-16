import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, CheckCircle, Clock, XCircle, Hash } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type BlockchainTx = Database['public']['Tables']['blockchain_transactions']['Row'] & {
  products?: { name: string; sku: string };
  organizations?: { name: string };
};

export function BlockchainView() {
  const [transactions, setTransactions] = useState<BlockchainTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all');

  useEffect(() => {
    loadTransactions();
  }, [filter]);

  async function loadTransactions() {
    try {
      let query = supabase
        .from('blockchain_transactions')
        .select(`
          *,
          products(name, sku),
          organizations(name)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  }

  const statusConfig = {
    verified: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
    rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Blockchain Records</h2>
          <p className="text-gray-600 mt-1">Immutable ledger of carbon footprint transactions</p>
        </div>

        <div className="flex space-x-2">
          {(['all', 'verified', 'pending', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                filter === status
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No blockchain transactions</h3>
          <p className="text-gray-600">Transactions will appear here as they are recorded</p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((tx) => {
            const StatusIcon = statusConfig[tx.status].icon;
            return (
              <div
                key={tx.id}
                className={`bg-white rounded-xl shadow-sm border ${statusConfig[tx.status].border} p-6 hover:shadow-md transition`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {tx.products?.name || 'Unknown Product'}
                      </h3>
                      <span className="text-sm text-gray-500">({tx.products?.sku})</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Organization: {tx.organizations?.name || 'Unknown'}
                    </p>
                  </div>

                  <div className={`flex items-center space-x-2 px-3 py-1.5 ${statusConfig[tx.status].bg} rounded-full`}>
                    <StatusIcon className={`w-4 h-4 ${statusConfig[tx.status].color}`} />
                    <span className={`text-xs font-medium ${statusConfig[tx.status].color} capitalize`}>
                      {tx.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500">Transaction Hash</p>
                        <p className="text-sm font-mono text-gray-900 break-all">{tx.transaction_hash}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500">Block Number</p>
                      <p className="text-sm font-semibold text-gray-900">{tx.block_number}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Carbon Amount</p>
                      <p className="text-sm font-semibold text-orange-600">
                        {Number(tx.carbon_amount).toFixed(2)} kg CO₂
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Transaction Type</p>
                    <p className="text-sm font-medium text-gray-900">{tx.transaction_type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Timestamp</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(tx.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {tx.previous_hash && (
                    <div>
                      <p className="text-xs text-gray-500">Previous Hash</p>
                      <p className="text-sm font-mono text-gray-900 truncate max-w-xs">
                        {tx.previous_hash}
                      </p>
                    </div>
                  )}
                </div>

                {tx.metadata && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">Metadata</p>
                    <pre className="text-xs bg-gray-50 p-3 rounded-lg overflow-x-auto">
                      {JSON.stringify(tx.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
