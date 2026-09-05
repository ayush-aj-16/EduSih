import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface SkillGapBarChartProps {
  data: Array<{
    skillName: string;
    currentLevel: number;
    requiredLevel: number;
    gap: number;
  }>;
}

export const SkillGapBarChart: React.FC<SkillGapBarChartProps> = ({ data }) => {
  const chartData = (data && data.length > 0 ? data : [
    { skillName: 'Python', currentLevel: 45, requiredLevel: 80, gap: 35 },
    { skillName: 'SQL', currentLevel: 40, requiredLevel: 75, gap: 35 },
    { skillName: 'National Accounts', currentLevel: 50, requiredLevel: 75, gap: 25 },
    { skillName: 'Sampling Weights', currentLevel: 70, requiredLevel: 85, gap: 15 },
    { skillName: 'Survey Design', currentLevel: 75, requiredLevel: 85, gap: 10 },
  ]).slice(0, 6);

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis
            dataKey="skillName"
            tick={{ fill: '#475569', fontSize: 11 }}
            angle={-15}
            textAnchor="end"
            interval={0}
          />
          <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(val: any, name: string) => [`${val}%`, name]}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          <Bar dataKey="currentLevel" name="Current Level" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="requiredLevel" name="Required Benchmark" fill="#94a3b8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
