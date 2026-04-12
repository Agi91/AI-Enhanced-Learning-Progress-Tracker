import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { BookOpen, Target, CheckCircle, Award, Zap, TrendingUp } from 'lucide-react';
import ProgressBar from '../../components/ProgressBar';

const Dashboard = () => {
  const [data, setData] = useState({ stats: null, gamification: null, subjects_progress: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500 font-semibold animation-pulse">Loading Dashboard...</div>;

  const { stats, gamification, subjects_progress } = data;

  const statCards = [
    { label: 'Completed Topics', value: stats.completed_topics, icon: <CheckCircle className="text-emerald-500" />, bg: 'bg-emerald-50 text-emerald-700' },
    { label: 'Quiz Accuracy', value: `${stats.quiz_accuracy}%`, icon: <Target className="text-primary-500" />, bg: 'bg-primary-50 text-primary-700' },
    { label: 'Total Subjects', value: stats.total_subjects, icon: <BookOpen className="text-indigo-500" />, bg: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total Quizzes', value: stats.quiz_attempts, icon: <Zap className="text-orange-500" />, bg: 'bg-orange-50 text-orange-700' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">My Progress</h1>
        <p className="text-slate-500">Track your learning journey and view your latest achievements.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((c, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:-translate-y-1 transition duration-300">
            <div className={`p-4 rounded-xl ${c.bg}`}>
              {c.icon}
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{c.value}</div>
              <div className="text-sm font-medium text-slate-500">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-500" /> Subject Progress
          </h2>
          {subjects_progress.length === 0 ? (
            <p className="text-slate-500 text-sm">No subjects added yet. Go to Study Planner.</p>
          ) : (
            <div className="space-y-6">
              {subjects_progress.map(sub => (
                <div key={sub.id}>
                  <div className="flex justify-between text-sm font-semibold mb-2">
                    <span>{sub.name}</span>
                    <span className="text-primary-600">{Math.round(sub.progress)}%</span>
                  </div>
                  <ProgressBar progress={sub.progress} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 group-hover:scale-105 transition duration-500"></div>
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-4 relative z-10">
            <Award size={40} className="text-indigo-600" />
            {gamification?.current_streak >= 3 && (
              <div className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white flex items-center gap-1 shadow-sm">
                🔥 {gamification.current_streak}
              </div>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-1 relative z-10">{gamification?.xp_points} XP</h2>
          <p className="text-sm text-slate-500 font-medium relative z-10 pb-4">Total Experience points</p>
          
          <div className="w-full pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 relative z-10">
             <div>
               <div className="text-lg font-bold text-slate-800">{gamification?.badges?.length || 0}</div>
               <div className="text-xs text-slate-500">Badges Won</div>
             </div>
             <div>
               <div className="text-lg font-bold text-slate-800">{gamification?.highest_streak || 0}</div>
               <div className="text-xs text-slate-500">Best Streak</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
