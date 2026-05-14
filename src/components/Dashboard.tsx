import React, { useState, useMemo } from 'react';
import { Search, RefreshCw, FileDown, Trash2, Edit2, Check, X } from 'lucide-react';
import { Report } from '../App';
import Swal from 'sweetalert2';

interface DashboardProps {
  reports: Report[];
  isAdmin: boolean;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, fullName: string) => Promise<void>;
}

export const Dashboard: React.FC<DashboardProps> = ({ reports, isAdmin, onDelete, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const filteredReports = useMemo(() => {
    return reports.filter(report => 
      report.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [reports, searchTerm]);

  const exportCSV = () => {
    if (filteredReports.length === 0) {
      Swal.fire('ไม่มีข้อมูลสำหรับการส่งออก');
      return;
    }

    const headers = ['ลำดับ', 'Serial Number', 'ชื่อ-สกุล', 'วันที่แจ้ง'];
    const rows = filteredReports.map((r, index) => [
      index + 1,
      r.serialNumber,
      r.fullName,
      r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString('th-TH') : '-'
    ]);

    const csvString = [headers, ...rows].map(row => row.join(',')).join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `hub_reports_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const confirmDelete = (report: Report) => {
    Swal.fire({
      title: 'ยืนยันการลบ?',
      text: `คุณต้องการลบข้อมูลของ ${report.fullName} (${report.serialNumber}) ใช่หรือไม่?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบข้อมูล',
      cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await onDelete(report.id);
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  const startEdit = (report: Report) => {
    setEditingId(report.id);
    setEditingName(report.fullName);
  };

  const saveEdit = async () => {
    if (editingId) {
      await onUpdate(editingId, editingName);
      setEditingId(null);
      Swal.fire({
        icon: 'success',
        title: 'ปรับปรุงข้อมูลแล้ว',
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-accent transition-transform hover:scale-[1.02]">
          <p className="text-gray-500 text-sm font-medium">จำนวนรายงานทั้งหมด</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{reports.length}</p>
        </div>
        <div className="bg-blue-50 p-6 rounded-2xl shadow-md border-l-4 border-primary transition-transform hover:scale-[1.02]">
          <p className="text-blue-600 text-sm font-medium">ผลการค้นหา</p>
          <p className="text-3xl font-bold text-primary mt-1">{filteredReports.length}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="ค้นหาชื่อ หรือ Serial..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-accent outline-none transition-all"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => {
              setSearchTerm('');
              window.location.reload();
            }}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          
          <button 
            onClick={exportCSV}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-blue-900 text-white rounded-lg transition-colors shadow-sm"
          >
            <FileDown className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-primary text-white">
              <tr>
                <th className="px-6 py-4 font-semibold text-sm">Serial Number</th>
                <th className="px-6 py-4 font-semibold text-sm">ชื่อ-สกุล</th>
                <th className="px-6 py-4 font-semibold text-sm">วันที่แจ้ง</th>
                {isAdmin && <th className="px-6 py-4 font-semibold text-sm text-center">จัดการ</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3} className="px-6 py-12 text-center text-gray-400">
                    <p className="text-lg">ไม่พบข้อมูล</p>
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm font-medium text-primary">
                      {report.serialNumber}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === report.id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="w-full px-2 py-1 border border-blue-300 rounded outline-none focus:ring-1 focus:ring-blue-400"
                        />
                      ) : (
                        <span className="text-gray-700">{report.fullName}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {report.createdAt?.toDate ? report.createdAt.toDate().toLocaleString('th-TH') : '-'}
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {editingId === report.id ? (
                            <>
                              <button 
                                onClick={saveEdit}
                                className="p-1.5 bg-green-100 text-green-600 rounded-md hover:bg-green-200 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => setEditingId(null)}
                                className="p-1.5 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => startEdit(report)}
                                className="p-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => confirmDelete(report)}
                                className="p-1.5 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
