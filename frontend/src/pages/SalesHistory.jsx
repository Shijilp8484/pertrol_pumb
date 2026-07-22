import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Trash2, Download, Search, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SalesHistory = () => {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (date) => {
    if (!window.confirm(`Are you sure you want to delete the entry for ${date}?`)) return;
    
    try {
      const res = await authFetch(`/sales/${date}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Entry deleted successfully');
        fetchHistory();
      } else {
        toast.error('Failed to delete entry');
      }
    } catch (err) {
      toast.error('Error deleting entry');
    }
  };

  const exportToPDF = () => {
    if (filteredHistory.length === 0) {
      toast.error('No data to export');
      return;
    }

    const doc = new jsPDF();
    
    doc.setFontSize(16);
    doc.text("Sales History", 14, 22);
    
    const tableColumn = ["Date", "MS Sales", "HSD Sales", "Daily Total"];
    const tableRows = [];

    filteredHistory.forEach(item => {
      const itemData = [
        item.date,
        item.msSales?.toFixed(2) || '0.00',
        item.hsdSales?.toFixed(2) || '0.00',
        item.dailyTotal?.toFixed(2) || '0.00'
      ];
      tableRows.push(itemData);
    });

    const summaryRow = [
      'TOTAL',
      totalMsSales.toFixed(2),
      totalHsdSales.toFixed(2),
      totalDaily.toFixed(2)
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

    doc.save("Fuel_Sales_History.pdf");
  };

  const filteredHistory = history.filter(item => 
    item.date.includes(searchTerm) || 
    (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Calculate summaries for the footer
  const totalMsSales = filteredHistory.reduce((acc, curr) => acc + (curr.msSales || 0), 0);
  const totalHsdSales = filteredHistory.reduce((acc, curr) => acc + (curr.hsdSales || 0), 0);
  const totalDaily = filteredHistory.reduce((acc, curr) => acc + (curr.dailyTotal || 0), 0);
  
  const totalMsCommission = filteredHistory.reduce((acc, curr) => acc + (curr.msCommissionAmount || 0), 0);
  const totalHsdCommission = filteredHistory.reduce((acc, curr) => acc + (curr.hsdCommissionAmount || 0), 0);
  
  // Calculate average rates to display (or 0 if no sales)
  const avgMsRate = totalMsSales > 0 ? (totalMsCommission / totalMsSales).toFixed(2) : '0.00';
  const avgHsdRate = totalHsdSales > 0 ? (totalHsdCommission / totalHsdSales).toFixed(2) : '0.00';

  if (loading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales History</h1>
          <p className="text-muted-foreground">View your sales records and summaries.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input 
              type="text" 
              placeholder="Search date..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            />
          </div>
          <button 
            onClick={exportToPDF}
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-md font-medium hover:bg-secondary/80 transition-colors text-sm"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden w-full">
        <div className="overflow-x-auto">
          <table className="w-full text-base text-right">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-semibold text-left border-r border-border whitespace-nowrap">Date</th>
                <th className="px-6 py-4 font-bold bg-green-500/10 text-green-700 dark:text-green-400 border-r border-border whitespace-nowrap">MS Sales</th>
                <th className="px-6 py-4 font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 border-r border-border whitespace-nowrap">HSD Sales</th>
                <th className="px-6 py-4 font-bold text-foreground whitespace-nowrap">Daily Total</th>
                <th className="px-4 py-4 font-medium text-center w-[100px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((entry) => (
                  <tr key={entry.date} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-left border-r border-border whitespace-nowrap">{entry.date}</td>
                    <td className="px-6 py-3.5 border-r border-border">
                      <div className="text-lg font-medium">{entry.msSales?.toFixed(2) || '0.00'}</div>
                      <div className="text-xs text-muted-foreground font-normal mt-1 ">MSCR: {entry.msCommissionRate?.toFixed(2) || '0.00'}</div>
                    </td>
                    <td className="px-6 py-3.5 border-r border-border">
                      <div className="text-lg font-medium">{entry.hsdSales?.toFixed(2) || '0.00'}</div>
                      <div className="text-xs text-muted-foreground font-normal mt-1 ">HSDCR: {entry.hsdCommissionRate?.toFixed(2) || '0.00'}</div>
                    </td>
                    <td className="px-6 py-3.5 font-bold text-lg">{entry.dailyTotal?.toFixed(2) || '0.00'}</td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => navigate('/sales/add', { state: { editEntry: entry } })}
                          className="text-muted-foreground hover:text-primary transition-colors"
                          title="Edit Entry"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(entry.date)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-muted-foreground">
                    No sales history found.
                  </td>
                </tr>
              )}
            </tbody>
            
            {/* Footer Summaries */}
            {filteredHistory.length > 0 && (
              <tfoot className="border-t-2 border-border font-bold">
                {/* Total Sales Row */}
                <tr className="bg-green-500 text-white dark:bg-green-900 text-lg">
                  <td className="px-6 py-4 text-left border-r border-green-600 dark:border-green-700">TOTAL</td>
                  <td className="px-6 py-4 border-r border-green-600 dark:border-green-700">{totalMsSales.toFixed(2)}</td>
                  <td className="px-6 py-4 border-r border-green-600 dark:border-green-700">{totalHsdSales.toFixed(2)}</td>
                  <td className="px-6 py-4">{totalDaily.toFixed(2)}</td>
                  <td className="bg-card"></td>
                </tr>
                {/* Total Commission Row */}
                <tr className="bg-card text-foreground text-lg">
                  <td className="px-6 py-4 text-left border-r border-border font-medium">Total Commission</td>
                  <td className="px-6 py-4 border-r border-border font-bold text-red-300 dark:text-red-500">{totalMsCommission.toFixed(2)}</td>
                  <td className="px-6 py-4 border-r border-border font-bold text-red-300 dark:text-red-500">{totalHsdCommission.toFixed(2)}</td>
                  <td className="px-6 py-4"></td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default SalesHistory;
