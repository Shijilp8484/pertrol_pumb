import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { BarChart3, LineChart, PieChart as PieIcon, HelpCircle } from 'lucide-react';

const SalesCharts = ({ trendsData }) => {
  const [activeTab, setActiveTab] = useState('revenue');
  const [timeframe, setTimeframe] = useState('daily'); // 'daily' (this month) or 'monthly' (this year)

  if (!trendsData) {
    return (
      <div className="glass-panel chart-panel-card" style={{ justifyContent: 'center', alignItems: 'center', height: '350px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>No trends data available</p>
      </div>
    );
  }

  const { dailyTrends = [], monthlyTrends = [], paymentDistribution = { cash: 0, card: 0, upi: 0 } } = trendsData;

  const formatCurrencyValue = (val) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${val}`;
  };

  const formatLitreValue = (val) => {
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k L`;
    return `${val} L`;
  };

  // 1. Payment Pie Chart Data formatting
  const pieData = [
    { name: 'Cash', value: paymentDistribution.cash || 0, color: '#f59e0b' },
    { name: 'Card', value: paymentDistribution.card || 0, color: '#3b82f6' },
    { name: 'UPI', value: paymentDistribution.upi || 0, color: '#10b981' }
  ].filter(item => item.value > 0);

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label, unit }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-title">{timeframe === 'daily' ? `Day ${label}` : label}</p>
          {payload.map((item, index) => (
            <div key={index} className="tooltip-item" style={{ color: item.color }}>
              <span>{item.name}:</span>
              <strong>
                {unit === 'L' 
                  ? `${Number(item.value).toLocaleString('en-IN')} L`
                  : `₹${Number(item.value).toLocaleString('en-IN')}`
                }
              </strong>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = pieData.reduce((sum, item) => sum + item.value, 0);
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="custom-tooltip">
          <p className="tooltip-title" style={{ color: data.color }}>{data.name}</p>
          <div className="tooltip-item">
            <span>Amount:</span>
            <strong>₹{data.value.toLocaleString('en-IN')}</strong>
          </div>
          <div className="tooltip-item" style={{ color: 'var(--text-muted)' }}>
            <span>Share:</span>
            <strong>{percentage}%</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel chart-panel-card">
      <div className="chart-header">
        <h3 className="chart-title">
          {activeTab === 'revenue' && <LineChart size={22} className="text-petrol" />}
          {activeTab === 'volume' && <BarChart3 size={22} className="text-diesel" />}
          {activeTab === 'payments' && <PieIcon size={22} className="text-accent" />}
          Sales Analytics
        </h3>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* Revenue Toggle timeframe (Daily vs Monthly) */}
          {activeTab !== 'payments' && (
            <div className="tab-navigation" style={{ background: 'rgba(15, 23, 42, 0.3)' }}>
              <button 
                className={`tab-btn ${timeframe === 'daily' ? 'active' : ''}`}
                onClick={() => setTimeframe('daily')}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
              >
                Month (Daily)
              </button>
              <button 
                className={`tab-btn ${timeframe === 'monthly' ? 'active' : ''}`}
                onClick={() => setTimeframe('monthly')}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
              >
                Year (Monthly)
              </button>
            </div>
          )}

          <div className="tab-navigation">
            <button 
              className={`tab-btn ${activeTab === 'revenue' ? 'active' : ''}`}
              onClick={() => setActiveTab('revenue')}
            >
              Revenue
            </button>
            <button 
              className={`tab-btn ${activeTab === 'volume' ? 'active' : ''}`}
              onClick={() => setActiveTab('volume')}
            >
              Litres
            </button>
            <button 
              className={`tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => setActiveTab('payments')}
            >
              Payments
            </button>
          </div>
        </div>
      </div>

      <div className="chart-container-wrapper">
        {/* Tab 1: Revenue Trends */}
        {activeTab === 'revenue' && (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart 
              data={timeframe === 'daily' ? dailyTrends : monthlyTrends}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorPetrolRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDieselRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey={timeframe === 'daily' ? 'date' : 'month'} 
                stroke="var(--text-muted)" 
                fontSize={11}
              />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={11}
                tickFormatter={formatCurrencyValue}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.8rem' }} />
              <Area 
                type="monotone" 
                name="Petrol Revenue" 
                dataKey="petrolRevenue" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorPetrolRev)" 
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                name="Diesel Revenue" 
                dataKey="dieselRevenue" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorDieselRev)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {/* Tab 2: Fuel Volume comparison */}
        {activeTab === 'volume' && (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={timeframe === 'daily' ? dailyTrends : monthlyTrends}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey={timeframe === 'daily' ? 'date' : 'month'} 
                stroke="var(--text-muted)" 
                fontSize={11}
              />
              <YAxis 
                stroke="var(--text-muted)" 
                fontSize={11}
                tickFormatter={formatLitreValue}
              />
              <Tooltip content={<CustomTooltip unit="L" />} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.8rem' }} />
              <Bar name="Petrol (Litres)" dataKey="petrolLitres" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar name="Diesel (Litres)" dataKey="dieselLitres" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {/* Tab 3: Payment Distribution Pie */}
        {activeTab === 'payments' && (
          pieData.length === 0 ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-secondary)' }}>
              No payments logged for the current period.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', height: '100%', alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Custom Pie Legend */}
              <div style={{ paddingLeft: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Payment Mode Split</h4>
                {pieData.map((item, idx) => {
                  const total = pieData.reduce((s, d) => s + d.value, 0);
                  const pct = ((item.value / total) * 100).toFixed(1);
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: item.color }} />
                      <div style={{ flexGrow: 1 }}>
                        <span style={{ fontWeight: 600 }}>{item.name}</span>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          ₹{item.value.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default SalesCharts;
