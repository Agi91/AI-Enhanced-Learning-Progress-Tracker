import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Users, FileText, Zap, Loader2 } from 'lucide-react';

const Overview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin text-indigo-500 mx-auto" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold text-slate-100">Platform Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-xl"><Users size={28} /></div>
          <div>
            <div className="text-3xl font-bold text-slate-100">{stats?.total_users || 0}</div>
            <div className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-wider">Registered Students</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-xl"><FileText size={28} /></div>
          <div>
            <div className="text-3xl font-bold text-slate-100">{stats?.total_quizzes || 0}</div>
            <div className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-wider">Active Quizzes</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-4 bg-orange-500/10 text-orange-400 rounded-xl"><Zap size={28} /></div>
          <div>
            <div className="text-3xl font-bold text-slate-100">{stats?.ai_calls || 0}</div>
            <div className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-wider">AI Operations</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
