import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';

const ImportData = () => {
  const { authFetch } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;
    
    setFile(uploadedFile);
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
      
      // Parse header and rows (assuming Date, MS Sales, HSD Sales structure)
      const headers = data[0];
      const rows = data.slice(1).filter(row => row.length > 0 && row[0]);
      
      const parsedData = rows.map(row => ({
        date: row[0],
        msSales: Number(row[1]) || 0,
        hsdSales: Number(row[2]) || 0,
        notes: row[10] || '' // Fallback if notes are in 11th column based on export format
      }));
      
      setPreview(parsedData.slice(0, 5)); // show first 5 rows
    };
    reader.readAsBinaryString(uploadedFile);
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    toast.error('Bulk import endpoint is currently under development. Please add records manually for now.');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Import Legacy Data</h1>
        <p className="text-muted-foreground">Upload an Excel file to import bulk sales records.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 text-center max-w-2xl mx-auto">
        <UploadCloud size={48} className="mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">Select Excel File</h3>
        <p className="text-sm text-muted-foreground mb-6">File must contain columns: Date, MS Sales, HSD Sales</p>
        
        <input 
          type="file" 
          accept=".xlsx, .xls, .csv" 
          onChange={handleFileUpload}
          className="hidden" 
          id="file-upload" 
        />
        <label 
          htmlFor="file-upload" 
          className="bg-secondary text-secondary-foreground px-6 py-2.5 rounded-md font-medium hover:bg-secondary/80 transition-colors cursor-pointer inline-flex items-center gap-2"
        >
          <FileSpreadsheet size={18} />
          Browse Files
        </label>

        {file && (
          <div className="mt-8 text-left border border-border rounded-md p-4 bg-muted/30">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-4 font-medium">
              <CheckCircle size={18} />
              <span>File parsed successfully: {file.name}</span>
            </div>
            
            <h4 className="text-sm font-semibold mb-2">Data Preview (First 5 rows)</h4>
            <div className="overflow-x-auto text-sm">
              <table className="w-full text-left">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">MS Sales</th>
                    <th className="px-3 py-2">HSD Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {preview.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2">{row.date}</td>
                      <td className="px-3 py-2">{row.msSales}</td>
                      <td className="px-3 py-2">{row.hsdSales}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button 
              onClick={handleImport}
              disabled={loading}
              className="w-full mt-6 bg-primary text-primary-foreground py-2 rounded-md font-medium hover:bg-primary/90 transition-colors"
            >
              {loading ? 'Importing...' : 'Start Import'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportData;
