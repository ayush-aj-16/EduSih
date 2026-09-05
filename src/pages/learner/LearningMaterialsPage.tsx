import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { materialAPI } from '../../services/api';
import { LearningMaterial } from '../../types';
import {
  FolderArchive,
  UploadCloud,
  FileText,
  BrainCircuit,
  Trash2,
  CheckCircle2,
  Eye,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';

export const LearningMaterialsPage: React.FC = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<{ material: LearningMaterial; chunks: any[] } | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick text input upload form
  const [showManualUpload, setShowManualUpload] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualText, setManualText] = useState('');

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await materialAPI.getMaterials();
      if (res.data.success) {
        setMaterials(res.data.materials);
      }
    } catch (err) {
      console.error('Failed to load materials', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ''));

    try {
      const res = await materialAPI.uploadMaterial(formData);
      if (res.data.success) {
        await fetchMaterials();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process document.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualText.trim()) return;

    setUploading(true);
    setError(null);

    try {
      const res = await materialAPI.uploadTextMaterial({
        title: manualTitle.trim(),
        textContent: manualText.trim(),
        fileName: `${manualTitle.toLowerCase().replace(/\s+/g, '_')}.txt`,
      });
      if (res.data.success) {
        setShowManualUpload(false);
        setManualTitle('');
        setManualText('');
        await fetchMaterials();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save study material.');
    } finally {
      setUploading(false);
    }
  };

  const inspectMaterial = async (id: string) => {
    setInspecting(true);
    try {
      const res = await materialAPI.getMaterialById(id);
      if (res.data.success) {
        setSelectedMaterial(res.data);
      }
    } catch (err) {
      console.error('Failed to inspect document', err);
    } finally {
      setInspecting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this learning document?')) return;
    try {
      await materialAPI.deleteMaterial(id);
      await fetchMaterials();
      if (selectedMaterial?.material._id === id) {
        setSelectedMaterial(null);
      }
    } catch (err) {
      console.error('Failed to delete material', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>RAG Document Store & Vector Indexing</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Learning Materials & Manuals</h2>
          <p className="text-xs text-slate-500 mt-1">
            Upload official manuals and circulars. Documents are parsed, semantically chunked, and vector-embedded for RAG quizzes and AI chat.
          </p>
        </div>

        <button
          onClick={() => setShowManualUpload(!showManualUpload)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs self-start sm:self-auto"
        >
          <span>{showManualUpload ? 'Hide Text Input' : '+ Paste Text / Manual'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Zone */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* File Drag and Drop Box */}
        <div className="md:col-span-2 bg-white rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 p-8 text-center transition-all">
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <UploadCloud className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Upload Learning Document</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Supports <strong>PDF, DOCX, TXT, PPT</strong> (Up to 20MB). Documents are automatically processed through our RAG vector pipeline for MCQ synthesis.
            </p>

            <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-all shadow-xs">
              <span>{uploading ? 'Parsing & Embedding...' : 'Select File from Device'}</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.docx,.doc,.txt,.ppt,.pptx"
                disabled={uploading}
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>

        {/* Pipeline Architecture Note */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>RAG Vector Architecture</span>
            </div>
            <h4 className="text-sm font-bold">Smart Chunking & Embeddings</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Uploaded statistical manuals are cleaned and split into 350-word chunks with 50-word sliding overlap, indexed via MongoDB Vector Search / Cosine Similarity.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800 text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Ready for Grounded MCQ Generation</span>
          </div>
        </div>
      </div>

      {/* Manual Paste Text Drawer */}
      {showManualUpload && (
        <form onSubmit={handleManualSubmit} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Directly Paste MoSPI Circular or Guidelines</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Document / Circular Title *
            </label>
            <input
              type="text"
              required
              value={manualTitle}
              onChange={e => setManualTitle(e.target.value)}
              placeholder="e.g. Periodic Labour Force Survey (PLFS) Enumeration Protocols 2026"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Manual Content (Text) *
            </label>
            <textarea
              required
              rows={6}
              value={manualText}
              onChange={e => setManualText(e.target.value)}
              placeholder="Paste statistical guidelines, sampling instructions, definition of enterprise, or policy notes here..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowManualUpload(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              {uploading ? 'Processing...' : 'Embed & Index Document'}
            </button>
          </div>
        </form>
      )}

      {/* Materials List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Indexed Statistical Documents ({materials.length})</h3>
          <span className="text-xs text-slate-500">Vector Embeddings Active</span>
        </div>

        {materials.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {materials.map(mat => (
              <div key={mat._id} className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{mat.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                      <span>📄 {mat.fileName}</span>
                      <span>•</span>
                      <span>🧩 <strong>{mat.chunksCount || 1}</strong> semantic chunks</span>
                      <span>•</span>
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {mat.processingStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => inspectMaterial(mat._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect Chunks</span>
                  </button>

                  <button
                    onClick={() => navigate(`/learner/quiz-generator?materialId=${mat._id}&materialTitle=${encodeURIComponent(mat.title)}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs"
                  >
                    <BrainCircuit className="w-3.5 h-3.5" />
                    <span>Generate Quiz</span>
                  </button>

                  <button
                    onClick={() => handleDelete(mat._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">
            No learning materials indexed yet. Upload a document to activate RAG quiz generation.
          </div>
        )}
      </div>

      {/* Chunk Inspector Modal */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedMaterial.material.title}</h3>
                <p className="text-xs text-slate-500">RAG Semantic Chunk Inspector ({selectedMaterial.chunks.length} chunks generated)</p>
              </div>
              <button
                onClick={() => setSelectedMaterial(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {selectedMaterial.chunks.map((chunk, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 border-b border-slate-200 pb-1.5">
                    <span>Chunk #{idx + 1}</span>
                    <span>~{chunk.metadata?.wordCount || 100} words</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed font-mono whitespace-pre-wrap">{chunk.content}</p>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedMaterial(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
