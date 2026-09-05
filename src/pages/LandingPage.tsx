import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Compass,
  FileCheck,
  BarChart3,
  Layers,
  CheckCircle2,
  ExternalLink,
  Target,
  Database,
  Award,
  Zap,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { quickDemoLogin } = useAuth();
  const navigate = useNavigate();

  const handleDemoClick = async (role: 'Learner' | 'Admin') => {
    await quickDemoLogin(role);
    navigate(role === 'Admin' ? '/admin' : '/learner');
  };

  const features = [
    {
      title: 'AI Competency Assessment',
      description: 'Granular evaluation across Statistical, Technical (Python, R, SQL), Digital Governance, and Behavioral competencies tailored to official statistics.',
      icon: Target,
      tag: 'Objective Benchmarks',
    },
    {
      title: 'Intelligent Skill Gap Analysis',
      description: 'Compares real-time officer competencies against targeted MoSPI cadre benchmarks (SSO, Director, Data Analytics) with prioritized gap scoring.',
      icon: BrainCircuit,
      tag: 'Role Comparison',
    },
    {
      title: 'Personalized Learning Paths',
      description: 'Multi-phase automated roadmap curating foundational, analytical, and advanced leadership milestones aligned with personal career aspirations.',
      icon: Compass,
      tag: 'Dynamic Roadmaps',
    },
    {
      title: 'iGOT Karmayogi Integration',
      description: 'Seamless discovery and AI relevance matching with official courses across Karmayogi Bharat and National Statistical Training Academy (NSSTA).',
      icon: Layers,
      tag: 'Official Ecosystem',
    },
    {
      title: 'AI Generated MCQs & Quizzes',
      description: 'RAG-powered question generator processing uploaded PDF/DOCX manuals into structured scenario-based MCQs with instant feedback and remediation.',
      icon: FileCheck,
      tag: 'RAG Pipeline',
    },
    {
      title: 'Learning Analytics & Reporting',
      description: 'Department-wide telemetry tracking capacity building, completion rates, and institutional readiness for leadership decision-makers.',
      icon: BarChart3,
      tag: 'Institutional Insights',
    },
  ];

  const steps = [
    { num: '01', title: 'Create Your Profile', desc: 'Specify your ministry department, designation, and professional experience level.' },
    { num: '02', title: 'Assess Your Competencies', desc: 'Benchmark your current skill levels across statistical sampling, Python, and digital governance.' },
    { num: '03', title: 'AI Identifies Skill Gaps', desc: 'Our engine computes exact percentage variances against national cadre requirements.' },
    { num: '04', title: 'Get Personalized Courses', desc: 'Discover ranked iGOT Karmayogi training programs with high-match relevance scores.' },
    { num: '05', title: 'Learn & Take Assessments', desc: 'Upload study materials to generate adaptive quizzes, test mastery, and receive AI remediation.' },
    { num: '06', title: 'Track Your Progress', desc: 'Monitor competency score growth, earned badges, and milestone completion over time.' },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col selection:bg-blue-600 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-100 bg-gradient-to-b from-blue-50/50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Smart India Hackathon 2024–2026 • PS SIH26101</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                AI-Powered Learning for a{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  Future-Ready Workforce
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Identify competency gaps, discover personalized learning paths, and strengthen professional skills with AI in India's Official Statistical System.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/25 transition-all hover:shadow-lg"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#features"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition-colors border border-slate-200"
                >
                  <span>Explore Platform</span>
                </a>
              </div>

              {/* 1-Click Quick Demo Sign-ins */}
              <div className="pt-4 border-t border-slate-200/80 max-w-md mx-auto lg:mx-0">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  Instant Hackathon Demo Login:
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDemoClick('Learner')}
                    className="flex-1 py-2 px-3 rounded-lg bg-white border border-blue-200 hover:border-blue-500 text-blue-700 text-xs font-bold shadow-xs hover:bg-blue-50/50 transition-all text-center"
                  >
                    👤 Demo Learner
                  </button>
                  <button
                    onClick={() => handleDemoClick('Admin')}
                    className="flex-1 py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all text-center"
                  >
                    🛡️ Demo Admin
                  </button>
                </div>
              </div>
            </div>

            {/* Right Visual Dashboard Illustration Mockup */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xl shadow-slate-200/60 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-bold text-slate-700 ml-2">MoSPI Cadre Competency Matrix</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      RAG Active
                    </span>
                  </div>

                  {/* Micro Stat Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                      <p className="text-[11px] font-medium text-slate-500">Competency Score</p>
                      <p className="text-xl font-extrabold text-blue-700 mt-1">78%</p>
                      <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">↑ +14% this month</p>
                    </div>
                    <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                      <p className="text-[11px] font-medium text-slate-500">iGOT Match</p>
                      <p className="text-xl font-extrabold text-indigo-700 mt-1">94%</p>
                      <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">NSSTA Modules</p>
                    </div>
                  </div>

                  {/* Micro Skill Gap Preview */}
                  <div className="space-y-2.5 pt-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Survey Sampling (Multi-Stage)</span>
                      <span className="text-blue-600">85% / 80% (Ready)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>

                    <div className="flex justify-between text-xs font-semibold text-slate-700 pt-1">
                      <span>Python Microdata Pipeline</span>
                      <span className="text-amber-600">45% / 80% (Gap: 35%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>

                  {/* AI Remediation callout */}
                  <div className="p-3 rounded-xl bg-slate-900 text-white flex items-center gap-3">
                    <BrainCircuit className="w-6 h-6 text-blue-400 shrink-0" />
                    <div className="text-[11px] leading-tight">
                      <p className="font-bold text-white">SkillBot AI Recommendation:</p>
                      <p className="text-slate-300 mt-0.5">Prioritize "Python for Statistical Computing" to close your #1 gap.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section id="features" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Enterprise Architecture</span>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Comprehensive Capacity Building Capabilities
            </h2>
            <p className="text-slate-600 text-base">
              Built specifically for statistical investigators, officers, and administrators to modernize capacity building through AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                        {feat.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                  </div>
                  <div className="pt-5 mt-4 border-t border-slate-100 flex items-center text-xs font-semibold text-blue-600 gap-1 hover:gap-2 transition-all">
                    <span>Explore module</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6-Step How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Methodology</span>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              How SkillSphere AI Works
            </h2>
            <p className="text-slate-600 text-base">
              A systematic, six-step capacity elevation workflow connecting individual skill profiles to the national statistical standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map(step => (
              <div key={step.num} className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-sm transition-all">
                <div className="text-2xl font-black text-blue-600 font-mono mb-3">{step.num}</div>
                <h4 className="text-base font-bold text-slate-900 mb-2">{step.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* iGOT Karmayogi Ecosystem Integration Section */}
      <section id="igot-integration" className="py-20 bg-gradient-to-tr from-slate-900 via-slate-900 to-blue-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Karmayogi Bharat Architecture</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Seamless Interoperability with the iGOT Ecosystem
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                SkillSphere AI bridges individual learning diagnostic results with the official iGOT Karmayogi digital training infrastructure. Automated course mapping ensures every gapped competency maps directly to accredited civil services learning units.
              </p>
              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dynamic course discovery via REST API and local high-availability catalog.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>AI Match Score weighting role benchmarks, career goals, and priority gaps.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Standardized data exchange matching Karmayogi Bharat competency taxonomy.</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/learner/courses"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors"
                >
                  <span>Explore iGOT Courses</span>
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">iGOT Sync Status</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">Active</span>
                </div>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-700/80 text-xs">
                    <p className="font-semibold text-white">Modern Survey Sampling & Weighting Techniques</p>
                    <p className="text-slate-400 mt-0.5">National Statistical Systems Training Academy (NSSTA)</p>
                    <span className="inline-block mt-2 font-bold text-emerald-400">98% Match Score</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-700/80 text-xs">
                    <p className="font-semibold text-white">Python for Statistical Computing & Pipelines</p>
                    <p className="text-slate-400 mt-0.5">Digital India Academy & MoSPI</p>
                    <span className="inline-block mt-2 font-bold text-blue-400">94% Match Score</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto font-bold">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">About Smart India Hackathon Solution</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            This platform addresses Smart India Hackathon Problem Statement <strong>SIH26101</strong>: "Develop an AI-enabled learning platform that identifies competency gaps, recommends personalized training through integration with the iGOT Karmayogi ecosystem, and generates quizzes and Multiple Choice Questions (MCQs) from uploaded learning materials to strengthen capacity building in India's Official Statistical System."
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};
