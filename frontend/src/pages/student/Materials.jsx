import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { FileText, Play, CheckCircle } from 'lucide-react';

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const matRes = await api.get('/materials');
        // Fetch all quizzes to link material with its quiz route easily
        const quizRes = await api.get('/quizzes');
        
        // map quiz id to material
        const quizMap = {};
        quizRes.data.forEach(q => {
          quizMap[q.material_id] = q.id;
        });

        const combined = matRes.data.map(m => ({
          ...m,
          quiz_id: quizMap[m.id] || null
        }));

        setMaterials(combined);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  if (loading) return <div className="p-8 font-semibold text-slate-500">Loading admin materials...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-1">Study Materials</h1>
        <p className="text-slate-500">Access official materials uploaded by administrators and take official quizzes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {materials.map(mat => (
          <div key={mat.id} className="glass-panel p-6 rounded-2xl border border-slate-100 flex flex-col hover:-translate-y-1 transition duration-300 shadow-sm relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-slate-100 rounded-full group-hover:scale-150 transition duration-700 ease-out z-0"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm text-indigo-500">
                  <FileText size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-800 line-clamp-1">{mat.title}</h3>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{mat.file_type}</div>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                {mat.quiz_id ? (
                  <button 
                    onClick={() => navigate(`/student/quiz/${mat.quiz_id}`)}
                    className="flex-1 premium-gradient text-white font-bold py-2.5 rounded-xl shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                  >
                    <Play size={16} className="fill-current" /> Take Quiz
                  </button>
                ) : (
                  <div className="flex-1 bg-slate-100 text-slate-400 font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
                    No Quiz Available
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {materials.length === 0 && (
          <div className="col-span-full p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
            <FileText size={48} className="text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700">No Materials Yet</h3>
            <p className="text-slate-500 mt-1">Check back later when administrators upload new content.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Materials;
