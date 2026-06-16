import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, MapPin, Calendar, TrendingDown, CheckCircle, Clock } from 'lucide-react';
import type { Database } from '../../lib/database.types';
import { useAuth } from '../../contexts/AuthContext';

type Journey = Database['public']['Tables']['product_journey']['Row'] & {
  products?: { name: string; sku: string };
  organizations?: { name: string };
};

export function JourneyView() {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadJourneys();
  }, []);

  async function loadJourneys() {
    try {
      const { data, error } = await supabase
        .from('product_journey')
        .select(`
          *,
          products(name, sku),
          organizations(name)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setJourneys(data || []);
    } catch (error) {
      console.error('Error loading journeys:', error);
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Journey Tracking</h2>
          <p className="text-gray-600 mt-1">Track products through supply chain stages</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 transition shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          <span>Add Journey Entry</span>
        </button>
      </div>

      {showAddForm && (
        <AddJourneyForm
          onClose={() => setShowAddForm(false)}
          onSuccess={() => {
            setShowAddForm(false);
            loadJourneys();
          }}
        />
      )}

      {journeys.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No journey entries yet</h3>
          <p className="text-gray-600">Start tracking product movement through the supply chain</p>
        </div>
      ) : (
        <div className="space-y-4">
          {journeys.map((journey) => (
            <div
              key={journey.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      {journey.products?.name || 'Unknown Product'}
                    </h3>
                    <span className="text-sm text-gray-500">({journey.products?.sku})</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Organization: {journey.organizations?.name || 'Unknown'}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    journey.completed_at
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {journey.completed_at ? 'Completed' : 'In Progress'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Stage</p>
                    <p className="text-sm font-medium text-gray-900 capitalize">
                      {journey.stage_type.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <TrendingDown className="w-4 h-4 text-orange-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Carbon Emissions</p>
                    <p className="text-sm font-medium text-gray-900">
                      {Number(journey.carbon_emissions).toFixed(2)} kg CO₂
                    </p>
                  </div>
                </div>

                {journey.location && (
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-blue-500 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="text-sm font-medium text-gray-900">{journey.location}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start space-x-2">
                  <Calendar className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Started</p>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(journey.started_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {journey.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-700">{journey.notes}</p>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                {journey.transport_mode && (
                  <span className="text-xs text-gray-600">
                    Transport: {journey.transport_mode}
                  </span>
                )}
                {journey.verified_by ? (
                  <div className="flex items-center space-x-1 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-xs font-medium">Verified</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-yellow-600">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-medium">Pending Verification</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddJourneyForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { profile } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [stages, setStages] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);

  const [productId, setProductId] = useState('');
  const [stageId, setStageId] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [carbonEmissions, setCarbonEmissions] = useState('');
  const [location, setLocation] = useState('');
  const [transportMode, setTransportMode] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFormData();
  }, []);

  async function loadFormData() {
    try {
      const [productsRes, stagesRes, orgsRes] = await Promise.all([
        supabase.from('products').select('id, name, sku').eq('is_active', true),
        supabase.from('supply_chain_stages').select('*').order('order_sequence'),
        supabase.from('organizations').select('id, name'),
      ]);

      setProducts(productsRes.data || []);
      setStages(stagesRes.data || []);
      setOrganizations(orgsRes.data || []);

      if (profile?.organization_id) {
        setOrganizationId(profile.organization_id);
      }
    } catch (error) {
      console.error('Error loading form data:', error);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const selectedStage = stages.find((s) => s.id === stageId);
      if (!selectedStage) throw new Error('Stage not found');

      const { error: insertError } = await supabase.from('product_journey').insert({
        product_id: productId,
        stage_id: stageId,
        organization_id: organizationId,
        stage_type: selectedStage.stage_type,
        carbon_emissions: parseFloat(carbonEmissions),
        location: location || null,
        transport_mode: transportMode || null,
        notes: notes || null,
      });

      if (insertError) throw insertError;
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to add journey entry');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Add Journey Entry</h3>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
            >
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
            >
              <option value="">Select a stage</option>
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Organization</label>
            <select
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
            >
              <option value="">Select an organization</option>
              {organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Carbon Emissions (kg CO₂)
            </label>
            <input
              type="number"
              step="0.01"
              value={carbonEmissions}
              onChange={(e) => setCarbonEmissions(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location (Optional)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="City, Country"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Transport Mode (Optional)
            </label>
            <input
              type="text"
              value={transportMode}
              onChange={(e) => setTransportMode(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Truck, Ship, Air"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            placeholder="Additional information"
          />
        </div>

        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 px-4 rounded-lg font-medium hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Adding...' : 'Add Journey Entry'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
