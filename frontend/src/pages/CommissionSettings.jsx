import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';

const CommissionSettings = () => {
  const { authFetch } = useAuth();
  const [rates, setRates] = useState({ msCommissionRate: '', hsdCommissionRate: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    try {
      const res = await authFetch('/settings/commission');
      if (res.ok) {
        const data = await res.json();
        setRates({
          msCommissionRate: data.msCommissionRate || 0,
          hsdCommissionRate: data.hsdCommissionRate || 0
        });
      }
    } catch (err) {
      toast.error('Failed to load commission rates');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/settings/commission', {
        method: 'POST',
        body: JSON.stringify(rates)
      });
      if (res.ok) {
        toast.success('Commission rates updated successfully');
      } else {
        toast.error('Failed to update rates');
      }
    } catch (err) {
      toast.error('Error saving rates');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Commission Settings</h1>
        <p className="text-muted-foreground">Manage the default commission rates for MS and HSD sales.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">MS Commission Rate</label>
            <input
              type="number"
              step="0.01"
              required
              value={rates.msCommissionRate}
              onChange={(e) => setRates({...rates, msCommissionRate: e.target.value})}
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">HSD Commission Rate</label>
            <input
              type="number"
              step="0.01"
              required
              value={rates.hsdCommissionRate}
              onChange={(e) => setRates({...rates, hsdCommissionRate: e.target.value})}
              className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-70"
          >
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CommissionSettings;
