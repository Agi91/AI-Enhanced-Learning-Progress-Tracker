import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Check, X, Trash2, Download } from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'delete') {
        if(!window.confirm('Delete this user permanently?')) return;
        await api.delete(`/admin/users/${id}`);
      } else {
        await api.patch(`/admin/users/${id}/${action}`);
      }
      fetchUsers();
    } catch (err) { console.error(err); }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/admin/export/users', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('href');
      link.href = url;
      link.setAttribute('download', 'users.csv');
      document.body.appendChild(link);
      link.click();
    } catch (err) { console.error("Export failed", err); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-100">Manage Students</h1>
        <button onClick={handleExport} className="flex items-center gap-2 bg-slate-800 text-slate-300 px-4 py-2 rounded-lg font-semibold hover:bg-slate-700 transition">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
             <tr className="bg-slate-950/50 text-slate-400 text-sm tracking-wider uppercase border-b border-slate-800">
               <th className="p-4 font-semibold">User</th>
               <th className="p-4 font-semibold">Status</th>
               <th className="p-4 font-semibold">Quizzes</th>
               <th className="p-4 font-semibold">Avg Score</th>
               <th className="p-4 font-semibold text-right">Actions</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
             {users.map(u => (
               <tr key={u.id} className="hover:bg-slate-800/30 transition">
                 <td className="p-4">
                   <div className="font-bold text-slate-200">{u.name}</div>
                   <div className="text-sm text-slate-500">{u.email}</div>
                 </td>
                 <td className="p-4">
                   {u.is_allowed ? 
                     <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold uppercase border border-emerald-500/20">Approved</span> : 
                     <span className="bg-orange-500/10 text-orange-400 px-3 py-1 rounded-full text-xs font-bold uppercase border border-orange-500/20">Pending</span>
                   }
                 </td>
                 <td className="p-4 text-slate-300 font-medium">{u.attempts}</td>
                 <td className="p-4 text-slate-300 font-medium">{u.avg_score}%</td>
                 <td className="p-4 text-right space-x-2">
                   {!u.is_allowed ? (
                     <button onClick={() => handleAction(u.id, 'allow')} className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500/20" title="Approve">
                       <Check size={18} />
                     </button>
                   ) : (
                     <button onClick={() => handleAction(u.id, 'block')} className="p-2 bg-orange-500/10 text-orange-400 rounded-lg hover:bg-orange-500/20" title="Block">
                       <X size={18} />
                     </button>
                   )}
                   <button onClick={() => handleAction(u.id, 'delete')} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20" title="Delete">
                     <Trash2 size={18} />
                   </button>
                 </td>
               </tr>
             ))}
             {users.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-slate-500">No students registered yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;
