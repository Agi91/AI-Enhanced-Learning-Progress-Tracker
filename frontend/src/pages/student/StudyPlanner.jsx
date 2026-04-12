import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Plus, Folder, AlertCircle, ChevronDown, ChevronRight, Play, BookOpen } from 'lucide-react';

const StudyPlanner = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSub, setNewSub] = useState('');
  const [newTopicMap, setNewTopicMap] = useState({});
  const [expandedSub, setExpandedSub] = useState({});
  const navigate = useNavigate();

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      const subsWithTopics = await Promise.all(res.data.map(async (s) => {
        const tr = await api.get(`/subjects/${s.id}/topics`);
        return { ...s, topicsData: tr.data };
      }));
      setSubjects(subsWithTopics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSub.trim()) return;
    try {
      await api.post('/subjects', { name: newSub });
      setNewSub('');
      fetchSubjects();
    } catch (err) { console.error(err); }
  };

  const handleAddTopic = async (subId) => {
    const topicName = newTopicMap[subId];
    if (!topicName || !topicName.trim()) return;
    try {
      await api.post(`/subjects/${subId}/topics`, { name: topicName });
      setNewTopicMap({ ...newTopicMap, [subId]: '' });
      fetchSubjects();
    } catch (err) { console.error(err); }
  };

  const toggleComplete = async (topic) => {
    try {
      await api.put(`/topics/${topic.id}`, { is_completed: !topic.is_completed });
      fetchSubjects();
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="p-8 font-semibold text-slate-500">Loading Planner...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Study Planner</h1>
          <p className="text-slate-500">Organize your subjects and map out your topics.</p>
        </div>
        <form onSubmit={handleAddSubject} className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none w-full sm:w-64"
            placeholder="New Subject Name..."
            value={newSub}
            onChange={(e) => setNewSub(e.target.value)}
          />
          <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition flex items-center font-semibold">
            <Plus size={18} className="mr-1" /> Add
          </button>
        </form>
      </div>

      {subjects.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-slate-200">
           <Folder size={48} className="text-slate-300 mb-4" />
           <h3 className="text-lg font-bold text-slate-700">No Subjects Yet</h3>
           <p className="text-slate-500 max-w-sm mt-2">Start by adding a subject above to begin organizing your study plan.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {subjects.map(sub => (
            <div key={sub.id} className="glass-panel rounded-2xl overflow-hidden filter drop-shadow-sm border border-slate-100">
              <div 
                className="bg-white px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition"
                onClick={() => setExpandedSub({...expandedSub, [sub.id]: !expandedSub[sub.id]})}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${expandedSub[sub.id] ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}`}>
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{sub.name}</h3>
                    <div className="text-xs text-slate-400 font-medium">{sub.topicsData.length} Topics • {sub.completed_topics} Completed</div>
                  </div>
                </div>
                <div className="text-slate-400">
                  {expandedSub[sub.id] ? <ChevronDown /> : <ChevronRight />}
                </div>
              </div>

              {expandedSub[sub.id] && (
                <div className="bg-slate-50 p-6 border-t border-slate-100">
                  <div className="mb-4 flex gap-2">
                    <input
                      type="text"
                      className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                      placeholder="Add a new topic..."
                      value={newTopicMap[sub.id] || ''}
                      onChange={(e) => setNewTopicMap({...newTopicMap, [sub.id]: e.target.value})}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTopic(sub.id)}
                    />
                    <button 
                      onClick={() => handleAddTopic(sub.id)}
                      className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-xl transition text-sm font-bold flex items-center gap-1"
                    >
                      <Plus size={16} /> Topic
                    </button>
                  </div>

                  <div className="space-y-3">
                    {sub.topicsData.map(topic => (
                      <div key={topic.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition">
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox" 
                            checked={topic.is_completed} 
                            onChange={() => toggleComplete(topic)}
                            className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                          />
                          <span className={`font-medium ${topic.is_completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                            {topic.name}
                          </span>
                        </div>
                        <button
                          onClick={() => navigate(`/student/resource-manager/${topic.id}`)}
                          className="opacity-0 group-hover:opacity-100 bg-indigo-600 text-white p-2 rounded-lg transition hover:bg-indigo-700 shadow-sm flex items-center gap-1 text-xs font-bold"
                          title="Manage Resources"
                        >
                          <Play size={14} className="fill-current" /> Study Area
                        </button>
                      </div>
                    ))}
                    {sub.topicsData.length === 0 && (
                      <div className="text-center p-4 text-sm text-slate-400 font-medium border border-dashed border-slate-300 rounded-xl">
                        No topics yet.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudyPlanner;
