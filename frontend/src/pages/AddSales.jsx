import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calculator, Save } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const AddSales = () => {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const editEntry = location.state?.editEntry || null;
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    date: editEntry?.date || new Date().toISOString().split('T')[0],
    msSales: editEntry?.msSales || '',
    hsdSales: editEntry?.hsdSales || '',
    msCommissionRate: editEntry?.msCommissionRate || '3.51',
    hsdCommissionRate: editEntry?.hsdCommissionRate || '2.14',
    notes: editEntry?.notes || ''
  });

  // Calculations
  const msSalesVal = Number(formData.msSales) || 0;
  const hsdSalesVal = Number(formData.hsdSales) || 0;
  const msRateVal = Number(formData.msCommissionRate) || 0;
  const hsdRateVal = Number(formData.hsdCommissionRate) || 0;
  
  const dailyTotal = msSalesVal + hsdSalesVal;
  const msCommissionAmount = msSalesVal * msRateVal;
  const hsdCommissionAmount = hsdSalesVal * hsdRateVal;
  const totalCommission = msCommissionAmount + hsdCommissionAmount;
  const grandTotal = dailyTotal + totalCommission;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const payload = {
      date: formData.date,
      msSales: msSalesVal,
      hsdSales: hsdSalesVal,
      dailyTotal,
      msCommissionRate: msRateVal,
      hsdCommissionRate: hsdRateVal,
      msCommissionAmount,
      hsdCommissionAmount,
      totalCommission,
      grandTotal,
      notes: formData.notes
    };

    try {
      const res = await authFetch('/sales', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        toast.success(editEntry ? 'Sales entry updated successfully!' : 'Sales entry saved successfully!');
        navigate('/sales/history');
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || 'Failed to save entry');
      }
    } catch (err) {
      toast.error('Error saving entry');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{editEntry ? 'Edit Daily Sales' : 'Add Daily Sales'}</h1>
        <p className="text-muted-foreground">{editEntry ? `Editing sales data for ${formData.date}` : 'Enter sales data and adjust commission rates dynamically.'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Date</label>
              <input
                type="date"
                required
                disabled={!!editEntry}
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className={`w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 ${editEntry ? 'bg-muted cursor-not-allowed opacity-70' : 'bg-background'}`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">MS Sales (Litres/Value)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={formData.msSales}
                  onChange={(e) => setFormData({...formData, msSales: e.target.value})}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">MS Commission Rate</label>
                <input
                  type="number"
                  step="0.001"
                  required
                  placeholder="0.00"
                  value={formData.msCommissionRate}
                  onChange={(e) => setFormData({...formData, msCommissionRate: e.target.value})}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">HSD Sales (Litres/Value)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={formData.hsdSales}
                  onChange={(e) => setFormData({...formData, hsdSales: e.target.value})}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">HSD Commission Rate</label>
                <input
                  type="number"
                  step="0.001"
                  required
                  placeholder="0.00"
                  value={formData.hsdCommissionRate}
                  onChange={(e) => setFormData({...formData, hsdCommissionRate: e.target.value})}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Notes (Optional)</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="w-full px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="Add any remarks for this entry..."
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 w-full md:w-auto bg-primary text-primary-foreground px-6 py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-70"
            >
              <Save size={18} />
              {saving ? 'Saving...' : (editEntry ? 'Update Entry' : 'Save Entry')}
            </button>
          </form>
        </div>

        {/* Live Preview */}
        <div className="bg-muted/50 border border-border rounded-xl p-6 h-fit">
          <div className="flex items-center gap-2 mb-4 text-primary">
            <Calculator size={20} />
            <h3 className="font-semibold">Live Calculation</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Daily Total Sales</span>
              <span className="font-medium">₹ {dailyTotal.toFixed(2)}</span>
            </div>
            
            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">MS Commission (Rate: {msRateVal})</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">+ ₹ {msCommissionAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">HSD Commission (Rate: {hsdRateVal})</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">+ ₹ {hsdCommissionAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-medium">
                <span>Total Commission</span>
                <span className="text-emerald-600 dark:text-emerald-400">₹ {totalCommission.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Grand Total</span>
                <span className="font-bold text-xl text-primary">₹ {grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddSales;
