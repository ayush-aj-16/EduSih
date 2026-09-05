import React from 'react';

interface PriorityBadgeProps {
  priority: 'High' | 'Medium' | 'Low' | string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const styles = {
    High: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10',
    Medium: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10',
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10',
  }[priority] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}>
      {priority} Priority
    </span>
  );
};

export const CompetencyLevelBadge: React.FC<{ level: string | number }> = ({ level }) => {
  let label = String(level);
  if (typeof level === 'number') {
    label = level >= 85 ? 'Expert' : level >= 65 ? 'Advanced' : level >= 45 ? 'Intermediate' : 'Beginner';
  }

  const styles = {
    Expert: 'bg-purple-50 text-purple-700 border-purple-200',
    Advanced: 'bg-blue-50 text-blue-700 border-blue-200',
    Intermediate: 'bg-sky-50 text-sky-700 border-sky-200',
    Beginner: 'bg-slate-100 text-slate-700 border-slate-200',
  }[label] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${styles}`}>
      {label}
    </span>
  );
};
