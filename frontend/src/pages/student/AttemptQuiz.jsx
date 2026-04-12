import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Loader2, AlertCircle } from 'lucide-react';

const AttemptQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get('/quizzes');
        const match = res.data.find(q => q.id.toString() === id);
        setQuiz(match);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleSelect = (qIdx, value) => {
    setAnswers({ ...answers, [qIdx]: value });
  };

  const handleSubmit = async () => {
    if(!window.confirm("Submit your quiz answers?")) return;
    setSubmitting(true);
    
    // Format answers
    const formatted = quiz.questions.map((q, idx) => ({
      question: q.question,
      type: q.type,
      submitted_answer: answers[idx] || ""
    }));

    try {
      const res = await api.post(`/quizzes/${id}/attempt`, { answers: formatted });
      // Pass results to Results page via react-router state
      navigate('/student/results', { state: { result: res.data } });
    } catch (err) {
      console.error(err);
      alert("Failed to submit.");
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-indigo-500" size={32} /></div>;
  if (!quiz) return <div className="p-8 text-center text-red-500">Quiz not found</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in pb-12">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-4 z-20">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Official Assessment</h1>
            <p className="text-sm text-slate-500 mt-1">Answer all {quiz.questions.length} questions to complete the quiz.</p>
          </div>
          <button 
            onClick={handleSubmit} 
            disabled={submitting}
            className="premium-gradient text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center min-w-[140px] shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {submitting ? <Loader2 className="animate-spin" /> : 'Submit Quiz'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {quiz.questions.map((q, idx) => (
          <div key={idx} className="glass-panel p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-lg border border-indigo-100">
                {idx + 1}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-slate-800 mb-6 leading-relaxed">{q.question}</h3>
                
                {q.type === 'mcq' && (
                  <div className="space-y-3">
                    {q.options?.map((opt, oIdx) => (
                      <label key={oIdx} className={`block p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${answers[idx] === opt ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-white hover:border-indigo-200'}`}>
                        <input type="radio" className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 cursor-pointer" name={`q_${idx}`} value={opt} checked={answers[idx] === opt} onChange={() => handleSelect(idx, opt)} />
                        <span className="font-medium text-slate-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'true_false' && (
                  <div className="flex gap-4">
                    {['True', 'False'].map((opt) => (
                      <label key={opt} className={`flex-1 p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${answers[idx] === opt ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 bg-white hover:border-indigo-200'}`}>
                        <input type="radio" className="sr-only" name={`q_${idx}`} value={opt} checked={answers[idx] === opt} onChange={() => handleSelect(idx, opt)} />
                        <span className={`font-bold ${answers[idx] === opt ? 'text-indigo-700' : 'text-slate-600'}`}>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'short_answer' && (
                  <textarea 
                    className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-0 outline-none text-slate-700 font-medium transition resize-none h-32"
                    placeholder="Type your answer here..."
                    value={answers[idx] || ''}
                    onChange={(e) => handleSelect(idx, e.target.value)}
                  ></textarea>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttemptQuiz;
