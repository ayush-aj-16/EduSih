import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { learningPathAPI } from '../../services/api';
import { LearningPath, Course } from '../../types';
import { isValidHttpUrl, OFFICIAL_IGOT_PORTAL_URL } from '../../utils/urlValidator';
import {
  Route,
  Sparkles,
  RefreshCw,
  CheckCircle,
  Clock,
  ExternalLink,
  BookOpen,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';

export const PersonalizedLearningPathPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [goal, setGoal] = useState('Senior Statistical Cadre Mastery & Data Engineering');

  const fetchPath = async () => {
    setLoading(true);
    try {
      const res = await learningPathAPI.getLearningPath();
      if (res.data.success) {
        setLearningPath(res.data.learningPath);
      }
    } catch (err) {
      console.error('Failed to load learning path', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await learningPathAPI.generateLearningPath({
        goal,
        targetRole: user?.designation || 'Senior Statistical Officer',
      });
      if (res.data.success) {
        setLearningPath(res.data.learningPath);
      }
    } catch (err) {
      console.error('Failed to regenerate learning path', err);
    } finally {
      setRegenerating(false);
    }
  };

  useEffect(() => {
    fetchPath();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 mb-2">
            <Route className="w-3.5 h-3.5" />
            <span>AI Guided Competency Trajectory</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Personalized Learning Roadmap</h2>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic curriculum mapped to official iGOT Karmayogi modules and MoSPI statistical mandates
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
            <span>{regenerating ? 'Regenerating with Gemini AI...' : 'Regenerate Path with AI'}</span>
          </button>
        </div>
      </div>

      {/* Goal & Milestone Overview Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Curated Path Objective</span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">{learningPath?.goal || goal}</h3>
            <p className="text-xs text-slate-500 mt-1">
              Aligned with target cadre: <strong>{user?.designation || 'Senior Statistical Cadre'}</strong>
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Progress</span>
            <p className="text-2xl font-black text-blue-600 mt-0.5">{learningPath?.progress || 35}%</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-600 to-indigo-600 h-3 rounded-full transition-all duration-700"
            style={{ width: `${learningPath?.progress || 35}%` }}
          ></div>
        </div>
      </div>

      {/* Phases Timeline */}
      {learningPath?.phases && (
        <div className="space-y-6">
          {learningPath.phases.map((phase, idx) => {
            const phaseColors = [
              { badge: 'bg-blue-50 text-blue-700 border-blue-200', numBg: 'bg-blue-600' },
              { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', numBg: 'bg-indigo-600' },
              { badge: 'bg-purple-50 text-purple-700 border-purple-200', numBg: 'bg-purple-600' },
            ][idx % 3];

            return (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                {/* Phase Title Bar */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${phaseColors.numBg} text-white flex items-center justify-center font-bold text-sm shadow-xs`}>
                      0{phase.phaseNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{phase.name}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${phaseColors.badge}`}>
                          Phase {phase.phaseNumber}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{phase.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">{phase.courses.length} Courses</span>
                </div>

                {/* Courses Grid inside Phase */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {phase.courses.map((course: Course) => {
                    const courseId = course._id || course.id || course.courseId;
                    const isVerifiedExternal = Boolean(course.isExternal && course.externalUrl && isValidHttpUrl(course.externalUrl));
                    const isLive = course.source === 'iGOT Karmayogi';

                    return (
                      <div
                        key={courseId}
                        className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:shadow-sm transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100/60 text-blue-800">
                              {course.category}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              ⏱️ {course.duration}
                            </span>
                          </div>

                          <h4
                            onClick={() => navigate(`/courses/${courseId}`)}
                            className="text-sm font-bold text-slate-900 line-clamp-1 cursor-pointer hover:text-blue-600 transition-colors"
                          >
                            {course.title}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">{course.description}</p>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {course.skills.map((skill, sIdx) => (
                              <span key={sIdx} className="text-[10px] font-medium bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200/60 space-y-2">
                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                            <span>{isLive ? 'Source: iGOT Karmayogi' : 'Source: Prototype Catalogue'}</span>
                            <span className="truncate">🏛️ {course.provider}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => navigate(`/courses/${courseId}`)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-blue-600"
                            >
                              <span>View Details</span>
                            </button>

                            {isVerifiedExternal ? (
                              <a
                                href={course.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                              >
                                <span>Open in iGOT</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <a
                                href={OFFICIAL_IGOT_PORTAL_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                              >
                                <span>Explore iGOT</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
