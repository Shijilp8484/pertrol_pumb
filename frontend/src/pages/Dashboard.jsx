import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, TrendingUp, IndianRupee, PieChart as PieChartIcon, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted-foreground))'];

const Dashboard = () => {
  const { authFetch } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState(null);
  const [trendsData, setTrendsData] = useState(null);

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate]);

  const fetchDashboardData = async (dateParam) => {
    setLoading(true);
    try {
      const [summaryRes, trendsRes] = await Promise.all([
        authFetch(`/sales/summary?date=${dateParam}`),
        authFetch(`/sales/trends?date=${dateParam}`)
      ]);

      if (summaryRes.ok && trendsRes.ok) {
        setSummaryData(await summaryRes.json());
        setTrendsData(await trendsRes.json());
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !summaryData || !trendsData) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  const { today, monthly, yearly } = summaryData;

  const msHsdPieData = [
    { name: 'MS Sales', value: monthly.msSales },
    { name: 'HSD Sales', value: monthly.hsdSales },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-muted-foreground">Monitor your fuel sales, commissions, and revenue.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-card border border-border rounded-md px-3 py-1.5">
          <Calendar size={16} className="text-muted-foreground" />
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent border-none text-sm outline-none text-foreground cursor-pointer"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Today Total Sales" value={`₹ ${today.dailyTotal?.toFixed(2) || '0.00'}`} icon={TrendingUp} />
        <KPICard title="Today Commission" value={`₹ ${today.totalCommission?.toFixed(2) || '0.00'}`} icon={IndianRupee} variant="success" />
        <KPICard title="Monthly Grand Total" value={`₹ ${monthly.grandTotal?.toFixed(2) || '0.00'}`} icon={Activity} />
        <KPICard title="Monthly Commission" value={`₹ ${monthly.totalCommission?.toFixed(2) || '0.00'}`} icon={IndianRupee} variant="success" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <MiniKPI title="Today MS Sales" value={today.msSales} />
        <MiniKPI title="Today HSD Sales" value={today.hsdSales} />
        <MiniKPI title="Month MS Sales" value={monthly.msSales} />
        <MiniKPI title="Month HSD Sales" value={monthly.hsdSales} />
        <MiniKPI title="Year Sales" value={yearly.dailyTotal} />
        <MiniKPI title="Year Commission" value={yearly.totalCommission} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Daily Sales Trend */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-lg">Daily Sales Trend (This Month)</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendsData.dailyTrends}>
                <defs>
                  <linearGradient id="colorDailyTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="dailyTotal" name="Daily Total" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorDailyTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MS vs HSD Comparison */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-lg">MS vs HSD Comparison (Monthly)</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendsData.dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  cursor={{fill: 'hsl(var(--muted))'}}
                />
                <Legend />
                <Bar dataKey="msSales" name="MS Sales" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 4, 4]} />
                <Bar dataKey="hsdSales" name="HSD Sales" stackId="a" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Commission Trend */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="font-semibold text-lg">Monthly Commission Trend (This Year)</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendsData.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  cursor={{fill: 'hsl(var(--muted))'}}
                />
                <Bar dataKey="totalCommission" name="Total Commission" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MS vs HSD Pie */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="font-semibold text-lg">Sales Distribution (Month to Date)</h3>
          </div>
          <div className="h-[300px] w-full flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={msHsdPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {msHsdPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => `₹ ${Number(value).toFixed(2)}`}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

// Helper Components
const KPICard = ({ title, value, icon: Icon, variant = 'default' }) => {
  const isSuccess = variant === 'success';
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
        <h3 className={`text-2xl font-bold ${isSuccess ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
          {value}
        </h3>
      </div>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSuccess ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-primary/10 text-primary'}`}>
        <Icon size={24} />
      </div>
    </div>
  );
};

const MiniKPI = ({ title, value }) => {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm text-center">
      <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
      <p className="text-sm font-bold text-foreground">₹ {Number(value || 0).toFixed(2)}</p>
    </div>
  );
};

export default Dashboard;
