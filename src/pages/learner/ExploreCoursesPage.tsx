import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { Course, CourseSourceInfo } from '../../types';
import { isValidHttpUrl, OFFICIAL_IGOT_PORTAL_URL } from '../../utils/urlValidator';
import { navigateCourseSafely } from '../../utils/courseNavigation';
import {
  Compass,
  Search,
  Filter,
  ExternalLink,
  Clock,
  Award,
  Sparkles,
  Layers,
  BookOpen,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const ExploreCoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [sourceInfo, setSourceInfo] = useState<CourseSourceInfo | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await courseAPI.getCourses({
        category: category !== 'All' ? category : undefined,
        search: search.trim() ? search.trim() : undefined,
      });
      if (res.data.success) {
        setCourses(res.data.courses);
        if (res.data.sourceInfo) {
          setSourceInfo(res.data.sourceInfo);
        }
      }
    } catch (err) {
      console.error('Failed to load courses', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCourses();
  };

  const categories = ['All', 'Statistical Competencies', 'Technical Competencies', 'Digital Governance', 'Behavioral and Managerial Skills'];

  const filtered = courses.filter(c => {
    const level = c.level || c.difficulty;
    if (difficulty !== 'All' && level !== difficulty) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 mb-2">
          <Layers className="w-3.5 h-3.5" />
          <span>Karmayogi Bharat & MoSPI NSSTA Learning Ecosystem</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Explore Accredited Training Courses</h2>
        <p className="text-xs text-slate-500 mt-1">
          Accredited civil service statistical training curriculum integrated with iGOT Karmayogi Bharat
        </p>
      </div>

      {/* Fallback Notice or Integration Status Banner */}
      {sourceInfo?.isFallback ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Live catalogue is temporarily unavailable. Showing relevant prototype courses.</p>
            <p className="text-amber-800/90 text-[11px]">
              The system automatically transitioned to the high-fidelity MoSPI prototype catalogue to maintain seamless capacity evaluation.
            </p>
          </div>
        </div>
      ) : sourceInfo?.isLive ? (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-bold">Connected to iGOT Karmayogi Bharat Live API</span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">Live Catalogue</span>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Curated Prototype Catalogue • Aligned for iGOT Karmayogi Integration</span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold">Demo Catalogue</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by topic, skill (e.g. Sampling, Python, SNA 2008, DPDP)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              Search
            </button>
          </div>
        </form>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Catalog Grid */}
      {loading ? (
        <div className="p-12 text-center">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500 mt-3">Fetching courses from learning catalogue...</p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(course => {
            const courseId = course._id || course.id || course.courseId;
            const isVerifiedExternal = Boolean(course.isExternal && course.externalUrl && isValidHttpUrl(course.externalUrl));
            const isLive = course.source === 'iGOT Karmayogi';

            return (
              <div
                key={courseId}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between p-5 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                      {course.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {course.level || course.difficulty || 'Intermediate'}
                      </span>
                    </div>
                  </div>

                  {/* Title linking to course details */}
                  <h3
                    onClick={() => navigate(`/courses/${courseId}`)}
                    className="text-base font-bold text-slate-900 leading-snug line-clamp-2 cursor-pointer hover:text-blue-600 transition-colors"
                  >
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-3 mt-2 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                    <div className="flex justify-between">
                      <span>Provider:</span>
                      <strong className="text-slate-800 line-clamp-1">{course.provider}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <strong className="text-slate-800">⏱️ {course.duration}</strong>
                    </div>
                  </div>

                  {/* Skills / Competency Tags */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {course.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 space-y-2.5">
                  {/* Source Attribution */}
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-slate-400">
                      {isLive ? 'Source: iGOT Karmayogi' : 'Source: Prototype Catalogue'}
                    </span>
                    <span className="font-bold text-emerald-600">Free Government Access</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => navigate(`/courses/${courseId}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                    >
                      <span>View Details</span>
                    </button>

                    {isVerifiedExternal ? (
                      <a
                        href={course.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold border border-blue-200 transition-colors"
                      >
                        <span>iGOT Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <a
                        href={OFFICIAL_IGOT_PORTAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold border border-blue-200 transition-colors"
                      >
                        <span>Explore iGOT</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
          <p className="text-sm font-semibold text-slate-700">No courses match your active criteria.</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setDifficulty('All');
            }}
            className="mt-3 text-xs font-bold text-blue-600 hover:underline"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};
