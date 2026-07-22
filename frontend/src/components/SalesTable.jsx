import React from 'react';
import { Trash2, AlertCircle, Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SalesTable = ({ history, onDeleteSuccess, onEdit }) => {
  const { authFetch } = useAuth();

  const handleDelete = async (date) => {
    if (!window.confirm(`Are you sure you want to delete the daily sales log for ${date}?`)) {
      return;
    }

    try {
      const res = await authFetch(`/sales/${date}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || 'Log deleted successfully.');
        onDeleteSuccess(date);
      } else {
        throw new Error(data.message || 'Failed to delete record.');
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const formatLitres = (val) => {
    return (val || 0).toLocaleString('en-IN') + ' L';
  };

  if (!history || history.length === 0) {
    return (
      <div className="glass-panel table-panel-card" style={{ textAlign: 'center', padding: '3rem' }}>
        <AlertCircle size={36} className="text-muted" style={{ margin: '0 auto 1rem' }} />
        <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No Records Logged Yet</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Use the logging form above to enter daily sales details.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel table-panel-card">
      <div className="table-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          Sales Log History
        </h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Showing {history.length} logged entries
        </span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Petrol (Ltr | Rate)</th>
              <th>Diesel (Ltr | Rate)</th>
              <th>Total Revenue</th>
              <th>Payments Split</th>
              <th>Notes / Remarks</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry) => {
              const petrolLtrs = entry.petrol?.litres || 0;
              const petrolRate = entry.petrol?.price || 0;
              const dieselLtrs = entry.diesel?.litres || 0;
              const dieselRate = entry.diesel?.price || 0;

              return (
                <tr key={entry.date}>
                  <td className="text-bold" style={{ whiteSpace: 'nowrap' }}>{entry.date}</td>
                  <td>
                    <span className="text-petrol">{formatLitres(petrolLtrs)}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: '0.5rem' }}>
                      @ ₹{petrolRate}
                    </span>
                  </td>
                  <td>
                    <span className="text-diesel">{formatLitres(dieselLtrs)}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: '0.5rem' }}>
                      @ ₹{dieselRate}
                    </span>
                  </td>
                  <td className="text-bold">{formatCurrency(entry.totalRevenue)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {entry.payments?.cash > 0 && (
                        <span className="badge-payment badge-cash">
                          C: {entry.payments.cash.toLocaleString('en-IN')}
                        </span>
                      )}
                      {entry.payments?.card > 0 && (
                        <span className="badge-payment badge-card">
                          D: {entry.payments.card.toLocaleString('en-IN')}
                        </span>
                      )}
                      {entry.payments?.upi > 0 && (
                        <span className="badge-payment badge-upi">
                          U: {entry.payments.upi.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={entry.notes}>
                    {entry.notes || '-'}
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => onEdit && onEdit(entry)}
                      style={{ padding: '0.4rem 0.6rem', borderRadius: '6px', marginRight: '0.5rem' }}
                      title="Edit log"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(entry.date)}
                      style={{ padding: '0.4rem 0.6rem', borderRadius: '6px' }}
                      title="Delete log"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesTable;
