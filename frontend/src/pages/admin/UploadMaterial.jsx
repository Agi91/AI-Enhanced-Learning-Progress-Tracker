import React, { useState } from 'react';
import api from '../../api/axios';
import { UploadCloud, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UploadMaterial = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    try {
      await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Upload successful!');
      navigate('/admin/overview'); // or ManageContent
    } catch (err) {
      console.error(err);
      alert('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Upload Learning Material</h1>
        <p className="text-slate-500 mt-1">Upload PDFs or Docs to auto-extract text and generate quizzes.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl">
        <form onSubmit={handleUpload} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">Material Title</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition" 
              placeholder="e.g. Chapter 1: Introduction to Physics"
            />
          </div>

          <div>
             <label className="block text-sm font-bold text-slate-300 mb-2">File (PDF, PPTX, DOCX)</label>
             <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-800 border-dashed rounded-xl cursor-pointer bg-slate-950 hover:bg-slate-900/50 transition">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud className="w-10 h-10 mb-3 text-indigo-500" />
                  <p className="mb-2 text-sm text-slate-400"><span className="font-bold text-indigo-400">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-slate-500">PDF, PPTX, DOCX (Max 16MB)</p>
                  {file && <p className="mt-4 text-sm font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">{file.name}</p>}
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".pdf,.pptx,.ppt,.docx,.doc"
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                />
             </label>
          </div>

          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-3 text-indigo-300 text-sm font-medium">
            <Sparkles className="shrink-0 text-indigo-400" />
            <p>After uploading, AI will analyze the document and automatically extract the text. You can then generate an assessment from the Manage Content view.</p>
          </div>

          <button 
            type="submit" 
            disabled={uploading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
          >
            {uploading ? <><Loader2 className="animate-spin" /> Processing File...</> : 'Upload Material'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadMaterial;
