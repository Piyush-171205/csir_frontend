import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFilePdf, FaFileExcel, FaPrint, FaSpinner } from 'react-icons/fa';
import * as XLSX from 'xlsx';
//import { saveAs } from 'file-saver';
import html2pdf from 'html2pdf.js';
import { getReports } from '../../services/adminService';

const DEPT_COLORS = { road:'#4a90e2', water:'#50c878', electricity:'#f39c12', garbage:'#e67e22', infrastructure:'#9b59b6', education:'#3498db' };
const PRIORITY_COLORS = { urgent:'#dc3545', high:'#fd7e14', medium:'#ffc107', low:'#28a745' };

const AdminReportsPage = ({ t }) => {
  const navigate = useNavigate();
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [reportType, setReportType] = useState('monthly');
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reportRef = useRef(null);

  useEffect(() => {
    (async () => {
      setLoading(true); 
      setError('');
      try { 
        const data = await getReports(selectedYear);
        setReports(data); 
      }
      catch (err) { 
        setError(err.response?.data?.message || 'Failed to load reports.'); 
      }
      finally { setLoading(false); }
    })();
  }, [selectedYear]);

  const exportToPDF = () => {
    const element = reportRef.current;
    const opt = {
      margin: [0.5, 0.5, 0.5, 0.5],
      filename: `reports_${selectedYear}_${reportType}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, letterRendering: true },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  };

  const exportToExcel = () => {
    let data = [];
    const currentDate = new Date().toLocaleDateString();
    
    if (reportType === 'monthly' && reports?.monthly) {
      data = reports.monthly.map(m => ({
        'Month': m.label,
        'Total Complaints': m.total,
        'Resolved': m.resolved,
        'Pending': m.pending,
        'Resolution Rate': `${m.total > 0 ? Math.round((m.resolved / m.total) * 100) : 0}%`
      }));
    } 
    else if (reportType === 'department' && reports?.byDepartment) {
      data = reports.byDepartment.map(d => ({
        'Department': d.department?.charAt(0).toUpperCase() + d.department?.slice(1),
        'Total Complaints': d.count
      }));
    }
    else if (reportType === 'priority' && reports?.byPriority) {
      data = reports.byPriority.map(p => ({
        'Priority': p.priority?.charAt(0).toUpperCase() + p.priority?.slice(1),
        'Total Complaints': p.count
      }));
    }
    else if (reportType === 'status' && reports?.byStatus) {
      data = reports.byStatus.map(s => ({
        'Status': s.status?.charAt(0).toUpperCase() + s.status?.slice(1),
        'Total Complaints': s.count
      }));
    }

    const summaryData = [
      { 'Info': 'SUMMARY', 'Value': '', 'Notes': '' },
      { 'Info': 'Total Complaints', 'Value': reports?.summary?.totalThisYear || 0, 'Notes': '' },
      { 'Info': 'Resolved Complaints', 'Value': reports?.summary?.resolvedThisYear || 0, 'Notes': '' },
      { 'Info': 'Pending Complaints', 'Value': reports?.summary?.pendingThisYear || 0, 'Notes': '' },
      { 'Info': 'Resolution Rate', 'Value': `${reports?.summary?.totalThisYear > 0 ? Math.round((reports.summary.resolvedThisYear / reports.summary.totalThisYear) * 100) : 0}%`, 'Notes': '' },
      { 'Info': 'Report Generated', 'Value': currentDate, 'Notes': '' },
      { 'Info': 'Year', 'Value': selectedYear, 'Notes': '' }
    ];

    const ws = XLSX.utils.json_to_sheet([...data, ...summaryData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${reportType}_reports`);
    XLSX.writeFile(wb, `reports_${selectedYear}_${reportType}.xlsx`);
  };

  const printReport = () => {
    const printContent = reportRef.current.innerHTML;
    const originalTitle = document.title;
    document.title = `Reports_${selectedYear}_${reportType}`;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Reports - ${selectedYear}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #000080; color: white; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h1 { color: #000080; }
            .progress-cell { display: flex; align-items: center; gap: 10px; }
            .progress-bar-container { flex: 1; height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
            .progress-bar { height: 100%; border-radius: 4px; }
            .progress-text { font-size: 12px; font-weight: 600; min-width: 45px; text-align: right; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>C.S.I.R. - Reports & Analytics</h1>
            <p>Year: ${selectedYear} | Report Type: ${reportType}</p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>
          ${printContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
    document.title = originalTitle;
  };

  if (loading) {
    return (
      <div style={{textAlign:'center', padding:60}}>
        <FaSpinner className="spin" style={{fontSize:32}}/>
        <p style={{marginTop:12}}>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      <div className="page-header">
        <h2>Reports & Analytics</h2>
        <button className="back-btn" onClick={() => navigate('/admin/dashboard')}>← Back</button>
      </div>

      <div className="report-controls glass-card">
        <div className="control-group">
          <label>Report Type:</label>
          <select value={reportType} onChange={e=>setReportType(e.target.value)}>
            <option value="monthly">Monthly Trend</option>
            <option value="department">By Department</option>
            <option value="priority">By Priority</option>
            <option value="status">By Status</option>
          </select>
        </div>
        <div className="control-group">
          <label>Year:</label>
          <select value={selectedYear} onChange={e=>setSelectedYear(e.target.value)}>
            {[2026,2025,2024,2023,2022].map(y=><option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="export-buttons">
          <button className="export-btn" onClick={exportToPDF} title="Export as PDF">
            <FaFilePdf /> PDF
          </button>
          <button className="export-btn" onClick={exportToExcel} title="Export as Excel">
            <FaFileExcel /> Excel
          </button>
          <button className="export-btn" onClick={printReport} title="Print Report">
            <FaPrint /> Print
          </button>
        </div>
      </div>

      {error && <div className="error-message glass-card" style={{padding:16,marginBottom:16}}>{error}</div>}

      <div ref={reportRef}>
        {reports && (
          <div className="report-content glass-card">
            <div className="stats-grid-small" style={{marginBottom:24}}>
              <div className="stat-card mini glass-card">
                <span className="stat-label">Total Complaints</span>
                <span className="stat-value">{reports.summary?.totalThisYear || 0}</span>
              </div>
              <div className="stat-card mini glass-card">
                <span className="stat-label">Resolved</span>
                <span className="stat-value" style={{color:'#28a745'}}>{reports.summary?.resolvedThisYear || 0}</span>
              </div>
              <div className="stat-card mini glass-card">
                <span className="stat-label">Pending</span>
                <span className="stat-value" style={{color:'#ffc107'}}>{reports.summary?.pendingThisYear || 0}</span>
              </div>
            </div>

            {reportType === 'monthly' && reports.monthly && (
              <>
                <h3>Monthly Trend — {selectedYear}</h3>
                <div className="data-table-container" style={{marginTop:16}}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Total Complaints</th>
                        <th>Resolved</th>
                        <th>Pending</th>
                        <th>Resolution Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.monthly.map((m,i) => {
                        const rate = m.total > 0 ? Math.round((m.resolved / m.total) * 100) : 0;
                        return (
                          <tr key={i}>
                            <td><strong>{m.label}</strong></td>
                            <td>{m.total}</td>
                            <td style={{color: '#28a745', fontWeight: '500'}}>{m.resolved}</td>
                            <td style={{color: '#ffc107', fontWeight: '500'}}>{m.pending}</td>
                            <td>
                              <td className="progress-cell">
  <div className="progress-container">
    <div className="progress-bar-wrapper">
      <div className="progress-bar-bg">
        <div 
          className="progress-bar-fill" 
          style={{
            width: `${rate}%`,
            backgroundColor: rate >= 70 ? '#28a745' : rate >= 40 ? '#ffc107' : '#dc3545'
          }}
        />
      </div>
      <span className="progress-percentage">{rate}%</span>
    </div>
  </div>
</td>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="yearly-summary" style={{marginTop:20, padding:15, background:'#f8f9fa', borderRadius:8}}>
                  <h4 style={{marginBottom:10, color:'#000080'}}>Yearly Summary ({selectedYear})</h4>
                  <div style={{display:'flex', gap:20, flexWrap:'wrap'}}>
                    <div><strong>Total:</strong> {reports.summary?.totalThisYear || 0}</div>
                    <div><strong>Resolved:</strong> {reports.summary?.resolvedThisYear || 0}</div>
                    <div><strong>Pending:</strong> {reports.summary?.pendingThisYear || 0}</div>
                    <div><strong>Overall Resolution Rate:</strong> 
                      <span style={{
                        marginLeft:8,
                        padding:'3px 10px',
                        borderRadius:20,
                        backgroundColor: (reports.summary?.totalThisYear > 0 ? (reports.summary.resolvedThisYear / reports.summary.totalThisYear) * 100 : 0) >= 70 ? '#d4edda' : '#fff3cd',
                        color: (reports.summary?.totalThisYear > 0 ? (reports.summary.resolvedThisYear / reports.summary.totalThisYear) * 100 : 0) >= 70 ? '#28a745' : '#ffc107',
                        fontWeight:'bold'
                      }}>
                        {reports.summary?.totalThisYear > 0 
                          ? Math.round((reports.summary.resolvedThisYear / reports.summary.totalThisYear) * 100) 
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {reportType === 'department' && reports.byDepartment && (
              <>
                <h3>Department-wise Analysis</h3>
                <div className="department-stats">
                  {reports.byDepartment.map(d => {
                    const maxCount = Math.max(...reports.byDepartment.map(x => x.count), 1);
                    return (
                      <div key={d.department} className="department-stat-item">
                        <span className="dept-name" style={{minWidth:120}}>
                          {d.department?.charAt(0).toUpperCase() + d.department?.slice(1)}
                        </span>
                        <div className="progress-bar-container">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(d.count / maxCount) * 100}%`, 
                              backgroundColor: DEPT_COLORS[d.department] || '#4a90e2'
                            }}
                          />
                        </div>
                        <span className="dept-count" style={{minWidth:50}}>{d.count}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {reportType === 'priority' && reports.byPriority && (
              <>
                <h3>Priority-wise Analysis</h3>
                <div className="priority-chart">
                  {reports.byPriority.map(d => {
                    const maxCount = Math.max(...reports.byPriority.map(x => x.count), 1);
                    return (
                      <div key={d.priority} className="priority-item">
                        <span className={`priority-label ${d.priority}`} style={{minWidth:80}}>
                          {d.priority?.charAt(0).toUpperCase() + d.priority?.slice(1)}
                        </span>
                        <div className="progress-bar-container">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(d.count / maxCount) * 100}%`, 
                              backgroundColor: PRIORITY_COLORS[d.priority] || '#4a90e2'
                            }}
                          />
                        </div>
                        <span className="priority-count" style={{minWidth:50}}>{d.count}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {reportType === 'status' && reports.byStatus && (
              <>
                <h3>Status-wise Breakdown</h3>
                <div className="department-stats">
                  {reports.byStatus.map(d => {
                    const maxCount = Math.max(...reports.byStatus.map(x => x.count), 1);
                    return (
                      <div key={d.status} className="department-stat-item">
                        <span className="dept-name" style={{minWidth:120}}>
                          {d.status?.charAt(0).toUpperCase() + d.status?.slice(1)}
                        </span>
                        <div className="progress-bar-container">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(d.count / maxCount) * 100}%`,
                              backgroundColor: d.status === 'resolved' || d.status === 'completed' ? '#28a745' : 
                                             d.status === 'in-progress' ? '#ffc107' : '#dc3545'
                            }}
                          />
                        </div>
                        <span className="dept-count" style={{minWidth:50}}>{d.count}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReportsPage;