import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Trash2, Plus, Megaphone, Loader2 } from 'lucide-react';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get('/admin/announcements');
      setAnnouncements(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title || !content) return;
    setLoading(true);
    try {
      await api.post('/admin/announcements', { title, content });
      setTitle(''); setContent('');
      fetchAnnouncements();
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this announcement?")) return;
    try {
      await api.delete(`/admin/announcements/${id}`);
      fetchAnnouncements();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Announcements</h1>
        <p className="text-slate-500 mt-1">Broadcast messages to all students.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2"><Megaphone size={18} className="text-indigo-400" /> Post New Announcement</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <input 
            type="text" 
            placeholder="Announcement Title" 
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={title} onChange={(e) => setTitle(e.target.value)} required
          />
          <textarea 
            placeholder="Message content..." 
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
            value={content} onChange={(e) => setContent(e.target.value)} required
          />
          <button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 w-full sm:w-auto">
            {loading ? <Loader2 className="animate-spin" size={18} /> : <><Plus size={18} /> Post Broadcast</>}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-200">Previous Broadcasts</h2>
        {announcements.map(ann => (
          <div key={ann.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative group">
            <button onClick={() => handleDelete(ann.id)} className="absolute top-6 right-6 text-slate-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
              <Trash2 size={18} />
            </button>
            <h3 className="font-bold text-lg text-slate-200 mb-1">{ann.title}</h3>
            <p className="text-slate-400 text-sm mb-3">Posted on {new Date(ann.created_at).toLocaleDateString()}</p>
            <p className="text-slate-300 font-medium leading-relaxed">{ann.content}</p>
          </div>
        ))}
        {announcements.length === 0 && <p className="text-slate-600 italic">No announcements posted yet.</p>}
      </div>
    </div>
  );
};

export default Announcements;
