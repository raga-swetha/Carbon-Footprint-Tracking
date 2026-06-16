import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Building2, Award, TrendingDown } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Organization = Database['public']['Tables']['organizations']['Row'];

export function OrganizationsView() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrganizations();
  }, []);

  async function loadOrganizations() {
    try {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrganizations(data || []);
    } catch (error) {
      console.error('Error loading organizations:', error);
    } finally {
      setLoading(false);
    }
  }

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
        <h2 className="text-2xl font-bold text-gray-900">Organizations</h2>
        <p className="text-gray-600 mt-1">Supply chain partners and their sustainability metrics</p>
      </div>

      {organizations.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No organizations yet</h3>
          <p className="text-gray-600">Organizations will appear as they join the network</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organizations.map((org) => (
            <div
              key={org.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                {org.certification_level && (
                  <div className="flex items-center space-x-1 px-2 py-1 bg-green-50 rounded-full">
                    <Award className="w-3 h-3 text-green-600" />
                    <span className="text-xs font-medium text-green-700">{org.certification_level}</span>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-1">{org.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{org.type}</p>

              {org.address && (
                <p className="text-sm text-gray-700 mb-4">{org.address}</p>
              )}

              <div className="space-y-3 pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Sustainability Score</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                        style={{ width: `${Number(org.sustainability_score) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">
                      {(Number(org.sustainability_score) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Carbon Offset</span>
                  <div className="flex items-center space-x-1 text-green-600">
                    <TrendingDown className="w-4 h-4" />
                    <span className="text-sm font-semibold">
                      {Number(org.total_carbon_offset).toFixed(2)} kg
                    </span>
                  </div>
                </div>
              </div>

              {(org.contact_email || org.contact_phone) && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-1">
                  {org.contact_email && (
                    <p className="text-xs text-gray-600">
                      <span className="font-medium">Email:</span> {org.contact_email}
                    </p>
                  )}
                  {org.contact_phone && (
                    <p className="text-xs text-gray-600">
                      <span className="font-medium">Phone:</span> {org.contact_phone}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
