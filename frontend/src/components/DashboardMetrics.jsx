import React from 'react';
import { Fuel, TrendingUp, Calendar, Landmark, Coins, CreditCard } from 'lucide-react';

const DashboardMetrics = ({ summaryData }) => {
  if (!summaryData) return null;

  const { today, monthly, yearly } = summaryData;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value || 0);
  };

  const formatLitres = (value) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 1
    }).format(value || 0) + ' L';
  };

  return (
    <div className="metrics-grid">
      {/* Today's Sales Card */}
      <div className="glass-panel metric-card petrol">
        <div className="metric-header">
          <span>TODAY'S SALES ({today.date})</span>
          <div className="metric-icon-wrapper">
            <Fuel size={20} />
          </div>
        </div>
        <div className="metric-value">
          {formatCurrency(today.totalRevenue)}
        </div>
        <div className="metric-subvalue">
          <div>
            Petrol: <span className="text-petrol">{formatLitres(today.petrol?.litres)}</span> @ ₹{today.petrol?.price}
          </div>
          <div>
            Diesel: <span className="text-diesel">{formatLitres(today.diesel?.litres)}</span> @ ₹{today.diesel?.price}
          </div>
        </div>
      </div>

      {/* Monthly Summary Card */}
      <div className="glass-panel metric-card diesel">
        <div className="metric-header">
          <span>MONTHLY SALES (MTD)</span>
          <div className="metric-icon-wrapper">
            <Calendar size={20} />
          </div>
        </div>
        <div className="metric-value">
          {formatCurrency(monthly.totalRevenue)}
        </div>
        <div className="metric-subvalue">
          <div>
            Petrol: <span className="text-petrol">{formatLitres(monthly.petrolLitres)}</span>
          </div>
          <div>
            Diesel: <span className="text-diesel">{formatLitres(monthly.dieselLitres)}</span>
          </div>
          <div>
            Logs: <span className="text-bold">{monthly.count} days</span>
          </div>
        </div>
      </div>

      {/* Yearly Summary Card */}
      <div className="glass-panel metric-card total">
        <div className="metric-header">
          <span>YEARLY SALES (YTD)</span>
          <div className="metric-icon-wrapper">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="metric-value">
          {formatCurrency(yearly.totalRevenue)}
        </div>
        <div className="metric-subvalue">
          <div>
            Petrol: <span className="text-petrol">{formatLitres(yearly.petrolLitres)}</span>
          </div>
          <div>
            Diesel: <span className="text-diesel">{formatLitres(yearly.dieselLitres)}</span>
          </div>
          <div>
            Logs: <span className="text-bold">{yearly.count} days</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardMetrics;
