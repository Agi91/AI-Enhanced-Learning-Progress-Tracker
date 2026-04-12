import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Award, Zap, Target, Flame, Trophy, Book, Lock } from 'lucide-react';

const BadgeVisual = ({ icon: Icon, active, color }) => (
  <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3 border-4 transition-all duration-500 ${active ? `bg-${color}-100 border-${color}-400 text-${color}-600 shadow-lg shadow-${color}-500/30` : 'bg-slate-100 border-slate-200 text-slate-300 opacity-50 grayscale'}`}>
    <Icon size={32} />
  </div>
);

const allBadges = [
  { name: 'First Quiz', desc: 'Attempt your first quiz', icon: Target, color: 'blue' },
  { name: 'Quiz Master', desc: 'Attempt at least 10 quizzes', icon: Trophy, color: 'yellow' },
  { name: 'Perfect Score', desc: 'Get 100% on any quiz', icon: Zap, color: 'purple' },
  { name: 'Week Streak', desc: 'Login for 7 consecutive days', icon: Flame, color: 'orange' },
  { name: 'XP Hunter', desc: 'Accumulate 1000 XP overall', icon: Award, color: 'emerald' },
  { name: 'Bookworm', desc: 'Complete 10 study topics', icon: Book, color: 'indigo' },
];

const Badges = () => {
  const [gamification, setGamification] = useState(null);
  
  useEffect(() => {
    const fetchGamification = async () => {
      try {
        const res = await api.get('/gamification');
        setGamification(res.data);
      } catch (err) { console.error(err); }
    };
    fetchGamification();
  }, []);

  if (!gamification) return <div className="p-8 text-center text-slate-500">Loading your profile...</div>;

  const earned = new Set(gamification.badges || []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-1">Achievements</h1>
        <p className="text-slate-500">Collect badges and track your experience points.</p>
      </div>

      <div className="glass-panel rounded-3xl p-8 bg-gradient-to-br from-indigo-900 via-slate-900 to-black text-white relative overflow-hidden shadow-2xl border-none">
        <div className="absolute top-0 right-0 p-12 opacity-10 blur-3xl pointer-events-none">
          <div className="w-64 h-64 bg-indigo-500 rounded-full"></div>
        </div>
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/20 text-indigo-300 font-bold rounded-full mb-6 border border-indigo-500/30">
            <Flame size={18} /> {gamification.current_streak} Day Streak
          </div>
          <div className="text-6xl md:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 tracking-tighter shadow-sm">
            {gamification.xp_points}
          </div>
          <p className="text-xl text-indigo-200 mt-2 font-semibold tracking-widest uppercase">Total XP</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {allBadges.map(b => {
          const hasBadge = earned.has(b.name);
          return (
            <div key={b.name} className={`glass-panel p-6 rounded-3xl text-center transition-all ${hasBadge ? 'hover:-translate-y-1 shadow-lg' : ''}`}>
              <div className="mb-4">
                {/* We use a workaround for dynamic tailwind colors by hardcoding the mapping if possible, but for premium feel let's just use CSS generic styling or inline logic */}
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner relative ${hasBadge ? `bg-white` : 'bg-slate-100 grayscale opacity-50'}`}>
                   {hasBadge && <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 blur-md opacity-20 z-0"></div>}
                   <div className="z-10 relative">
                     <b.icon size={40} className={hasBadge ? (b.color==='yellow'?'text-yellow-500':b.color==='emerald'?'text-emerald-500':b.color==='orange'?'text-orange-500':'text-indigo-500') : 'text-slate-400'} />
                   </div>
                </div>
              </div>
              <h3 className={`font-extrabold text-lg ${hasBadge ? 'text-slate-800' : 'text-slate-400'}`}>{b.name}</h3>
              <p className="text-xs font-semibold text-slate-500 mt-2 leading-relaxed">{b.desc}</p>
              
              {!hasBadge && (
                <div className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">
                  <Lock size={12} /> Locked
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default Badges;
