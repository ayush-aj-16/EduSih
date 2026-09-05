import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface CompetencyRadarChartProps {
  data: Array<{ skillName: string; level: number; category?: string }>;
}

export const CompetencyRadarChart: React.FC<CompetencyRadarChartProps> = ({ data }) => {
  const chartData = (data && data.length > 0 ? data : [
    { skillName: 'Survey Design', level: 75 },
    { skillName: 'Sampling', level: 70 },
    { skillName: 'National Accounts', level: 50 },
    { skillName: 'Python', level: 45 },
    { skillName: 'SQL', level: 40 },
    { skillName: 'Data Visualization', level: 65 },
  ]).slice(0, 7);

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
          <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="skillName"
            tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }}
          />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" tick={{ fontSize: 10 }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: any) => [`${value}%`, 'Current Competency']}
          />
          <Radar
            name="Competency Level"
            dataKey="level"
            stroke="#2563eb"
            fill="#3b82f6"
            fillOpacity={0.45}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
