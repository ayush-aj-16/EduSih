import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import {
  Users,
  Award,
  FileCheck,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Download,
  Building,
  ShieldCheck,
  Database,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => {
      if (res.data.success) {
        setStats(res.data.stats);
      }
      setLoading(false);
    });
  }, []);

  const departmentData = [
    { department: 'NSO India', avgScore: 74, users: 420 },
    { department: 'CSO Economic', avgScore: 71, users: 310 },
    { department: 'Field Operations (FOD)', avgScore: 65, users: 650 },
    { department: 'Price Statistics', avgScore: 78, users: 190 },
    { department: 'Data Analytics Div', avgScore: 82, users: 120 },
  ];

  const topGapsData = [
    { name: 'Python Microdata Pipelines', count: 340 },
    { name: 'SQL Official Registries', count: 295 },
    { name: 'National Accounts (SNA 2008)', count: 210 },
    { name: 'Survey Weight Calibration', count: 180 },
    { name: 'DPDP Data Privacy', count: 165 },
  ];

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>National Capacity Building Oversight</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Administrative Command Center
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time telemetry and competency intelligence across India's Official Statistical System cadres, synced with iGOT Karmayogi Bharat.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
            <button
              onClick={() => navigate('/admin/materials')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              + Upload MoSPI Manual
            </button>
            <button
              onClick={() => navigate('/admin/reports')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700"
            >
              Export Metrics (PDF/CSV)
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Officers"
          value={stats?.totalUsers || '1,840'}
          subtitle="Registered learners"
          icon={Users}
          colorScheme="blue"
        />
        <StatCard
          title="Active Learners"
          value={stats?.activeLearners || '1,420'}
          subtitle="Active this quarter"
          icon={TrendingUp}
          colorScheme="indigo"
        />
        <StatCard
          title="Avg. Competency"
          value={`${stats?.avgCompetencyScore || 72}%`}
          subtitle="National cadre mean"
          icon={Award}
          colorScheme="emerald"
        />
        <StatCard
          title="Total Assessments"
          value={stats?.totalAssessments || '4,280'}
          subtitle="MCQ tests evaluated"
          icon={FileCheck}
          colorScheme="blue"
        />
        <StatCard
          title="Top Skill Gap"
          value="Python Data"
          subtitle="340 officers affected"
          icon={AlertTriangle}
          colorScheme="amber"
        />
      </div>

      {/* Department-wise Competency Bar Chart & Top Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Average Competency Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Department-wise Competency Levels</h3>
              <p className="text-xs text-slate-500">Average benchmark score per statistical wing</p>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              Target: 75%
            </span>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="department" tick={{ fill: '#64748b', fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
                <YAxis domain={[50, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px' }}
                  formatter={(val: any) => [`${val}%`, 'Avg Competency']}
                />
                <Bar dataKey="avgScore" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Skill Gaps Bar Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Most Prevalent Competency Gaps</h3>
            <p className="text-xs text-slate-500">Number of officers with prioritized gap variances</p>
          </div>

          <div className="space-y-3 pt-2">
            {topGapsData.map((gap, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800">{gap.name}</span>
                  <span className="text-rose-600 font-bold">{gap.count} Officers</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-rose-500 h-2 rounded-full"
                    style={{ width: `${Math.round((gap.count / 400) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Administrative Actions Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900">Administrative Oversight Shortcuts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all text-left flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-bold text-slate-900">Officers Directory</p>
              <p className="text-xs text-slate-500 mt-0.5">Manage users & cadre permissions</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => navigate('/admin/materials')}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all text-left flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-bold text-slate-900">Document Store</p>
              <p className="text-xs text-slate-500 mt-0.5">Vector index & MoSPI circulars</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => navigate('/admin/reports')}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all text-left flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-bold text-slate-900">Official Analytics Report</p>
              <p className="text-xs text-slate-500 mt-0.5">MoSPI committee exportable summary</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
