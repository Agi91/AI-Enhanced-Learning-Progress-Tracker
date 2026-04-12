import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Target, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { result } = location.state || {};

  if (!result) {
    return (
      <div className="p-8 text-center text-slate-500">
        No results available. 
        <button onClick={() => navigate('/student/dashboard')} className="block mx-auto mt-4 text-indigo-600 underline">Go Home</button>
      </div>
    );
  }

  const passed = result.percentage >= 50;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in pb-12">
      <div className={`p-8 md:p-12 rounded-3xl shadow-xl border text-center relative overflow-hidden ${passed ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
        <div className="absolute inset-0 bg-white/40 blur-xl"></div>
        <div className="relative z-10">
          <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-sm border-4 border-white ${passed ? 'bg-emerald-100 text-emerald-500' : 'bg-red-100 text-red-500'}`}>
            <Target size={48} />
          </div>
          <h1 className={`text-4xl font-extrabold mb-2 ${passed ? 'text-emerald-800' : 'text-red-800'}`}>
            {passed ? 'Great Job!' : 'Keep Practicing'}
          </h1>
          <p className="font-bold text-slate-600">You scored {result.score} out of {result.total_questions}</p>
          <div className="mt-6 text-6xl font-black text-slate-900 tracking-tight">{Math.round(result.percentage)}%</div>
          <p className="mt-4 font-semibold text-slate-400">+{result.score * 10} XP Earned</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Detailed Feedback</h2>
        <button onClick={() => navigate('/student/materials')} className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-800">
          <ArrowLeft size={18} /> Back to Materials
        </button>
      </div>

      <div className="space-y-4">
        {result.graded_answers.map((a, idx) => (
          <div key={idx} className={`p-6 rounded-2xl border ${a.is_correct ? 'bg-white border-emerald-200 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.1)]' : 'bg-white border-red-200 shadow-[0_4px_20px_-4px_rgba(239,68,68,0.1)]'}`}>
            <div className="flex gap-4 items-start">
              <div className={`mt-1 ${a.is_correct ? 'text-emerald-500' : 'text-red-500'}`}>
                {a.is_correct ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-800 text-lg mb-3">{a.question}</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Your Answer</div>
                    <div className={`font-semibold ${a.is_correct ? 'text-emerald-700' : 'text-red-700'}`}>{a.submitted_answer || <span className="italic text-slate-400">None</span>}</div>
                  </div>
                  {!a.is_correct && (
                    <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                      <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Correct Answer</div>
                      <div className="font-semibold text-emerald-800">{a.correct_answer || <span className="italic text-slate-400">Manually graded or open ended</span>}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Results;
