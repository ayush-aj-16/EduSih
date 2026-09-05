import React, { useState } from 'react';
import { Download, FileSpreadsheet, Printer, CheckCircle, BarChart3, TrendingUp } from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const [exported, setExported] = useState(false);

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Cadre,Department,Average Competency,Priority Gap,Completion Rate\n' +
      'SSO,National Statistical Office,78%,Python Microdata,84%\n' +
      'Investigator Gr I,Field Operations Division,69%,Survey Weights,72%\n' +
      'Investigator Gr II,CSO Economic,65%,SQL Registries,68%\n' +
      'Assistant Director,Data Analytics Division,85%,DPDP Governance,91%\n';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'MoSPI_Cadre_Competency_Report_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExported(true);
    setTimeout(() => setExported(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Official Capacity Reports & Analytics</h2>
          <p className="text-xs text-slate-500 mt-1">
            Exportable institutional analytics for MoSPI leadership review and Karmayogi Bharat compliance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Dataset</span>
          </button>
        </div>
      </div>

      {exported && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>Cadre Competency Dataset exported successfully!</span>
        </div>
      )}

      {/* Cadre Readiness Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900">National Statistical Cadre Readiness Index (2026)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100">
            <span className="text-xs font-bold text-blue-900 uppercase">Senior Statistical Officers (SSO)</span>
            <p className="text-2xl font-black text-blue-700 mt-1">82%</p>
            <p className="text-xs text-slate-500 mt-0.5">88% target achieved across 420 officers</p>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
            <span className="text-xs font-bold text-indigo-900 uppercase">Statistical Investigators (Gr I & II)</span>
            <p className="text-2xl font-black text-indigo-700 mt-1">71%</p>
            <p className="text-xs text-slate-500 mt-0.5">Focus needed on Python & microdata</p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100">
            <span className="text-xs font-bold text-purple-900 uppercase">Directors & Deputy Directors</span>
            <p className="text-2xl font-black text-purple-700 mt-1">89%</p>
            <p className="text-xs text-slate-500 mt-0.5">Advanced governance & strategic synthesis</p>
          </div>
        </div>
      </div>

      {/* Policy Recommendations */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
        <h3 className="text-base font-bold text-slate-900">Executive Capacity Building Action Items</h3>
        <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2">
            <span className="font-bold text-blue-600">1.</span>
            <span>Mandate iGOT Karmayogi course <strong>"Python for Statistical Computing"</strong> for all Grade II Investigators during quarterly appraisal.</span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2">
            <span className="font-bold text-blue-600">2.</span>
            <span>Incorporate automated RAG assessments based on the upcoming <strong>SNA 2025/2026 Manual</strong> directly into induction training.</span>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2">
            <span className="font-bold text-blue-600">3.</span>
            <span>Establish bi-weekly sync between NSSTA institutional modules and local SkillSphere AI competency matrices.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
