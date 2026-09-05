import React from 'react';
import { Sparkles, Shield, Award, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                SkillSphere <span className="text-blue-400">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Intelligent Competency Assessment & Personalized Learning Platform built for India's Official Statistical System under Smart India Hackathon (SIH26101), integrating with the iGOT Karmayogi Bharat digital learning ecosystem.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-blue-300 border border-slate-700">
                <Award className="w-3.5 h-3.5 text-blue-400" /> MoSPI Problem Statement SIH26101
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-emerald-300 border border-slate-700">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Karmayogi Bharat Standard
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Competency Frameworks</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Statistical Sampling & Survey Design</li>
              <li>National Accounts & Macro Indicators</li>
              <li>Python & SQL Data Pipelines</li>
              <li>Data Quality Assurance Frameworks</li>
              <li>Digital Governance & DPDP Act</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a href="#features" className="hover:text-white transition-colors">Platform Features</a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
              </li>
              <li>
                <a href="https://igotkarmayogi.gov.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                  iGOT Karmayogi Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.mospi.gov.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                  Ministry of Statistics (MoSPI) <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 SkillSphere AI – Smart India Hackathon. Capacity Building for Official Statistics.</p>
          <div className="flex items-center gap-6">
            <span>Built with RAG, Gemini AI, Express, and MongoDB Vector Search</span>
            <span>Version 1.0.0 (Production)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
