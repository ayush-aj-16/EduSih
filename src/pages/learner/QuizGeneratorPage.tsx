import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { materialAPI, quizAPI } from '../../services/api';
import { Quiz, MCQQuestion, LearningMaterial, QuizAttempt } from '../../types';
import {
  BrainCircuit,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Award,
  AlertCircle,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';

export const QuizGeneratorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMatId = searchParams.get('materialId') || '';
  const initialMatTitle = searchParams.get('materialTitle') || '';

  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState(initialMatId);
  const [topic, setTopic] = useState('Survey Sampling Methodology & Multi-Stage Stratification');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);

  const [generating, setGenerating] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);

  // Active quiz session states
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizAttempt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 minutes timer

  useEffect(() => {
    materialAPI.getMaterials().then(res => {
      if (res.data.success) {
        setMaterials(res.data.materials);
      }
    });
  }, []);

  // Timer countdown while taking active quiz
  useEffect(() => {
    if (!activeQuiz || submitted) return;
    const interval = setInterval(() => {
      setTimerSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQuiz, submitted]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setSubmitted(false);
    setQuizResult(null);
    setSelectedAnswers({});
    setCurrentQIndex(0);
    setTimerSeconds(questionCount * 60);

    try {
      const res = await quizAPI.generateQuiz({
        topic: selectedMaterialId ? undefined : topic,
        sourceMaterialId: selectedMaterialId || undefined,
        difficulty,
        questionCount,
      });

      if (res.data.success && res.data.quiz) {
        setActiveQuiz(res.data.quiz);
      }
    } catch (err) {
      console.error('Quiz generation error', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);

    const answersPayload = activeQuiz.questions.map(q => ({
      questionId: q.id,
      selectedOption: selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1,
    }));

    try {
      const res = await quizAPI.submitQuiz(activeQuiz._id, { answers: answersPayload });
      if (res.data.success) {
        setQuizResult(res.data.result);
        setSubmitted(true);
      }
    } catch (err) {
      console.error('Failed to submit quiz', err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200 mb-2">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>AI Question Synthesis Engine (RAG)</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">AI MCQ & Assessment Generator</h2>
        <p className="text-xs text-slate-500 mt-1">
          Synthesize structured multiple choice evaluations directly from indexed MoSPI study materials or statistical topics
        </p>
      </div>

      {!activeQuiz ? (
        /* Configuration Form */
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs max-w-2xl space-y-6">
          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Generation Source
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <button
                  type="button"
                  onClick={() => setSelectedMaterialId('')}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    !selectedMaterialId
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block font-bold">Standard MoSPI Topic</span>
                  <span className="text-[11px] text-slate-500 font-normal">Official cadre competency benchmarks</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMaterialId(materials[0]?._id || '')}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    selectedMaterialId
                      ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="block font-bold">From Uploaded Document</span>
                  <span className="text-[11px] text-slate-500 font-normal">RAG vector embeddings from manual</span>
                </button>
              </div>

              {selectedMaterialId ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Select Uploaded Manual
                  </label>
                  <select
                    value={selectedMaterialId}
                    onChange={e => setSelectedMaterialId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {materials.map(m => (
                      <option key={m._id} value={m._id}>
                        {m.title} ({m.chunksCount || 1} chunks)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Statistical Cadre Topic
                  </label>
                  <select
                    value={topic}
                    onChange={e => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value="Survey Sampling Methodology & Multi-Stage Stratification">
                      Survey Sampling Methodology & Multi-Stage Stratification
                    </option>
                    <option value="National Accounts Statistics & SNA 2008 Guidelines">
                      National Accounts Statistics & SNA 2008 Guidelines
                    </option>
                    <option value="Consumer Price Index (CPI) Compilation & Laspeyres Formula">
                      Consumer Price Index (CPI) Compilation & Laspeyres Formula
                    </option>
                    <option value="Python Microdata Processing (Pandas/NumPy) for NSSO Surveys">
                      Python Microdata Processing (Pandas/NumPy) for NSSO Surveys
                    </option>
                    <option value="Digital Personal Data Protection (DPDP) in Official Surveys">
                      Digital Personal Data Protection (DPDP) in Official Surveys
                    </option>
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="Beginner">Beginner (Cadre Induction)</option>
                  <option value="Intermediate">Intermediate (SSO Standard)</option>
                  <option value="Advanced">Advanced (Senior Specialist)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Question Count
                </label>
                <select
                  value={questionCount}
                  onChange={e => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value={5}>5 Questions (Express Assessment)</option>
                  <option value={10}>10 Questions (Comprehensive)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-all shadow-md shadow-blue-500/20 disabled:opacity-60"
              >
                {generating ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Synthesizing RAG Questions with Gemini AI...</span>
                  </div>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Assessment Now</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Active Quiz Assessment & Evaluation View */
        <div className="space-y-6 max-w-3xl">
          {/* Top Info Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{activeQuiz.title}</h3>
              <p className="text-xs text-slate-500">
                Difficulty: <strong>{activeQuiz.difficulty}</strong> • {activeQuiz.questions.length} Questions
              </p>
            </div>

            <div className="flex items-center gap-4">
              {!submitted && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 font-mono text-xs font-bold text-slate-800">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{formatTimer(timerSeconds)}</span>
                </div>
              )}

              <button
                onClick={() => setActiveQuiz(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Exit Assessment
              </button>
            </div>
          </div>

          {/* Question Index Navigator Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {activeQuiz.questions.map((q, idx) => {
              const isAnswered = selectedAnswers[q.id] !== undefined;
              const isCurrent = currentQIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold shrink-0 transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isAnswered
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question Card */}
          {(() => {
            const currentQ = activeQuiz.questions[currentQIndex];
            if (!currentQ) return null;

            return (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                    Question {currentQIndex + 1} of {activeQuiz.questions.length}
                  </span>
                  <span className="text-xs font-medium text-slate-400">{currentQ.topic}</span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentQ.question}
                </h3>

                {/* Options */}
                <div className="space-y-3">
                  {currentQ.options.map((option, oIdx) => {
                    const isSelected = selectedAnswers[currentQ.id] === oIdx;
                    const isCorrect = currentQ.correctAnswer === oIdx;

                    let btnStyles = 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-700';
                    if (isSelected && !submitted) {
                      btnStyles = 'border-blue-600 bg-blue-50/70 text-blue-900 font-semibold ring-2 ring-blue-500/20';
                    } else if (submitted) {
                      if (isCorrect) {
                        btnStyles = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                      } else if (isSelected && !isCorrect) {
                        btnStyles = 'border-rose-500 bg-rose-50 text-rose-900 font-bold';
                      } else {
                        btnStyles = 'border-slate-200 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(currentQ.id, oIdx)}
                        className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${btnStyles}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{option}</span>
                        </div>

                        {submitted && (
                          <div className="shrink-0">
                            {isCorrect ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : isSelected ? (
                              <XCircle className="w-5 h-5 text-rose-600" />
                            ) : null}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation and Source Reference after submission */}
                {submitted && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <p className="font-bold text-slate-800">Explanation & Concept Grounding:</p>
                    <p className="text-slate-600 leading-relaxed">{currentQ.explanation}</p>
                    {currentQ.sourceReference && (
                      <p className="text-blue-700 font-semibold pt-1 border-t border-slate-200/80">
                        📖 Reference: {currentQ.sourceReference}
                      </p>
                    )}
                  </div>
                )}

                {/* Question Navigation Controls */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentQIndex === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {currentQIndex < activeQuiz.questions.length - 1 ? (
                      <button
                        onClick={() => setCurrentQIndex(prev => prev + 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : !submitted ? (
                      <button
                        onClick={handleSubmitQuiz}
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
                      >
                        {submitting ? 'Calculating Score...' : 'Submit Assessment'}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Results Summary Box after submission */}
          {submitted && quizResult && (
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Assessment Evaluation</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">
                    Your Score: {quizResult.score} / {quizResult.totalQuestions} ({quizResult.percentage}%)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {quizResult.percentage >= 70
                      ? 'Excellent performance! Meets target MoSPI cadre benchmark.'
                      : 'Room for improvement. Check personalized remediation courses below.'}
                  </p>
                </div>

                <button
                  onClick={() => setActiveQuiz(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 self-start sm:self-auto shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Generate New Assessment</span>
                </button>
              </div>

              {/* Topic wise performance */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Topic Breakdown</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(quizResult.topicPerformance || {}).map(([topicName, stats]: [string, any], tIdx) => (
                    <div key={tIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate max-w-[200px]">{topicName}</span>
                      <span className="font-bold text-blue-700">
                        {stats?.correct ?? 0} / {stats?.total ?? 1} (
                        {Math.round(((stats?.correct ?? 0) / (stats?.total ?? 1)) * 100)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Remediation Guidance */}
              {quizResult.recommendations?.length > 0 && (
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-blue-800 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>SkillBot AI Remediation & Targeted Study:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {quizResult.recommendations.map((rec, rIdx) => (
                      <li key={rIdx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
