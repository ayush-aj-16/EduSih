import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../../services/api';
import { QuizAttempt } from '../../types';
import {
  FileCheck2,
  Calendar,
  Award,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export const AssessmentsHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizAPI.getAttemptsHistory().then(res => {
      if (res.data.success) {
        setAttempts(res.data.attempts);
      }
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Assessment History & Records</h2>
          <p className="text-xs text-slate-500 mt-1">
            Historical log of competency tests, MCQ scores, and diagnostic evaluations
          </p>
        </div>
        <button
          onClick={() => navigate('/learner/quiz-generator')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs self-start sm:self-auto"
        >
          <span>Take New Assessment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500">Loading attempts...</div>
      ) : attempts.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {attempts.map(att => (
            <div key={att._id} className="p-6 hover:bg-slate-50/70 transition-colors space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{att.quizTitle}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(att.completedAt).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span>{att.totalQuestions} Questions Evaluated</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Score</p>
                    <p className="text-lg font-extrabold text-slate-800">
                      {att.score} / {att.totalQuestions}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-xl text-sm font-black border ${
                      att.percentage >= 75
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : att.percentage >= 50
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {att.percentage}%
                  </span>
                </div>
              </div>

              {att.recommendations?.length > 0 && (
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900">
                  <span className="font-bold">Remediation: </span>
                  {att.recommendations[0]}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500">No previous assessments found.</p>
          <button
            onClick={() => navigate('/learner/quiz-generator')}
            className="mt-3 text-xs font-bold text-blue-600 hover:underline"
          >
            Generate and take your first assessment
          </button>
        </div>
      )}
    </div>
  );
};
