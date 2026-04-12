import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Trash2, Cpu, Loader2, FileText, CheckCircle } from 'lucide-react';

const ManageContent = () => {
  const [materials, setMaterials] = useState([]);
  const [loadingMap, setLoadingMap] = useState({});

  const fetchMaterials = async () => {
    try {
      const res = await api.get('/admin/materials'); // Note: For admin, maybe different route or just use same /materials
      setMaterials(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchMaterials(); }, []);

  const handleDelete = async (id) => {
    if(!window.confirm("Delete material and its quizzes?")) return;
    try {
      await api.delete(`/admin/materials/${id}`);
      fetchMaterials();
    } catch (err) { console.error(err); }
  };

  const handleGenerateQuiz = async (id) => {
    setLoadingMap({ ...loadingMap, [id]: true });
    try {
      await api.post(`/admin/materials/${id}/generate-quiz`);
      fetchMaterials();
    } catch (err) {
      alert(err.response?.data?.error || "Error generating quiz");
    } finally {
      setLoadingMap({ ...loadingMap, [id]: false });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-100">Manage Content</h1>
      
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
             <tr className="bg-slate-950/50 text-slate-400 text-sm tracking-wider uppercase border-b border-slate-800">
               <th className="p-4 font-semibold">Material</th>
               <th className="p-4 font-semibold text-center">Quiz Status</th>
               <th className="p-4 font-semibold text-right">Actions</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
             {materials.map(mat => (
               <tr key={mat.id} className="hover:bg-slate-800/30 transition">
                 <td className="p-4">
                   <div className="flex items-center gap-3">
                     <FileText className="text-slate-500" />
                     <div>
                       <div className="font-bold text-slate-200">{mat.title}</div>
                       <div className="text-xs text-slate-500 uppercase">{mat.file_type}</div>
                     </div>
                   </div>
                 </td>
                 <td className="p-4 text-center">
                   {mat.has_quiz ? (
                     <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold uppercase border border-emerald-500/20">
                       <CheckCircle size={14} /> Ready
                     </span>
                   ) : (
                     <button 
                       onClick={() => handleGenerateQuiz(mat.id)}
                       disabled={loadingMap[mat.id]}
                       className="inline-flex items-center gap-1 bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-600 transition disabled:opacity-50"
                     >
                       {loadingMap[mat.id] ? <Loader2 size={14} className="animate-spin" /> : <><Cpu size={14} /> Generate AI Quiz</>}
                     </button>
                   )}
                 </td>
                 <td className="p-4 text-right">
                   <button onClick={() => handleDelete(mat.id)} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20" title="Delete Material">
                     <Trash2 size={18} />
                   </button>
                 </td>
               </tr>
             ))}
             {materials.length === 0 && <tr><td colSpan="3" className="p-8 text-center text-slate-500">No materials uploaded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageContent;
