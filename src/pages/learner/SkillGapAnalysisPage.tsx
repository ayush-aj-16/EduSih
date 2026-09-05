import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { skillGapAPI } from '../../services/api';
import { SkillGapResult } from '../../types';
import { SkillGapBarChart } from '../../components/charts/SkillGapBarChart';
import { PriorityBadge } from '../../components/common/Badge';
import {
  GitPullRequest,
  RefreshCw,
  Target,
  Sparkles,
  ArrowRight,
  Compass,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
} from 'lucide-react';

export const SkillGapAnalysisPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [currentRole, setCurrentRole] = useState(user?.designation || 'Statistical Investigator Grade II');
  const [targetRole, setTargetRole] = useState('Senior Statistical Officer (SSO)');
  const [careerGoal, setCareerGoal] = useState('Lead National Accounts and Macroeconomic Data Pipelines');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<SkillGapResult | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await skillGapAPI.analyze({
        currentRole,
        targetRole,
        careerGoal,
      });
      if (res.data.success) {
        setAnalysis(res.data.analysis);
      }
    } catch (err) {
      console.error('Skill gap analysis error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, []);

  const rolesList = [
    'Statistical Investigator Grade II',
    'Statistical Investigator Grade I',
    'Senior Statistical Officer (SSO)',
    'Assistant Director (Data Analytics)',
    'Deputy Director (National Accounts)',
    'Director (Official Statistics)',
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 mb-2">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>MoSPI Official Cadre Benchmark Engine</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Intelligent Skill Gap Analysis</h2>
        <p className="text-xs text-slate-500 mt-1">
          Evaluate competency variances against target civil service positions and official statistical guidelines
        </p>
      </div>

      {/* Target Role & Career Goal Config Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Current Cadre Position
            </label>
            <select
              value={currentRole}
              onChange={e => setCurrentRole(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              {rolesList.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Target Promotion / Benchmark Role
            </label>
            <select
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-bold text-blue-700"
            >
              {rolesList.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Career Aspiration / Specialization
            </label>
            <input
              type="text"
              value={careerGoal}
              onChange={e => setCareerGoal(e.target.value)}
              placeholder="e.g. Lead National Accounts and Macroeconomic Data Pipelines"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Re-evaluating Cadre...' : 'Run Cadre Skill Gap Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Cadre Readiness Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">Target Cadre Alignment</p>
                <h3 className="text-3xl font-extrabold text-blue-700 mt-2">{analysis.overallScore}%</h3>
                <p className="text-xs text-blue-600/90 mt-1">
                  Overall match for <strong>{analysis.targetRole}</strong>
                </p>
              </div>
              <div className="mt-4 w-full bg-blue-200/60 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${analysis.overallScore}%` }}></div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">Identified Competency Gaps</p>
                <h3 className="text-3xl font-extrabold text-amber-700 mt-2">{analysis.gaps.length} Skills</h3>
                <p className="text-xs text-amber-800/90 mt-1">
                  {analysis.gaps.filter(g => g.priority === 'High').length} High Priority items identified
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <span className="text-[11px] font-bold text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded">
                  {analysis.gaps.filter(g => g.priority === 'High').length} Critical
                </span>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                  {analysis.gaps.filter(g => g.priority === 'Medium').length} Medium
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider">Mastered Cadre Skills</p>
                <h3 className="text-3xl font-extrabold text-emerald-700 mt-2">{analysis.strengths.length} Skills</h3>
                <p className="text-xs text-emerald-800/90 mt-1">
                  Meets or surpasses benchmark levels
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Ready for administrative evaluation</span>
              </div>
            </div>
          </div>

          {/* Bar Chart Comparison */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Current Level vs Cadre Benchmark</h3>
                <p className="text-xs text-slate-500">Visual comparison across your key technical & statistical skills</p>
              </div>
            </div>
            <SkillGapBarChart data={analysis.gaps} />
          </div>

          {/* Detailed Gaps Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Priority Competency Discrepancies</h3>
                <p className="text-xs text-slate-500">Breakdown of variances requiring capacity intervention</p>
              </div>
              <button
                onClick={() => navigate('/learner/learning-path')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow-xs"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Generate Learning Roadmap</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {analysis.gaps.map((gap, idx) => (
                <div key={idx} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{gap.skillName}</span>
                        <PriorityBadge priority={gap.priority} />
                        <span className="text-[11px] text-slate-400 font-medium">{gap.category}</span>
                      </div>
                      <p className="text-xs text-slate-600 max-w-xl">{gap.description}</p>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right">
                        <p className="text-xs text-slate-400">Current / Required</p>
                        <p className="text-sm font-bold text-slate-800">
                          {gap.currentLevel}% <span className="text-slate-400">/</span> {gap.requiredLevel}%
                        </p>
                      </div>
                      <div className="w-20 text-center">
                        <span className="inline-block px-2 py-1 rounded bg-rose-50 text-rose-700 font-extrabold text-xs border border-rose-200">
                          -{gap.gap}% Gap
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white shadow-md space-y-4">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>SkillBot AI Actionable Recommendations</span>
            </div>
            <h3 className="text-lg font-bold">Personalized Strategic Development Guidance</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {analysis.recommendations.map((rec, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 text-xs leading-relaxed text-slate-200">
                  <span className="text-blue-400 font-bold block mb-1">Focus Area {idx + 1}:</span>
                  {rec}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
