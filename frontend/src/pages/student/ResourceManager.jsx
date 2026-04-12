import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Youtube, Globe, Link as LinkIcon, FileText, Brain, Sparkles, Loader2, ArrowLeft, ChevronRight, Target } from 'lucide-react';
import VideoPlayer from '../../components/VideoPlayer';

const ResourceManager = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Resource adding
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState('youtube');
  const [resUrl, setResUrl] = useState('');
  const [adding, setAdding] = useState(false);

  // AI results
  const [summary, setSummary] = useState(null);
  const [practice, setPractice] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchTopicData();
  }, [topicId]);

  const fetchTopicData = async () => {
    setLoading(true);
    try {
      // Find topic name - workaround to get topic details
      const subRes = await api.get('/subjects');
      let foundTopic = null;
      for (const s of subRes.data) {
        const topRes = await api.get(`/subjects/${s.id}/topics`);
        const match = topRes.data.find(t => t.id.toString() === topicId);
        if (match) foundTopic = match;
      }
      setTopic(foundTopic);
      
      const rRes = await api.get(`/topics/${topicId}/resources`);
      setResources(rRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (!resTitle || !resUrl) return;
    setAdding(true);
    try {
      await api.post(`/topics/${topicId}/resources`, { title: resTitle, resource_type: resType, url_or_path: resUrl });
      setResTitle(''); setResUrl('');
      fetchTopicData();
    } catch (err) { console.error(err); } finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete this resource?")) return;
    try {
      await api.delete(`/resources/${id}`);
      fetchTopicData();
    } catch (err) { console.error(err); }
  };

  const triggerAI = async (endpoint, setter) => {
    setAiLoading(true);
    try {
      const res = await api.post(`/ai/${endpoint}/${topicId}`);
      setter(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "AI Generation failed. Ensure you have resources with text content.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-semibold flex items-center justify-center gap-2"><Loader2 className="animate-spin" /> Loading Study Area...</div>;
  if (!topic) return <div className="p-8 text-center text-red-500">Topic not found.</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <button onClick={() => navigate('/student/planner')} className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition font-medium text-sm">
        <ArrowLeft size={16} /> Back to Planner
      </button>

      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          {topic.name} 
          {topic.is_completed && <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full uppercase font-bold tracking-wider align-middle">Completed</span>}
        </h1>
        <p className="text-slate-500 mt-1">Add resources and use AI tools to master this topic.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Resources */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><LinkIcon className="text-slate-400" size={20} /> Add Resource</h2>
            <form onSubmit={handleAddResource} className="flex flex-col sm:flex-row gap-3">
               <input 
                 type="text" placeholder="Title..." className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-primary-500 outline-none text-sm font-medium focus:bg-white"
                 value={resTitle} onChange={(e) => setResTitle(e.target.value)} required
               />
               <select className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-primary-500 outline-none text-sm font-medium focus:bg-white cursor-pointer"
                 value={resType} onChange={(e) => setResType(e.target.value)}>
                 <option value="youtube">YouTube</option>
                 <option value="website">Website URL</option>
                 <option value="pdf" disabled>PDF (Use admin upload)</option>
               </select>
               <input 
                 type="url" placeholder="URL..." className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-primary-500 outline-none text-sm font-medium focus:bg-white"
                 value={resUrl} onChange={(e) => setResUrl(e.target.value)} required
               />
               <button type="submit" disabled={adding} className="bg-slate-900 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-slate-800 transition flex items-center justify-center">
                 {adding ? <Loader2 size={18} className="animate-spin" /> : 'Save'}
               </button>
            </form>
          </div>

          <div className="space-y-6">
            {resources.map(res => (
              <div key={res.id} className="glass-panel p-6 rounded-2xl relative group border border-slate-100">
                <button onClick={() => handleDelete(res.id)} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100 bg-white shadow-sm rounded-full p-1 border border-slate-100">X</button>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-xl ${res.resource_type === 'youtube' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                    {res.resource_type === 'youtube' ? <Youtube size={20} /> : <Globe size={20} />}
                  </div>
                  <h3 className="font-bold text-lg text-slate-800">{res.title}</h3>
                </div>
                
                {res.resource_type === 'youtube' ? (
                  <VideoPlayer url={res.url_or_path} />
                ) : (
                  <a href={res.url_or_path} target="_blank" rel="noopener noreferrer" className="text-primary-600 font-semibold hover:underline block p-4 bg-primary-50 rounded-xl border border-primary-100 flex items-center justify-between group/link">
                    <span>{res.url_or_path}</span>
                    <span className="text-primary-400 group-hover/link:translate-x-1 transition-transform">→</span>
                  </a>
                )}
              </div>
            ))}
            {resources.length === 0 && (
              <div className="text-center p-12 glass-panel rounded-2xl border border-dashed border-slate-200 flex flex-col items-center">
                <FileText size={48} className="text-slate-200 mb-4" />
                <p className="text-slate-500 font-medium">No resources added. Add a YouTube video or article to study.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Tools */}
        <div className="space-y-6 relative">
          {aiLoading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center rounded-2xl font-bold text-indigo-600 gap-3">
              <Loader2 className="animate-spin" size={32} />
              <p className="drop-shadow-sm bg-white/80 px-4 py-1 rounded-full shadow-sm">AI is thinking...</p>
            </div>
          )}

          <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-indigo-500">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-indigo-500" size={24} />
              <h2 className="text-xl font-bold text-slate-800">AI Superpowers</h2>
            </div>
            <p className="text-sm text-slate-500 mb-6 font-medium">Extract insights from your resources instantly. Works best with YouTube transcripts or URLs.</p>
            
            <div className="space-y-3">
              <button 
                onClick={() => triggerAI('summarize', setSummary)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 transition font-bold group"
              >
                <div className="flex items-center gap-3"><FileText size={18} /> Bullet Summary</div>
                <ChevronRight size={18} className="text-indigo-300 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => triggerAI('practice', setPractice)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 transition font-bold group"
              >
                <div className="flex items-center gap-3"><Brain size={18} /> Practice Questions</div>
                <ChevronRight size={18} className="text-emerald-300 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => triggerAI('generate-quiz', setQuiz)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-orange-100 bg-orange-50/50 hover:bg-orange-50 text-orange-700 transition font-bold group"
              >
                <div className="flex items-center gap-3"><Target size={18} /> AI Mini Quiz</div>
                <ChevronRight size={18} className="text-orange-300 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* AI Outputs */}
          {summary && (
            <div className="glass-panel p-6 rounded-2xl shadow-lg border border-indigo-100">
               <h3 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2 mb-4 flex items-center gap-2">
                 <FileText size={16} /> Revision Notes
               </h3>
               <ul className="space-y-3">
                 {summary.summary?.map((pt, i) => (
                   <li key={i} className="flex gap-3 text-sm text-slate-700"><span className="text-indigo-500 font-bold">•</span><span>{pt}</span></li>
                 ))}
               </ul>
            </div>
          )}

          {practice && (
            <div className="glass-panel p-6 rounded-2xl shadow-lg border border-emerald-100">
               <h3 className="font-bold text-emerald-900 border-b border-emerald-100 pb-2 mb-4 flex items-center gap-2">
                 <Brain size={16} /> Open-Ended Practice
               </h3>
               <div className="space-y-5">
                 {practice.map((q, i) => (
                   <div key={i} className="bg-white p-4 rounded-xl border border-slate-100">
                     <p className="font-bold text-slate-800 text-sm mb-2 text-justify">Q{i+1}: {q.question}</p>
                     <p className="text-xs text-emerald-600 bg-emerald-50 p-2 rounded-lg italic">💡 Hint: {q.hint}</p>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {quiz && (
             <div className="glass-panel p-6 rounded-2xl shadow-lg border border-orange-100">
               <h3 className="font-bold text-orange-900 border-b border-orange-100 pb-2 mb-4 flex items-center gap-2">
                 <Target size={16} /> Mini MCQ Challenge
               </h3>
               <div className="space-y-6">
                 {quiz.map((q, i) => (
                   <div key={i}>
                     <p className="font-bold text-sm text-slate-800 mb-3">{i+1}. {q.question}</p>
                     <div className="space-y-2">
                       {q.options?.map((opt, j) => (
                         <div key={j} className="text-xs p-2 rounded-lg bg-white border border-slate-200">
                           {opt}
                           {opt === q.correct_answer && <span className="ml-2 text-emerald-500 font-bold">(Answer)</span>}
                         </div>
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
             </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default ResourceManager;
