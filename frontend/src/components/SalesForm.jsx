import React, { useState, useEffect } from 'react';
import { ClipboardEdit, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SalesForm = ({ onSaveSuccess, history = [], editingEntry, onCancelEdit }) => {
  const { authFetch } = useAuth();
  
  // Local states
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [petrolLitres, setPetrolLitres] = useState('');
  const [petrolPrice, setPetrolPrice] = useState('');
  
  const [dieselLitres, setDieselLitres] = useState('');
  const [dieselPrice, setDieselPrice] = useState('');
  
  const [cashPayment, setCashPayment] = useState('');
  const [cardPayment, setCardPayment] = useState('');
  const [upiPayment, setUPIPayment] = useState('');
  
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);

  const isDuplicateDate = !editingEntry && history.some(entry => entry.date === date);

  // Helper to reset form back to default state
  const resetForm = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setPetrolLitres('');
    setDieselLitres('');
    setCashPayment('');
    setCardPayment('');
    setUPIPayment('');
    setNotes('');
    if (history.length > 0) {
      const latestPetrolPrice = history[0].petrol?.price;
      const latestDieselPrice = history[0].diesel?.price;
      if (latestPetrolPrice) setPetrolPrice(latestPetrolPrice);
      if (latestDieselPrice) setDieselPrice(latestDieselPrice);
    } else {
      setPetrolPrice('');
      setDieselPrice('');
    }
  };

  // Sync state with editingEntry to toggle Edit Mode
  useEffect(() => {
    if (editingEntry) {
      setDate(editingEntry.date);
      setPetrolLitres(editingEntry.petrol?.litres || '');
      setPetrolPrice(editingEntry.petrol?.price || '');
      setDieselLitres(editingEntry.diesel?.litres || '');
      setDieselPrice(editingEntry.diesel?.price || '');
      setCashPayment(editingEntry.payments?.cash || '');
      setCardPayment(editingEntry.payments?.card || '');
      setUPIPayment(editingEntry.payments?.upi || '');
      setNotes(editingEntry.notes || '');
      toast(`Editing entry for ${editingEntry.date}.`, { icon: '✏️' });
    } else {
      resetForm();
    }
  }, [editingEntry]);

  // Handle inheritance of pricing in Add Mode when date changes
  useEffect(() => {
    if (editingEntry) return;

    const existingEntry = history.find(entry => entry.date === date);
    if (!existingEntry) {
      setPetrolLitres('');
      setDieselLitres('');
      setCashPayment('');
      setCardPayment('');
      setUPIPayment('');
      setNotes('');

      if (history.length > 0) {
        const latestPetrolPrice = history[0].petrol?.price;
        const latestDieselPrice = history[0].diesel?.price;
        if (latestPetrolPrice) setPetrolPrice(latestPetrolPrice);
        if (latestDieselPrice) setDieselPrice(latestDieselPrice);
      } else {
        setPetrolPrice('');
        setDieselPrice('');
      }
    }
  }, [date, history, editingEntry]);

  // Compute values
  const petrolRevenue = Number((Number(petrolLitres || 0) * Number(petrolPrice || 0)).toFixed(2));
  const dieselRevenue = Number((Number(dieselLitres || 0) * Number(dieselPrice || 0)).toFixed(2));
  const totalRevenue = Number((petrolRevenue + dieselRevenue).toFixed(2));

  const totalPayments = Number(
    (Number(cashPayment || 0) + Number(cardPayment || 0) + Number(upiPayment || 0)).toFixed(2)
  );
  
  const paymentDiff = Number((totalRevenue - totalPayments).toFixed(2));

  // Quick auto-allocate remaining to cash
  const handleAutoFillCash = () => {
    const allocatedCash = Number((Number(cashPayment || 0) + paymentDiff).toFixed(2));
    setCashPayment(allocatedCash > 0 ? allocatedCash : 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isDuplicateDate) {
      toast.error('An entry already exists for this date. Please use the Edit button in the Sale History to modify it.', { duration: 4000 });
      return;
    }
    
    setLoading(true);

    const payload = {
      date,
      petrol: {
        litres: Number(petrolLitres || 0),
        price: Number(petrolPrice || 0)
      },
      diesel: {
        litres: Number(dieselLitres || 0),
        price: Number(dieselPrice || 0)
      },
      payments: {
        cash: Number(cashPayment || 0),
        card: Number(cardPayment || 0),
        upi: Number(upiPayment || 0)
      },
      notes
    };

    const loadingToast = toast.loading('Saving sales log...');
    try {
      const res = await authFetch('/sales', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        resetForm();
        toast.success('Daily sales log saved successfully!', { id: loadingToast });
        onSaveSuccess(date);
      } else {
        throw new Error(data.message || 'Error occurred while saving sales logs.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message, { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel form-card">
      <h3 className="form-title">
        <ClipboardEdit size={22} className={editingEntry ? '' : 'text-petrol'} style={editingEntry ? { color: 'var(--color-accent)' } : {}} />
        {editingEntry ? 'Edit Sales Log' : 'Log Daily Sales'}
        {editingEntry && (
          <span className="badge-payment badge-card" style={{ fontSize: '0.7rem', marginLeft: 'auto', background: 'var(--color-accent-glow)', color: 'var(--color-accent)' }}>
            Edit Mode
          </span>
        )}
      </h3>



      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: '1.75rem' }}>
          <label htmlFor="log-date" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span>Sales Date</span>
            {!editingEntry && (
              <div className="tab-navigation" style={{ padding: '2px', background: 'rgba(15, 23, 42, 0.6)' }}>
                <button
                  type="button"
                  className={`tab-btn ${date === new Date().toISOString().split('T')[0] ? 'active' : ''}`}
                  onClick={() => setDate(new Date().toISOString().split('T')[0])}
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`tab-btn ${date === new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0] ? 'active' : ''}`}
                  onClick={() => setDate(new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0])}
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                >
                  Yesterday
                </button>
              </div>
            )}
          </label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <div style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)', pointerEvents: 'none', display: 'flex' }}>
              <Calendar size={18} />
            </div>
            <input
              id="log-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={!!editingEntry}
              style={{ 
                paddingLeft: '40px',
                color: editingEntry ? 'var(--text-muted)' : 'var(--text-primary)',
                fontWeight: 600,
                letterSpacing: '1px',
                ...(editingEntry ? { cursor: 'not-allowed', opacity: 0.8, background: 'rgba(15, 23, 42, 0.4)', borderColor: 'rgba(255, 255, 255, 0.05)' } : { cursor: 'pointer' })
              }}
            />
          </div>
        </div>

        {/* Petrol Section */}
        <div style={{ marginBottom: '1.5rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label style={{ margin: 0, fontWeight: 700, color: 'var(--color-petrol)' }}>PETROL (MS)</label>
            {petrolRevenue > 0 && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Sales: <strong>₹{petrolRevenue.toLocaleString('en-IN')}</strong>
              </span>
            )}
          </div>
          <div className="form-row">
            <div className="form-group" style={{ margin: 0 }}>
              <div className="input-with-symbol">
                <input
                  type="number"
                  step="any"
                  placeholder="Litres sold"
                  required
                  value={petrolLitres}
                  onChange={(e) => setPetrolLitres(e.target.value)}
                />
                <span className="input-symbol">Ltrs</span>
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <div className="input-with-symbol">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price / Litre"
                  required
                  value={petrolPrice}
                  onChange={(e) => setPetrolPrice(e.target.value)}
                />
                <span className="input-symbol">₹/L</span>
              </div>
            </div>
          </div>
        </div>

        {/* Diesel Section */}
        <div style={{ marginBottom: '1.5rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label style={{ margin: 0, fontWeight: 700, color: 'var(--color-diesel)' }}>DIESEL (HSD)</label>
            {dieselRevenue > 0 && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Sales: <strong>₹{dieselRevenue.toLocaleString('en-IN')}</strong>
              </span>
            )}
          </div>
          <div className="form-row">
            <div className="form-group" style={{ margin: 0 }}>
              <div className="input-with-symbol">
                <input
                  type="number"
                  step="any"
                  placeholder="Litres sold"
                  required
                  value={dieselLitres}
                  onChange={(e) => setDieselLitres(e.target.value)}
                />
                <span className="input-symbol">Ltrs</span>
              </div>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <div className="input-with-symbol">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price / Litre"
                  required
                  value={dieselPrice}
                  onChange={(e) => setDieselPrice(e.target.value)}
                />
                <span className="input-symbol">₹/L</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Breakdown Section */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <label style={{ margin: 0, fontWeight: 700 }}>PAYMENT DETAILS</label>
            {totalRevenue > 0 && (
              <span style={{ fontSize: '0.8rem', color: paymentDiff === 0 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                Revenue: <strong>₹{totalRevenue.toLocaleString('en-IN')}</strong>
              </span>
            )}
          </div>
          <div className="payment-grid">
            <div className="payment-input-container">
              <input
                type="number"
                placeholder="Cash"
                value={cashPayment}
                onChange={(e) => setCashPayment(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '2px' }}>Cash</span>
            </div>
            <div className="payment-input-container">
              <input
                type="number"
                placeholder="Card"
                value={cardPayment}
                onChange={(e) => setCardPayment(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '2px' }}>Card</span>
            </div>
            <div className="payment-input-container">
              <input
                type="number"
                placeholder="UPI"
                value={upiPayment}
                onChange={(e) => setUPIPayment(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '2px' }}>UPI</span>
            </div>
          </div>

          {/* Validation Alert for payment differences */}
          {totalRevenue > 0 && paymentDiff !== 0 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.15)',
              padding: '6px 10px',
              borderRadius: '6px',
              marginTop: '10px',
              fontSize: '0.75rem',
              color: 'var(--color-warning)'
            }}>
              <span>
                Payment mismatch: <strong>{paymentDiff > 0 ? '₹' + paymentDiff + ' short' : '₹' + Math.abs(paymentDiff) + ' over'}</strong>
              </span>
              {paymentDiff > 0 && (
                <button 
                  type="button" 
                  onClick={handleAutoFillCash}
                  style={{
                    background: 'var(--color-warning)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '2px 6px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '0.7rem'
                  }}
                >
                  Allocate to Cash
                </button>
              )}
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="form-group">
          <label htmlFor="log-notes">Notes / Remarks</label>
          <textarea
            id="log-notes"
            rows="2"
            placeholder="Add remarks e.g., shift changes, short cash notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
          {editingEntry && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              style={{ flex: 1 }}
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ flex: editingEntry ? 2 : 1 }}
          >
            {loading ? 'Saving...' : editingEntry ? 'Update Sales Log' : 'Submit Sales Log'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SalesForm;
