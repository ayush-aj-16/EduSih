import { GoogleGenAI } from '@google/genai';
import { RetrievedContext } from './ragService';

let aiClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (process.env.GEMINI_API_KEY) {
    if (!aiClient) {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return aiClient;
  }
  return null;
}

// Generate Chat response grounded in RAG retrieved context
export async function generateRAGChatResponse(
  userQuery: string,
  retrievedContexts: RetrievedContext[],
  chatHistory: Array<{ sender: 'user' | 'bot'; text: string }> = []
): Promise<{ reply: string; sources: string[] }> {
  const contextText = retrievedContexts
    .map((rc, idx) => `[Source ${idx + 1}: ${rc.sourceDocTitle} (Section: ${rc.chunk.metadata.section || 'General'})]\n${rc.chunk.content}`)
    .join('\n\n');

  const sources = retrievedContexts.map(rc => `${rc.sourceDocTitle} - ${rc.chunk.metadata.section || 'General'}`);

  const genAI = getGenAI();
  if (genAI) {
    try {
      const prompt = `You are "SkillBot AI", the intelligent capacity-building assistant for India's Official Statistical System (MoSPI) and iGOT Karmayogi ecosystem.
Your role is to assist statistical officers and learners by answering questions with high technical precision, recommending relevant training modules, and explaining concepts.

IMPORTANT INSTRUCTION:
When answering questions regarding uploaded learning materials, ground your answers in the provided Document Context below. Cite the source where appropriate. If the context does not contain the answer, provide an accurate official MoSPI explanation while noting that it is supplementary knowledge.

--- DOCUMENT CONTEXT ---
${contextText || 'No specific document chunks uploaded. Use official MoSPI standards and statistical principles.'}
---

--- CONVERSATION HISTORY ---
${chatHistory.slice(-4).map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n')}
---

USER QUERY:
${userQuery}

Provide a helpful, well-structured, professional answer. Include actionable recommendations for courses or practical skill development where appropriate.`;

      const response = await genAI.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      if (response.text) {
        return {
          reply: response.text,
          sources: Array.from(new Set(sources)),
        };
      }
    } catch (err: any) {
      console.warn('Gemini chat error, utilizing domain statistical fallback:', err.message);
    }
  }

  // Domain fallback response generator
  let response = `In the context of the Official Statistical System and MoSPI methodologies:\n\n`;
  if (userQuery.toLowerCase().includes('sampling') || userQuery.toLowerCase().includes('fsu') || userQuery.toLowerCase().includes('stratif')) {
    response += `1. **Survey Design Structure:** Large-scale national surveys (like PLFS and Annual Survey of Industries) deploy stratified multi-stage designs. Rural First Stage Units (FSUs) are Census Villages selected with Probability Proportional to Size (PPS), while urban FSUs are Urban Frame Survey (UFS) blocks selected via SRSWOR.\n\n2. **Sampling Weights:** Multipliers are inverse to inclusion probabilities to derive unbiased population totals.\n\n3. **Recommended Training:** Complete the *Modern Survey Sampling & Weighting Techniques* module on iGOT Karmayogi.`;
  } else if (userQuery.toLowerCase().includes('national accounts') || userQuery.toLowerCase().includes('gdp') || userQuery.toLowerCase().includes('gva')) {
    response += `1. **Framework:** India's national accounts follow the UN System of National Accounts (SNA 2008) guideline, measuring Gross Value Added (GVA) at basic prices.\n\n2. **Compilation:** Uses corporate filings (MCA-21), agricultural output statistics, and annual government budgetary data.\n\n3. **Action:** Review the *Compilation of National Accounts (SNA 2008)* course on iGOT Karmayogi to bridge the conceptual gap.`;
  } else if (userQuery.toLowerCase().includes('python') || userQuery.toLowerCase().includes('sql') || userQuery.toLowerCase().includes('tool')) {
    response += `1. **Technical Modernization:** Transitioning from legacy mainframe systems to Python (Pandas/Polars) and SQL enables automated data validation pipelines, outlier detection, and reproducible statistical microdata releases.\n\n2. **Suggested Milestone:** Practice with MoSPI open data microdata files available on the National Data & Analytics Platform (NDAP).`;
  } else {
    response += `Based on the official statistical frameworks and competency benchmarks:\n- Maintain rigorous data validation and adherence to the National Data Quality Framework.\n- Ensure non-sampling error controls through automated field audit checklists.\n- Cross-reference with the relevant iGOT Karmayogi capacity building tracks for your job role.`;
  }

  if (retrievedContexts.length > 0) {
    response += `\n\n*Reference from uploaded repository:* "${retrievedContexts[0].chunk.content.slice(0, 180)}..."`;
  }

  return {
    reply: response,
    sources: Array.from(new Set(sources)),
  };
}

// Generate Structured MCQs using LLM and RAG
export async function generateMCQsWithAI(
  topic: string,
  count: number,
  difficulty: string,
  retrievedContexts: RetrievedContext[]
): Promise<Array<{
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  sourceReference: string;
  topic: string;
}>> {
  const contextSnippet = retrievedContexts.map(rc => rc.chunk.content).join('\n---\n');
  const genAI = getGenAI();

  if (genAI) {
    try {
      const prompt = `You are a Senior Exam Board & Statistical Assessment Specialist for India's Official Statistical System (MoSPI) and iGOT Karmayogi.
Generate exactly ${count} multiple choice questions (MCQs) for the topic: "${topic}".
Difficulty level: ${difficulty}.

Use this reference material context where possible:
${contextSnippet || 'Use official MoSPI national statistics standards (Sampling, Survey Design, National Accounts, Price Statistics, Python/R in statistics).'}

Format your entire response strictly as valid JSON array of objects with NO markdown fences, matching this schema:
[
  {
    "question": "string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "string explaining why this is correct and why other options are incorrect",
    "difficulty": "${difficulty}",
    "sourceReference": "Section or reference manual title",
    "topic": "${topic}"
  }
]`;

      const response = await genAI.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      let raw = response.text || '';
      raw = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, index) => ({
          id: `gen_q_${Date.now()}_${index + 1}`,
          question: item.question,
          options: item.options || ['A', 'B', 'C', 'D'],
          correctAnswer: typeof item.correctAnswer === 'number' ? item.correctAnswer : 0,
          explanation: item.explanation || 'Detailed statistical standard explanation.',
          difficulty: item.difficulty || difficulty,
          sourceReference: item.sourceReference || `${topic} Official MoSPI Manual`,
          topic: item.topic || topic,
        }));
      }
    } catch (err: any) {
      console.warn('Gemini MCQ generation notice, falling back to curated statistical bank:', err.message);
    }
  }

  // High-standard domain fallback generator for statistical officers
  const bank = [
    {
      question: `In survey sampling for official statistical surveys, what is the primary consequence of ignoring cluster design effects (Deff) during sample size determination?`,
      options: [
        'Sample estimates will be statistically biased',
        'Standard errors will be underestimated, resulting in falsely narrow confidence intervals',
        'Non-sampling errors will automatically drop to zero',
        'Total survey expenditure will decrease by half'
      ],
      correctAnswer: 1,
      explanation: 'Cluster sampling usually exhibits positive intra-cluster correlation. Neglecting design effect underestimates variances and standard errors, producing spuriously narrow confidence bounds.',
      difficulty: 'Intermediate',
      sourceReference: 'United Nations Household Survey Manual & MoSPI Standards',
      topic,
    },
    {
      question: `Which index formula is most commonly adopted in the compilation of India\'s Consumer Price Index (CPI) at the elementary aggregate level?`,
      options: [
        'Paasche Index with current period quantities',
        'Modified Laspeyres formula using base period budget shares and geometric mean price relatives',
        'Marshall-Edgeworth weighted average',
        'Fisher Ideal Index without base adjustments'
      ],
      correctAnswer: 1,
      explanation: 'CPI compilation follows the modified Laspeyres method with fixed base weights and geometric aggregates (Jevons index) to prevent substitution bias at elementary levels.',
      difficulty: 'Intermediate',
      sourceReference: 'MoSPI Price Statistics Division Manual 2024',
      topic,
    },
    {
      question: `Under the System of National Accounts (SNA 2008), how is Gross Value Added (GVA) at basic prices computed from output and intermediate consumption?`,
      options: [
        'GVA = Output at basic prices + Product taxes - Product subsidies',
        'GVA = Output at basic prices - Intermediate consumption',
        'GVA = Gross Fixed Capital Formation + Export surpluses',
        'GVA = Personal disposable income - Indirect taxes'
      ],
      correctAnswer: 1,
      explanation: 'By fundamental SNA definition: GVA at basic prices = Output at basic prices minus Intermediate consumption at purchasers prices.',
      difficulty: 'Advanced',
      sourceReference: 'SNA 2008 & CSO National Accounts Methodology',
      topic,
    },
    {
      question: `When executing high-throughput statistical data cleaning in Python, which library offers multi-threaded, columnar execution optimized for official survey microdata?`,
      options: [
        'Pure Python standard dict iteration',
        'Polars / PyArrow vectorized tabular engines',
        'Socket programming with UDP packets',
        'Pickle serialization files'
      ],
      correctAnswer: 1,
      explanation: 'Polars and PyArrow leverage Rust-based columnar Apache Arrow memory layouts with multi-threaded vectorization, drastically accelerating large-scale census and survey microdata transformation.',
      difficulty: 'Intermediate',
      sourceReference: 'Modern Statistical Computing Guidelines for Government Registries',
      topic,
    },
    {
      question: `In the National Data Quality Framework for India, which of the following is an explicit dimension of statistical output quality?`,
      options: [
        'Monetary commercial valuation of dataset',
        'Timeliness, Accuracy, Relevance, Accessibility, and Coherence',
        'Number of server instances deployed',
        'Proprietary software licensing restrictions'
      ],
      correctAnswer: 1,
      explanation: 'The standard data quality dimensions defined by MoSPI and international statistical organizations are Relevance, Accuracy, Timeliness/Punctuality, Accessibility/Clarity, and Comparability/Coherence.',
      difficulty: 'Beginner',
      sourceReference: 'National Data Quality Framework (MoSPI)',
      topic,
    },
  ];

  return bank.slice(0, count).map((item, idx) => ({
    ...item,
    id: `fb_q_${Date.now()}_${idx + 1}`,
  }));
}

// Generate Personalized Learning Roadmap with AI
export async function generateLearningRoadmapAI(
  goal: string,
  currentSkills: Array<{ skillName: string; level: number }>,
  targetRole: string
): Promise<{
  phases: Array<{
    phaseNumber: number;
    name: string;
    description: string;
    courses: any[];
  }>;
}> {
  const genAI = getGenAI();
  if (genAI) {
    try {
      const prompt = `You are a Public Sector Career Architect and Capacity Building Director for the iGOT Karmayogi Bharat ecosystem.
Create a personalized, 3-phase competency development roadmap for a public statistical officer.
Goal: "${goal}"
Target Role: "${targetRole}"
Current Skills: ${JSON.stringify(currentSkills.slice(0, 6))}

Return ONLY a JSON object with this structure:
{
  "phases": [
    {
      "phaseNumber": 1,
      "name": "PHASE 1 – Foundations",
      "description": "Short explanation",
      "courses": [
        {
          "courseId": "string",
          "title": "Course Name",
          "provider": "Provider (e.g. NSSTA / NIC / MoSPI Academy / MeitY)",
          "duration": "14 Hours",
          "difficulty": "Beginner",
          "skills": ["Skill1", "Skill2"],
          "relevanceScore": 96
        }
      ]
    }
  ]
}`;

      const response = await genAI.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      let raw = response.text || '';
      raw = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(raw);
      if (parsed.phases && Array.isArray(parsed.phases)) {
        return parsed;
      }
    } catch (err: any) {
      console.warn('Roadmap AI generation notice:', err.message);
    }
  }

  // Resilient domain roadmap
  return {
    phases: [
      {
        phaseNumber: 1,
        name: 'PHASE 1 – Core Foundations & Statistical Literacy',
        description: 'Establish rigorous theoretical foundations in survey sampling, data quality frameworks, and official data collection standards.',
        courses: [
          {
            courseId: 'IGOT-STAT-001',
            title: 'Modern Survey Sampling & Weighting Techniques in NSO',
            provider: 'National Statistical Systems Training Academy (NSSTA)',
            duration: '18 Hours',
            difficulty: 'Intermediate',
            skills: ['Sampling', 'Survey Design', 'Data Quality Frameworks'],
            relevanceScore: 98,
          },
          {
            courseId: 'IGOT-TECH-002',
            title: 'Python for Statistical Computing & Official Data Pipelines',
            provider: 'Digital India Academy & MoSPI',
            duration: '24 Hours',
            difficulty: 'Beginner',
            skills: ['Python', 'Data Cleaning', 'Data Quality Frameworks'],
            relevanceScore: 94,
          },
        ],
      },
      {
        phaseNumber: 2,
        name: 'PHASE 2 – Data Analysis, Database Systems & National Accounts',
        description: 'Master macro-economic aggregation, high-performance database querying, and indicator compilation.',
        courses: [
          {
            courseId: 'IGOT-STAT-003',
            title: 'Compilation of National Accounts & GDP Estimation Framework (SNA 2008)',
            provider: 'Central Statistics Office (CSO)',
            duration: '20 Hours',
            difficulty: 'Advanced',
            skills: ['National Accounts', 'Price Statistics', 'Macroeconomic Indicators'],
            relevanceScore: 92,
          },
          {
            courseId: 'IGOT-TECH-004',
            title: 'Advanced SQL & Data Warehousing for Government Registries',
            provider: 'NIC & Karmayogi Bharat',
            duration: '16 Hours',
            difficulty: 'Intermediate',
            skills: ['SQL', 'Data Visualization', 'APIs'],
            relevanceScore: 89,
          },
        ],
      },
      {
        phaseNumber: 3,
        name: 'PHASE 3 – Advanced Analytics, Governance & Leadership',
        description: 'Implement machine learning models on official microdata, ensure DPDP data privacy compliance, and lead evidence-driven policy briefs.',
        courses: [
          {
            courseId: 'IGOT-GOV-005',
            title: 'Digital Public Infrastructure & Data Privacy in Official Statistics',
            provider: 'Ministry of Electronics & IT (MeitY)',
            duration: '12 Hours',
            difficulty: 'Intermediate',
            skills: ['Data Privacy', 'Cybersecurity', 'Digital Public Infrastructure'],
            relevanceScore: 87,
          },
          {
            courseId: 'IGOT-BEH-007',
            title: 'Evidence-Based Decision Making & Project Leadership in Public Administration',
            provider: 'LBSNAA & Karmayogi Bharat',
            duration: '15 Hours',
            difficulty: 'Advanced',
            skills: ['Leadership', 'Decision Making', 'Communication', 'Project Management'],
            relevanceScore: 95,
          },
        ],
      },
    ],
  };
}
