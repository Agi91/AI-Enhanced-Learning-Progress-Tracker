import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Save, Loader2 } from 'lucide-react';

const Settings = () => {
  const [settings, setSettings] = useState({ xp_per_topic: '50', xp_per_quiz: '10' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/admin/settings');
        if (Object.keys(res.data).length > 0) setSettings(res.data);
      } catch (err) { console.error(err); }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/settings', settings);
      alert('Settings saved!');
    } catch (err) { console.error(err); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-3xl font-bold text-slate-100">Platform Settings</h1>
      
      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 text-slate-300">
        <div>
          <label className="block text-sm font-bold mb-2">XP points for completing a Topic</label>
          <input 
            type="number" 
            value={settings.xp_per_topic}
            onChange={(e) => setSettings({...settings, xp_per_topic: e.target.value})}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-2">XP points per correct quiz answer</label>
          <input 
            type="number" 
            value={settings.xp_per_quiz}
            onChange={(e) => setSettings({...settings, xp_per_quiz: e.target.value})}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>
        
        <button 
          type="submit" disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 w-full transition"
        >
          {saving ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Configurations</>}
        </button>
      </form>
    </div>
  );
};
export default Settings;
