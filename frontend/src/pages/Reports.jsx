import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, Download, Filter } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, isWithinInterval, parseISO } from 'date-fns';

const Reports = () => {
  const { authFetch } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await authFetch('/sales/history');
      if (res.ok) {
        setHistory(await res.json());
      }
    } catch (err) {
      toast.error('Failed to load sales data');
    } finally {
      setLoading(false);
    }
  };

  const filteredData = history.filter(item => {
    try {
      const itemDate = parseISO(item.date);
      const start = parseISO(dateRange.startDate);
      const end = parseISO(dateRange.endDate);
      return isWithinInterval(itemDate, { start, end });
    } catch {
      return false;
    }
  });

  const summary = filteredData.reduce((acc, curr) => {
    acc.msSales += curr.msSales || 0;
    acc.hsdSales += curr.hsdSales || 0;
    acc.dailyTotal += curr.dailyTotal || 0;
    acc.msCommissionAmount += curr.msCommissionAmount || 0;
    acc.hsdCommissionAmount += curr.hsdCommissionAmount || 0;
    acc.totalCommission += curr.totalCommission || 0;
    acc.grandTotal += curr.grandTotal || 0;
    return acc;
  }, { 
    msSales: 0, hsdSales: 0, dailyTotal: 0, 
    msCommissionAmount: 0, hsdCommissionAmount: 0, 
    totalCommission: 0, grandTotal: 0 
  });

  const exportToPDF = () => {
    if (filteredData.length === 0) {
      toast.error('No data to export for selected range');
      return;
    }

    const doc = new jsPDF();
    
    doc.setFontSize(16);
    doc.text(`Fuel Report (${dateRange.startDate} to ${dateRange.endDate})`, 14, 22);
    
    const tableColumn = ["Date", "MS Sales", "HSD Sales", "Daily Total", "MS Comm", "HSD Comm", "Total Comm", "Grand Total"];
    const tableRows = [];

    filteredData.forEach(item => {
      const itemData = [
        item.date,
        item.msSales?.toFixed(2) || '0.00',
        item.hsdSales?.toFixed(2) || '0.00',
        item.dailyTotal?.toFixed(2) || '0.00',
        item.msCommissionAmount?.toFixed(2) || '0.00',
        item.hsdCommissionAmount?.toFixed(2) || '0.00',
        item.totalCommission?.toFixed(2) || '0.00',
        item.grandTotal?.toFixed(2) || '0.00'
      ];
      tableRows.push(itemData);
    });

    const summaryRow = [
      'TOTAL',
      summary.msSales.toFixed(2),
      summary.hsdSales.toFixed(2),
      summary.dailyTotal.toFixed(2),
      summary.msCommissionAmount.toFixed(2),
      summary.hsdCommissionAmount.toFixed(2),
      summary.totalCommission.toFixed(2),
      summary.grandTotal.toFixed(2)
    ];

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      foot: [summaryRow],
      startY: 30,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
      footStyles: { fillColor: [46, 204, 113], textColor: 255, fontStyle: 'bold' }
    });

    doc.save(`Fuel_Report_${dateRange.startDate}_to_${dateRange.endDate}.pdf`);
  };

  const handlePreset = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setDateRange({
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(end, 'yyyy-MM-dd')
    });
  };

  if (loading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Financial Reports</h1>
          <p className="text-muted-foreground">Generate custom reports based on date ranges.</p>
        </div>
        
        <button 
          onClick={exportToPDF}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors text-sm"
        >
          <Download size={16} />
          <span>Download PDF</span>
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-primary font-medium border-b border-border pb-4">
          <Filter size={18} />
          <h3>Filter Range</h3>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input 
              type="date" 
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              className="px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />
            <span className="text-muted-foreground">to</span>
            <input 
              type="date" 
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              className="px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <button onClick={() => handlePreset(7)} className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 whitespace-nowrap">Last 7 Days</button>
            <button onClick={() => handlePreset(30)} className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 whitespace-nowrap">Last 30 Days</button>
            <button onClick={() => handlePreset(90)} className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 whitespace-nowrap">Last 90 Days</button>
            <button onClick={() => handlePreset(365)} className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 whitespace-nowrap">This Year</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Period MS Sales</p>
          <p className="text-2xl font-bold mt-1">₹ {summary.msSales.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">Comm: ₹ {summary.msCommissionAmount.toFixed(2)}</p>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Period HSD Sales</p>
          <p className="text-2xl font-bold mt-1">₹ {summary.hsdSales.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">Comm: ₹ {summary.hsdCommissionAmount.toFixed(2)}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total Commission</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">₹ {summary.totalCommission.toFixed(2)}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm bg-primary/5 border-primary/20">
          <p className="text-sm font-medium text-primary">Grand Total</p>
          <p className="text-2xl font-bold mt-1 text-primary">₹ {summary.grandTotal.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm p-5 text-center text-muted-foreground text-sm">
        Report generated for {filteredData.length} active working days between {dateRange.startDate} and {dateRange.endDate}.
      </div>
    </div>
  );
};

export default Reports;
