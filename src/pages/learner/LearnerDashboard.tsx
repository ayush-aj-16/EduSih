import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../../components/common/StatCard';
import { CompetencyRadarChart } from '../../components/charts/CompetencyRadarChart';
import { LearningProgressChart } from '../../components/charts/LearningProgressChart';
import { CompetencyLevelBadge, PriorityBadge } from '../../components/common/Badge';
import { courseAPI, quizAPI, skillGapAPI } from '../../services/api';
import { Course, QuizAttempt, SkillGapResult } from '../../types';
import { isValidHttpUrl, OFFICIAL_IGOT_PORTAL_URL } from '../../utils/urlValidator';
import { navigateCourseSafely } from '../../utils/courseNavigation';
import {
  Award,
  Target,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  Sparkles,
  Play,
  CheckCircle2,
  BrainCircuit,
  ExternalLink,
} from 'lucide-react';

export const LearnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<QuizAttempt[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<SkillGapResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, attemptsRes, gapRes] = await Promise.all([
          courseAPI.getRecommended(),
          quizAPI.getAttemptsHistory(),
          skillGapAPI.analyze({}),
        ]);

        if (courseRes.data.success) {
          setRecommendedCourses(courseRes.data.recommendations.slice(0, 3));
        }
        if (attemptsRes.data.success) {
          setRecentAttempts(attemptsRes.data.attempts.slice(0, 3));
        }
        if (gapRes.data.success) {
          setGapAnalysis(gapRes.data.analysis);
        }
      } catch (err) {
        console.error('Error fetching dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const competencies = user?.competencies || [];
  const overallCompetencyScore =
    competencies.length > 0
      ? Math.round(competencies.reduce((acc, c) => acc + c.level, 0) / competencies.length)
      : 68;

  const topStrengths = [...competencies].sort((a, b) => b.level - a.level).slice(0, 4);
  const skillsToImprove = gapAnalysis?.gaps.slice(0, 4) || [
    { skillName: 'Python Microdata Pipelines', currentLevel: 45, requiredLevel: 80, gap: 35, priority: 'High' as const },
    { skillName: 'SQL Official Registries', currentLevel: 40, requiredLevel: 75, gap: 35, priority: 'High' as const },
    { skillName: 'National Accounts (SNA 2008)', currentLevel: 50, requiredLevel: 75, gap: 25, priority: 'Medium' as const },
    { skillName: 'DPDP Data Privacy Compliance', currentLevel: 45, requiredLevel: 70, gap: 25, priority: 'Medium' as const },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>Ministry of Statistics & Programme Implementation (MoSPI)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Statistical Officer'}!
          </h2>
          <p className="text-sm text-blue-100/90 leading-relaxed">
            Your competency benchmark is configured for <strong>{user?.designation || 'Statistical Officer'}</strong>. You have 3 priority learning modules recommended by iGOT Karmayogi to accelerate your career progression.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/learner/skill-gap')}
              className="px-4 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold transition-all shadow-xs"
            >
              View Skill Gap Report
            </button>
            <button
              onClick={() => navigate('/learner/quiz-generator')}
              className="px-4 py-2 rounded-xl bg-blue-600/60 hover:bg-blue-600 text-white text-xs font-bold transition-all border border-blue-400/40"
            >
              Generate AI Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Competency"
          value={`${overallCompetencyScore}%`}
          subtitle="Cadre readiness score"
          icon={Award}
          trend={{ value: '6% growth', isPositive: true }}
          colorScheme="blue"
        />
        <StatCard
          title="Skills Identified"
          value={competencies.length || 11}
          subtitle="Profile matrix indexed"
          icon={Target}
          trend={{ value: '4 Expert levels', isPositive: true }}
          colorScheme="emerald"
        />
        <StatCard
          title="Priority Skill Gaps"
          value={gapAnalysis?.gaps.filter(g => g.priority === 'High').length || 2}
          subtitle="Requires immediate focus"
          icon={AlertTriangle}
          trend={{ value: 'Down from 5', isPositive: true }}
          colorScheme="amber"
        />
        <StatCard
          title="Courses in Progress"
          value={3}
          subtitle="iGOT Karmayogi tracks"
          icon={BookOpen}
          trend={{ value: '2 near completion', isPositive: true }}
          colorScheme="indigo"
        />
      </div>

      {/* Primary Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Competency Radar Spectrum</h3>
              <p className="text-xs text-slate-500">Distribution across statistical, computational, and governance pillars</p>
            </div>
            <button
              onClick={() => navigate('/learner/competencies')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage Skills →
            </button>
          </div>
          <CompetencyRadarChart data={competencies} />
        </div>

        {/* Progress Timeline Chart */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Learning Readiness Growth</h3>
              <p className="text-xs text-slate-500">Trajectory over past 6 assessment iterations</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              On Track
            </span>
          </div>
          <LearningProgressChart />
        </div>
      </div>

      {/* Strengths & Gaps Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Strengths */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">Your Top Strengths</h3>
            </div>
            <span className="text-xs text-slate-500">Proven Competency</span>
          </div>
          <div className="space-y-3">
            {topStrengths.map((s, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-800">{s.skillName}</p>
                  <p className="text-xs text-slate-500">{s.category} Competency</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-sm font-bold text-emerald-700">{s.level}%</span>
                  </div>
                  <CompetencyLevelBadge level={s.levelLabel} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills to Improve */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">Priority Skills to Improve</h3>
            </div>
            <button
              onClick={() => navigate('/learner/skill-gap')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Detailed Gap Analysis →
            </button>
          </div>
          <div className="space-y-3">
            {skillsToImprove.map((g, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-800">{g.skillName}</p>
                  <p className="text-xs text-slate-500">
                    Current: <strong>{g.currentLevel}%</strong> • Required: <strong>{g.requiredLevel}%</strong>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-rose-600">-{g.gap}% Gap</span>
                  <PriorityBadge priority={g.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Learning Path / Continue Learning Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recommended Courses from iGOT Karmayogi</h3>
            <p className="text-xs text-slate-500">Curated modules matching your active competency variances</p>
          </div>
          <button
            onClick={() => navigate('/learner/courses')}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            <span>Explore All Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedCourses.map(course => {
            const courseId = course._id || course.id || course.courseId;
            const isVerifiedExternal = Boolean(course.isExternal && course.externalUrl && isValidHttpUrl(course.externalUrl));
            const isLive = course.source === 'iGOT Karmayogi';

            return (
              <div
                key={courseId}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {course.category}
                    </span>
                    {course.matchScore && (
                      <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {course.matchScore}% Match
                      </span>
                    )}
                  </div>
                  <h4
                    onClick={() => navigate(`/courses/${courseId}`)}
                    className="text-sm font-bold text-slate-900 line-clamp-2 mt-1 cursor-pointer hover:text-blue-600 transition-colors"
                  >
                    {course.title}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1.5">{course.description}</p>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                    <span>⏱️ {course.duration}</span>
                    <span>•</span>
                    <span className="truncate">🏛️ {course.provider}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                    <span>{isLive ? 'Source: iGOT Karmayogi' : 'Source: Prototype Catalogue'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => navigate(`/courses/${courseId}`)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <span>View Details</span>
                    </button>

                    {isVerifiedExternal ? (
                      <a
                        href={course.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-blue-600"
                      >
                        <span>iGOT Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <button
                        onClick={() => navigate('/learner/learning-path')}
                        className="text-xs text-slate-600 hover:text-slate-900 font-medium"
                      >
                        Add to Path
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Assessments Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Assessments & Evaluations</h3>
            <p className="text-xs text-slate-500">History of AI-generated MCQs and adaptive evaluations</p>
          </div>
          <button
            onClick={() => navigate('/learner/assessments')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Attempts →
          </button>
        </div>

        {recentAttempts.length > 0 ? (
          <div className="space-y-3">
            {recentAttempts.map(att => (
              <div
                key={att._id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{att.quizTitle}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Score: <strong>{att.score} / {att.totalQuestions}</strong> ({att.percentage}%) • Completed on{' '}
                    {new Date(att.completedAt).toLocaleDateString()}
                  </p>
                  {att.recommendations?.[0] && (
                    <p className="text-xs text-blue-700 mt-1 italic font-medium">
                      💡 {att.recommendations[0]}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      att.percentage >= 75
                        ? 'bg-emerald-100 text-emerald-800'
                        : att.percentage >= 50
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {att.percentage}%
                  </span>
                  <button
                    onClick={() => navigate('/learner/quiz-generator')}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    Retake / Generate New
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">No assessments taken yet.</p>
            <button
              onClick={() => navigate('/learner/quiz-generator')}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold"
            >
              Take Your First AI Assessment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
