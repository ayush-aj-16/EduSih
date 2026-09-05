import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { competencyAPI } from '../../services/api';
import { CompetencyLevelBadge } from '../../components/common/Badge';
import { Target, Plus, Check, Edit2, X, Sparkles, Filter } from 'lucide-react';

export const MyCompetencies: React.FC = () => {
  const { user, reloadProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('All');
  const [editingSkill, setEditingSkill] = useState<{ skillName: string; level: number; category: string } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({ skillName: '', category: 'Statistical', level: 50 });
  const [saving, setSaving] = useState(false);

  const categories = ['All', 'Statistical', 'Technical', 'Governance', 'Behavioral'];

  const competencies = user?.competencies || [];

  const filteredCompetencies =
    activeTab === 'All'
      ? competencies
      : competencies.filter(c => c.category.toLowerCase().includes(activeTab.toLowerCase()));

  const handleUpdateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;

    setSaving(true);
    try {
      await competencyAPI.addCompetency({
        skillName: editingSkill.skillName,
        category: editingSkill.category,
        level: Number(editingSkill.level),
      });
      await reloadProfile();
      setEditingSkill(null);
    } catch (err) {
      console.error('Failed to update skill', err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.skillName.trim()) return;

    setSaving(true);
    try {
      await competencyAPI.addCompetency({
        skillName: newSkill.skillName.trim(),
        category: newSkill.category,
        level: Number(newSkill.level),
      });
      await reloadProfile();
      setShowAddModal(false);
      setNewSkill({ skillName: '', category: 'Statistical', level: 50 });
    } catch (err) {
      console.error('Failed to add skill', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Competency Portfolio</h2>
          <p className="text-xs text-slate-500 mt-1">
            Standardized against MoSPI Official Statistical Cadre and Karmayogi Bharat competency dictionaries
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Competency</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === cat
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {cat === 'All' ? 'All Competencies' : `${cat} Skills`}
          </button>
        ))}
      </div>

      {/* Competencies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCompetencies.map((comp, idx) => {
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-sm transition-all space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{comp.skillName}</h3>
                    <CompetencyLevelBadge level={comp.levelLabel || comp.level} />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{comp.category} Domain</p>
                </div>
                <button
                  onClick={() => setEditingSkill({ skillName: comp.skillName, level: comp.level, category: comp.category })}
                  className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-50 transition-colors"
                  title="Update level"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Mastery Level</span>
                  <span className="text-blue-600 font-bold">{comp.level}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      comp.level >= 80 ? 'bg-purple-600' : comp.level >= 60 ? 'bg-blue-600' : comp.level >= 40 ? 'bg-sky-500' : 'bg-slate-400'
                    }`}
                    style={{ width: `${comp.level}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Skill Modal */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Update Competency Level</h3>
              <button onClick={() => setEditingSkill(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSkill} className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Competency</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{editingSkill.skillName}</p>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Proficiency Percentage</span>
                  <span className="text-blue-600 font-bold">{editingSkill.level}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={editingSkill.level}
                  onChange={e => setEditingSkill({ ...editingSkill, level: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>Beginner (10-40%)</span>
                  <span>Intermediate (45-64%)</span>
                  <span>Advanced (65-84%)</span>
                  <span>Expert (85-100%)</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSkill(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Skill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Custom Competency</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Skill / Competency Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Econometric Forecasting with R"
                  value={newSkill.skillName}
                  onChange={e => setNewSkill({ ...newSkill, skillName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Domain Category
                </label>
                <select
                  value={newSkill.category}
                  onChange={e => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="Statistical">Statistical Competency</option>
                  <option value="Technical">Technical (Python / SQL / R)</option>
                  <option value="Governance">Digital Governance & Security</option>
                  <option value="Behavioral">Behavioral & Leadership</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Initial Proficiency Level</span>
                  <span className="text-blue-600 font-bold">{newSkill.level}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={newSkill.level}
                  onChange={e => setNewSkill({ ...newSkill, level: Number(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
                >
                  {saving ? 'Adding...' : 'Add Competency'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
