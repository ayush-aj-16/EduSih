export interface RoleSkillBenchmark {
  roleName: string;
  department: string;
  requiredSkills: Record<string, { requiredLevel: number; category: string; description: string }>;
}

export const OFFICIAL_ROLE_BENCHMARKS: Record<string, RoleSkillBenchmark> = {
  'Statistical Investigator Grade II': {
    roleName: 'Statistical Investigator Grade II',
    department: 'National Statistical Office (NSO)',
    requiredSkills: {
      'Survey Design': { requiredLevel: 70, category: 'Statistical', description: 'Understanding questionnaire layout and field schedules' },
      'Sampling': { requiredLevel: 65, category: 'Statistical', description: 'Application of basic random and stratified sampling' },
      'Data Quality Frameworks': { requiredLevel: 60, category: 'Statistical', description: 'Field data validation and verification' },
      'Price Statistics': { requiredLevel: 55, category: 'Statistical', description: 'Collection of rural/urban price quotations' },
      'Python': { requiredLevel: 45, category: 'Technical', description: 'Basic tabular data ingestion and cleaning' },
      'SQL': { requiredLevel: 50, category: 'Technical', description: 'Querying relational survey tables' },
      'Cybersecurity': { requiredLevel: 40, category: 'Digital Governance', description: 'Safe data handling and device hygiene' },
      'Communication': { requiredLevel: 60, category: 'Behavioral', description: 'Respondent interaction and reporting' },
    },
  },
  'Senior Statistical Officer (SSO)': {
    roleName: 'Senior Statistical Officer (SSO)',
    department: 'Field Operations Division / Coordination',
    requiredSkills: {
      'Survey Design': { requiredLevel: 85, category: 'Statistical', description: 'Mastering multi-stage stratified surveys' },
      'Sampling': { requiredLevel: 80, category: 'Statistical', description: 'Sampling weights, Deff calculation and cluster design' },
      'National Accounts': { requiredLevel: 70, category: 'Statistical', description: 'Macroeconomic aggregates and GVA estimation' },
      'Price Statistics': { requiredLevel: 75, category: 'Statistical', description: 'CPI & WPI index aggregation methods' },
      'Data Quality Frameworks': { requiredLevel: 80, category: 'Statistical', description: 'Imputation methods and non-sampling error audits' },
      'Python': { requiredLevel: 75, category: 'Technical', description: 'Automated data pipelines and microdata processing' },
      'SQL': { requiredLevel: 75, category: 'Technical', description: 'Complex aggregations and database indexing' },
      'R': { requiredLevel: 65, category: 'Technical', description: 'Statistical testing, ANOVA, and regression modeling' },
      'Data Visualization': { requiredLevel: 75, category: 'Technical', description: 'Executive dashboards and statistical charts' },
      'Data Privacy': { requiredLevel: 70, category: 'Digital Governance', description: 'Compliance with DPDP Act and microdata masking' },
      'Leadership': { requiredLevel: 70, category: 'Behavioral', description: 'Managing regional survey teams and field officers' },
      'Project Management': { requiredLevel: 75, category: 'Behavioral', description: 'Survey milestone execution and resource allocation' },
    },
  },
  'Assistant Director (Data Analytics)': {
    roleName: 'Assistant Director (Data Analytics)',
    department: 'Data Analytics Division / MoSPI',
    requiredSkills: {
      'Python': { requiredLevel: 85, category: 'Technical', description: 'Advanced ML modeling and pipeline automation' },
      'SQL': { requiredLevel: 85, category: 'Technical', description: 'Data warehouse architecture and ETL tuning' },
      'AI/ML': { requiredLevel: 75, category: 'Technical', description: 'Predictive analytics on high-frequency indicators' },
      'Cloud Computing': { requiredLevel: 70, category: 'Technical', description: 'Government Cloud (MeghRaj) deployment' },
      'Data Visualization': { requiredLevel: 85, category: 'Technical', description: 'Interactive analytical dashboards' },
      'National Accounts': { requiredLevel: 75, category: 'Statistical', description: 'SNA 2008 principles' },
      'Metadata Standards': { requiredLevel: 80, category: 'Statistical', description: 'SDMX and DDI metadata compliance' },
      'Data Privacy': { requiredLevel: 80, category: 'Digital Governance', description: 'Differential privacy and cryptographic anonymization' },
      'Decision Making': { requiredLevel: 80, category: 'Behavioral', description: 'Strategic technical leadership' },
    },
  },
  'Director (Official Statistics & Governance)': {
    roleName: 'Director (Official Statistics & Governance)',
    department: 'National Statistical Commission / Policy Wing',
    requiredSkills: {
      'National Accounts': { requiredLevel: 90, category: 'Statistical', description: 'National economic policy & GDP oversight' },
      'SDG Indicators': { requiredLevel: 90, category: 'Statistical', description: 'National Indicator Framework for UN SDGs' },
      'Data Quality Frameworks': { requiredLevel: 90, category: 'Statistical', description: 'National statistical auditing' },
      'Digital Public Infrastructure': { requiredLevel: 85, category: 'Digital Governance', description: 'Inter-ministerial data exchange' },
      'Leadership': { requiredLevel: 90, category: 'Behavioral', description: 'Inter-agency coordination and international representation' },
      'Ethics': { requiredLevel: 95, category: 'Behavioral', description: 'Fundamental Principles of Official Statistics' },
      'Decision Making': { requiredLevel: 90, category: 'Behavioral', description: 'Policy formation' },
    },
  },
};

export function performSkillGapAnalysis(
  currentRole: string,
  targetRole: string,
  userSkills: Array<{ skillName: string; level: number; category: string }>,
  careerGoal = ''
) {
  const benchmark = OFFICIAL_ROLE_BENCHMARKS[targetRole] || OFFICIAL_ROLE_BENCHMARKS['Senior Statistical Officer (SSO)'];

  const userSkillMap = new Map<string, number>();
  userSkills.forEach(s => userSkillMap.set(s.skillName.toLowerCase(), s.level));

  const strengths: Array<{ skillName: string; level: number; category: string }> = [];
  const gaps: Array<{
    skillName: string;
    currentLevel: number;
    requiredLevel: number;
    gap: number;
    priority: 'High' | 'Medium' | 'Low';
    category: string;
    description: string;
  }> = [];
  const missingSkills: string[] = [];

  let totalRequiredSum = 0;
  let totalAchievedSum = 0;

  Object.entries(benchmark.requiredSkills).forEach(([skillName, reqData]) => {
    totalRequiredSum += reqData.requiredLevel;
    const current = userSkillMap.get(skillName.toLowerCase());

    if (current === undefined || current === 0) {
      missingSkills.push(skillName);
      gaps.push({
        skillName,
        currentLevel: 0,
        requiredLevel: reqData.requiredLevel,
        gap: reqData.requiredLevel,
        priority: reqData.requiredLevel >= 65 ? 'High' : 'Medium',
        category: reqData.category,
        description: reqData.description,
      });
    } else if (current >= reqData.requiredLevel) {
      totalAchievedSum += reqData.requiredLevel;
      strengths.push({
        skillName,
        level: current,
        category: reqData.category,
      });
    } else {
      totalAchievedSum += current;
      const gapVal = reqData.requiredLevel - current;
      const priority: 'High' | 'Medium' | 'Low' = gapVal >= 35 ? 'High' : gapVal >= 15 ? 'Medium' : 'Low';
      gaps.push({
        skillName,
        currentLevel: current,
        requiredLevel: reqData.requiredLevel,
        gap: gapVal,
        priority,
        category: reqData.category,
        description: reqData.description,
      });
    }
  });

  // Calculate overall competency readiness score (0-100)
  const overallScore = totalRequiredSum > 0 ? Math.round((totalAchievedSum / totalRequiredSum) * 100) : 50;

  // Recommendations
  const recommendations: string[] = [];
  if (gaps.some(g => g.skillName === 'Python' || g.skillName === 'SQL')) {
    recommendations.push('Accelerate Technical Competency: Complete "Python for Statistical Computing" & "Advanced SQL for Government Registries" on iGOT Karmayogi.');
  }
  if (gaps.some(g => g.skillName === 'Sampling' || g.skillName === 'Survey Design')) {
    recommendations.push('Strengthen Survey Design Core: Review MoSPI Multi-Stage Sampling Manual and practical weight estimation worksheets.');
  }
  if (gaps.some(g => g.skillName === 'National Accounts')) {
    recommendations.push('Master SNA 2008 Methodology: Enroll in the National Accounts Compilation module offered by NSSTA.');
  }
  if (missingSkills.length > 0) {
    recommendations.push(`Priority Missing Skills: Begin foundational induction for ${missingSkills.slice(0, 3).join(', ')}.`);
  }

  return {
    currentRole,
    targetRole,
    careerGoal: careerGoal || `Advance to ${targetRole}`,
    overallScore,
    strengths,
    gaps: gaps.sort((a, b) => b.gap - a.gap),
    missingSkills,
    recommendations,
    analyzedAt: new Date().toISOString(),
  };
}
