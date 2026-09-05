import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { Course } from '../../types';
import { isValidHttpUrl, OFFICIAL_IGOT_PORTAL_URL } from '../../utils/urlValidator';
import {
  BookOpen,
  Clock,
  Award,
  Layers,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Compass,
  Sparkles,
  Building2,
  Users,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export const CourseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundFallback, setNotFoundFallback] = useState(false);

  useEffect(() => {
    async function loadCourse() {
      if (!id || id === 'unknown' || id === 'undefined') {
        setNotFoundFallback(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setNotFoundFallback(false);

      try {
        const res = await courseAPI.getCourseById(id);
        if (res.data.success && res.data.course) {
          setCourse(res.data.course);
        } else {
          setNotFoundFallback(true);
        }
      } catch (err) {
        setNotFoundFallback(true);
      } finally {
        setLoading(false);
      }
    }

    loadCourse();
  }, [id]);

  // Fallback Screen for missing / invalid course IDs
  if (notFoundFallback) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
            <Compass className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Direct Course Access Unavailable
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Direct course access is currently unavailable. You can explore this topic through the iGOT Karmayogi learning catalogue.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Course record is not available in local catalogue or awaiting external sync.</span>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={OFFICIAL_IGOT_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Explore on iGOT Karmayogi Catalogue</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={() => navigate('/learner/courses')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Local Catalogue</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-4 font-medium">Loading course intelligence details...</p>
      </div>
    );
  }

  if (!course) return null;

  const isVerifiedExternal = Boolean(course.isExternal && course.externalUrl && isValidHttpUrl(course.externalUrl));
  const isLiveIGOT = course.source === 'iGOT Karmayogi';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Courses</span>
        </button>

        {/* Source Badge */}
        <div className="flex items-center gap-2">
          {isLiveIGOT ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Source: iGOT Karmayogi (LIVE)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 text-xs font-bold border border-indigo-200">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Source: Prototype Catalogue (DEMO)</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Course Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {course.category}
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
              {course.level || course.difficulty || 'Intermediate'}
            </span>
            {course.matchScore && (
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{course.matchScore}% Competency Match</span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
            {course.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
            {course.description}
          </p>
        </div>

        {/* Course Attributes Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Provider</span>
            </span>
            <p className="font-bold text-slate-800 line-clamp-1">{course.provider}</p>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Duration</span>
            </span>
            <p className="font-bold text-slate-800">{course.duration}</p>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-slate-400" />
              <span>Accreditation</span>
            </span>
            <p className="font-bold text-slate-800">MoSPI / Karmayogi</p>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>Learners Enrolled</span>
            </span>
            <p className="font-bold text-slate-800">{course.enrolledCount?.toLocaleString() || '1,200+'}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {isVerifiedExternal ? (
            <a
              href={course.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Open on iGOT Karmayogi</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <a
              href={OFFICIAL_IGOT_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              <span>Explore Similar Courses on iGOT Karmayogi</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          <button
            onClick={() => navigate('/learner/learning-path')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
          >
            <Compass className="w-4 h-4 text-slate-600" />
            <span>Add to My Learning Path</span>
          </button>
        </div>
      </div>

      {/* Grid: Learning Objectives & Competency Mapping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Learning Objectives */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Learning Objectives</h3>
          </div>

          <div className="space-y-3">
            {(course.learningObjectives && course.learningObjectives.length > 0
              ? course.learningObjectives
              : [
                  'Understand modern theoretical frameworks and civil service standards',
                  'Acquire practical problem-solving competency for official statistical operations',
                  'Implement robust quality control and regulatory compliance guidelines',
                  'Synthesize findings into high-impact administrative and policy recommendations'
                ]
            ).map((obj, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-700 leading-relaxed">{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Competency & Skill Mapping */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Competency Mapping</h3>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-slate-500">Target Competency Tags</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(course.competencyTags && course.competencyTags.length > 0
                  ? course.competencyTags
                  : course.skills
                ).map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-800 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500">Associated Technical Skills</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {course.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {course.matchReason && (
              <div className="mt-3 p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-blue-800">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Recommendation Rationale</span>
                </div>
                <p className="text-xs text-blue-800/90 leading-relaxed">{course.matchReason}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
