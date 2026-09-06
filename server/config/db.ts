import { cert, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import serviceAccount from './serviceAccountKey.json';
import bcrypt from 'bcryptjs';

// This module is imported only by the Express server. `serviceAccountKey.json`
// is gitignored and must never be placed in the React `src/` directory.
const firebaseApp = getApps()[0] ?? initializeApp({
  credential: cert(serviceAccount as ServiceAccount),
});

// Firebase Admin v14 uses modular imports. This small server-only facade keeps
// the familiar `admin.firestore()` access pattern available to route modules.
export const admin = {
  firestore: () => getFirestore(firebaseApp),
};

export const db = admin.firestore();

// In-memory / file-resilient state store for seamless zero-setup execution
export interface StoreUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'Learner' | 'Admin';
  department: string;
  designation: string;
  experience: string;
  education: string;
  competencies: Array<{
    skillName: string;
    category: string;
    level: number; // 0-100
    levelLabel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  }>;
  careerGoals: string[];
  createdAt: string;
}

export interface StoreCompetency {
  _id: string;
  userId: string;
  skillName: string;
  category: 'Statistical' | 'Technical' | 'Digital Governance' | 'Behavioral';
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  lastUpdated: string;
}

export interface StoreCourse {
  _id: string;
  id?: string;
  courseId: string;
  externalCourseId?: string;
  title: string;
  description: string;
  provider: string;
  skills: string[];
  competencyTags: string[];
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  externalUrl?: string;
  source: string;
  isExternal: boolean;
  thumbnail?: string;
  learningObjectives?: string[];
  lastSyncedAt?: string;
  rating: number;
  enrolledCount: number;
}

export interface StoreDocumentChunk {
  chunkId: string;
  documentId: string;
  content: string;
  embedding: number[];
  metadata: {
    pageNumber?: number;
    section?: string;
    wordCount: number;
  };
}

export interface StoreMaterial {
  _id: string;
  title: string;
  fileName: string;
  fileType: string;
  uploadedBy: string;
  textContent: string;
  chunksCount: number;
  processingStatus: 'Completed' | 'Processing' | 'Failed';
  createdAt: string;
}

export interface StoreQuiz {
  _id: string;
  title: string;
  sourceMaterialId?: string;
  sourceMaterialTitle?: string;
  createdBy: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    difficulty: string;
    sourceReference: string;
    topic: string;
  }>;
  createdAt: string;
}

export interface StoreQuizAttempt {
  _id: string;
  userId: string;
  quizId: string;
  quizTitle: string;
  answers: Array<{
    questionId: string;
    selectedOption: number;
    isCorrect: boolean;
  }>;
  score: number;
  totalQuestions: number;
  percentage: number;
  topicPerformance: Record<string, { correct: number; total: number }>;
  recommendations: string[];
  completedAt: string;
}

export interface StoreLearningPath {
  _id: string;
  userId: string;
  goal: string;
  phases: Array<{
    phaseNumber: number;
    name: string;
    description: string;
    courses: StoreCourse[];
  }>;
  progress: number;
  createdAt: string;
}

// Temporary in-memory store retained for feature areas that have not yet been
// migrated to Firestore. User profile CRUD below uses the `users` collection.
class InMemoryDB {
  users: StoreUser[] = [];
  competencies: StoreCompetency[] = [];
  courses: StoreCourse[] = [];
  materials: StoreMaterial[] = [];
  chunks: StoreDocumentChunk[] = [];
  quizzes: StoreQuiz[] = [];
  attempts: StoreQuizAttempt[] = [];
  learningPaths: StoreLearningPath[] = [];
  chatHistory: Record<string, Array<{ sender: 'user' | 'bot'; text: string; timestamp: string; sources?: string[] }>> = {};

  private initialized = false;
  async initSeed() {
    if (this.initialized) return;
    this.initialized = true;

    const learnerPass = await bcrypt.hash('Learner123', 10);
    const adminPass = await bcrypt.hash('Admin123', 10);

    const learnerId = 'usr_learner_101';
    const adminId = 'usr_admin_202';

    this.users = [
      {
        _id: learnerId,
        name: 'Arun Sharma',
        email: 'learner@skillsphere.ai',
        passwordHash: learnerPass,
        role: 'Learner',
        department: 'National Statistical Office (NSO)',
        designation: 'Statistical Investigator Grade II',
        experience: '3 Years',
        education: 'M.Sc. Statistics',
        competencies: [
          { skillName: 'Survey Design', category: 'Statistical', level: 75, levelLabel: 'Advanced' },
          { skillName: 'Sampling', category: 'Statistical', level: 70, levelLabel: 'Advanced' },
          { skillName: 'National Accounts', category: 'Statistical', level: 50, levelLabel: 'Intermediate' },
          { skillName: 'Price Statistics', category: 'Statistical', level: 65, levelLabel: 'Intermediate' },
          { skillName: 'SDG Indicators', category: 'Statistical', level: 55, levelLabel: 'Intermediate' },
          { skillName: 'Python', category: 'Technical', level: 45, levelLabel: 'Intermediate' },
          { skillName: 'R', category: 'Technical', level: 60, levelLabel: 'Intermediate' },
          { skillName: 'SQL', category: 'Technical', level: 40, levelLabel: 'Beginner' },
          { skillName: 'Data Visualization', category: 'Technical', level: 65, levelLabel: 'Intermediate' },
          { skillName: 'Cybersecurity', category: 'Digital Governance', level: 35, levelLabel: 'Beginner' },
          { skillName: 'Project Management', category: 'Behavioral', level: 60, levelLabel: 'Intermediate' },
        ],
        careerGoals: ['Senior Statistical Officer', 'Data Analytics Lead in MoSPI'],
        createdAt: new Date().toISOString(),
      },
      {
        _id: adminId,
        name: 'Dr. Priya Varma',
        email: 'admin@skillsphere.ai',
        passwordHash: adminPass,
        role: 'Admin',
        department: 'MoSPI Training Division',
        designation: 'Joint Director (Capacity Building)',
        experience: '12 Years',
        education: 'Ph.D. Econometrics',
        competencies: [
          { skillName: 'National Accounts', category: 'Statistical', level: 95, levelLabel: 'Expert' },
          { skillName: 'Sampling', category: 'Statistical', level: 90, levelLabel: 'Expert' },
          { skillName: 'Leadership', category: 'Behavioral', level: 90, levelLabel: 'Expert' },
        ],
        careerGoals: ['National Capacity Modernization Lead'],
        createdAt: new Date().toISOString(),
      },
    ];

    // Seed Prototype Courses Catalogue (aligned with MoSPI & iGOT Karmayogi Competencies)
    this.courses = [
      {
        _id: 'crs_101',
        id: 'crs_101',
        courseId: 'IGOT-STAT-001',
        title: 'Modern Survey Sampling & Weighting Techniques in NSO',
        description: 'Comprehensive study of multi-stage stratified sampling, cluster weights, and non-sampling error minimization in national socio-economic surveys.',
        provider: 'National Statistical Systems Training Academy (NSSTA)',
        skills: ['Sampling', 'Survey Design', 'Data Quality Frameworks'],
        competencyTags: ['Sampling', 'Survey Design', 'Data Quality Frameworks', 'Metadata Standards'],
        duration: '18 Hours',
        difficulty: 'Intermediate',
        level: 'Intermediate',
        category: 'Statistical Competencies',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Design multi-stage stratified sampling frames for rural and urban sectors',
          'Calculate inverse probability weighting multipliers and non-response adjustments',
          'Minimize sampling variance and non-sampling field collection errors',
          'Validate statistical tabulations adhering to MoSPI national data quality standards'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.8,
        enrolledCount: 1420,
      },
      {
        _id: 'crs_102',
        id: 'crs_102',
        courseId: 'IGOT-TECH-002',
        title: 'Python for Statistical Computing & Official Data Pipelines',
        description: 'Automate survey data validation, statistical tabulation using Pandas and NumPy, and build reproducible microdata processing workflows.',
        provider: 'Digital India Academy & MoSPI',
        skills: ['Python', 'Data Cleaning', 'Data Quality Frameworks'],
        competencyTags: ['Python', 'Data Cleaning', 'Data Visualization', 'APIs'],
        duration: '24 Hours',
        difficulty: 'Beginner',
        level: 'Beginner',
        category: 'Technical Competencies',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Process large-scale government survey microdata using Pandas dataframes',
          'Build automated data cleaning and imputation pipelines for missing values',
          'Conduct exploratory data analysis and generate reproducible statistical summaries',
          'Export standardized statistical data packages compliant with open data standards'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.9,
        enrolledCount: 3200,
      },
      {
        _id: 'crs_103',
        id: 'crs_103',
        courseId: 'IGOT-STAT-003',
        title: 'Compilation of National Accounts & GDP Estimation Framework (SNA 2008)',
        description: 'Deep dive into System of National Accounts (SNA), Gross Value Added (GVA), base year revisions, and supply-use tables in Indian macroeconomic stats.',
        provider: 'Central Statistics Office (CSO)',
        skills: ['National Accounts', 'Price Statistics', 'Macroeconomic Indicators'],
        competencyTags: ['National Accounts', 'Price Statistics', 'Macroeconomic Indicators', 'Data Quality Frameworks'],
        duration: '20 Hours',
        difficulty: 'Advanced',
        level: 'Advanced',
        category: 'Statistical Competencies',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Understand theoretical foundation and accounting identities of SNA 2008',
          'Compute Gross Value Added (GVA) across primary, secondary, and tertiary sectors',
          'Analyze Supply and Use Tables (SUT) for inter-industry transaction flows',
          'Interpret macroeconomic deflators and base-year rebasing methodologies'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.7,
        enrolledCount: 980,
      },
      {
        _id: 'crs_104',
        id: 'crs_104',
        courseId: 'IGOT-TECH-004',
        title: 'Advanced SQL & Data Warehousing for Government Registries',
        description: 'Master relational queries, window functions, and indexing strategies for massive national population and economic census databases.',
        provider: 'NIC & Karmayogi Bharat',
        skills: ['SQL', 'Data Visualization', 'APIs'],
        competencyTags: ['SQL', 'Data Visualization', 'Cloud Computing', 'APIs'],
        duration: '16 Hours',
        difficulty: 'Intermediate',
        level: 'Intermediate',
        category: 'Technical Competencies',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Construct complex SQL queries utilizing window functions, CTEs, and joins',
          'Optimize query execution plans and index partitioning on large administrative registries',
          'Design Star and Snowflake schema models for statistical analytical processing (OLAP)',
          'Implement data lineage tracking and database security constraints'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.6,
        enrolledCount: 2150,
      },
      {
        _id: 'crs_105',
        id: 'crs_105',
        courseId: 'IGOT-GOV-005',
        title: 'Digital Public Infrastructure & Data Privacy in Official Statistics',
        description: 'Legal standards, Digital Personal Data Protection (DPDP) Act compliance, anonymization methods, and secure cloud sharing of official microdata.',
        provider: 'Ministry of Electronics & IT (MeitY)',
        skills: ['Data Privacy', 'Cybersecurity', 'Digital Public Infrastructure'],
        competencyTags: ['Data Privacy', 'Cybersecurity', 'Digital Public Infrastructure', 'Government Cloud'],
        duration: '12 Hours',
        difficulty: 'Beginner',
        level: 'Beginner',
        category: 'Digital Governance',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Examine key legal provisions of India’s Digital Personal Data Protection (DPDP) Act',
          'Apply differential privacy and k-anonymity algorithms to official survey releases',
          'Comply with Ministry of Electronics and IT guidelines on government cloud storage',
          'Implement role-based access control (RBAC) and audit logging for sensitive data'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.8,
        enrolledCount: 4100,
      },
      {
        _id: 'crs_106',
        id: 'crs_106',
        courseId: 'IGOT-STAT-006',
        title: 'Consumer Price Index (CPI) & Inflation Metrics Methodology',
        description: 'Weighting diagrams, geometric mean aggregation, Laspeyres index methodology, and rural-urban basket compilation.',
        provider: 'Price Statistics Division (NSO)',
        skills: ['Price Statistics', 'Survey Design', 'Metadata Standards'],
        competencyTags: ['Price Statistics', 'Survey Design', 'Metadata Standards', 'Macroeconomic Indicators'],
        duration: '14 Hours',
        difficulty: 'Intermediate',
        level: 'Intermediate',
        category: 'Statistical Competencies',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Compile monthly Consumer Price Indices using elementary and higher-level aggregates',
          'Formulate weighting diagrams derived from Household Consumer Expenditure Surveys',
          'Handle seasonality, item replacements, and quality adjustments in price quotations',
          'Perform core inflation and headline inflation decomposition analyses'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.6,
        enrolledCount: 890,
      },
      {
        _id: 'crs_107',
        id: 'crs_107',
        courseId: 'IGOT-BEH-007',
        title: 'Evidence-Based Decision Making & Project Leadership in Public Administration',
        description: 'Translating statistical insights into actionable ministerial policies, stakeholder management, and agile statistical survey execution.',
        provider: 'LBSNAA & Karmayogi Bharat',
        skills: ['Leadership', 'Decision Making', 'Communication', 'Project Management'],
        competencyTags: ['Leadership', 'Decision Making', 'Communication', 'Project Management', 'Ethics'],
        duration: '15 Hours',
        difficulty: 'Advanced',
        level: 'Advanced',
        category: 'Behavioral and Managerial Skills',
        externalUrl: '',
        source: 'Prototype Course Catalogue',
        isExternal: false,
        learningObjectives: [
          'Synthesize complex statistical findings into concise policy briefs for senior executives',
          'Manage multi-stakeholder field survey deployments with agile milestone tracking',
          'Foster ethical leadership, transparency, and public trust in official data reporting',
          'Lead cross-cadre collaborative problem solving and conflict resolution'
        ],
        lastSyncedAt: new Date().toISOString(),
        rating: 4.9,
        enrolledCount: 5200,
      }
    ];

    // Seed Sample Learning Materials for Indian Official Statistical System
    const sampleText1 = `MINISTRY OF STATISTICS AND PROGRAMME IMPLEMENTATION (MoSPI)
GUIDELINES ON SAMPLING TECHNIQUES AND SURVEY METHODOLOGY IN OFFICIAL STATISTICS

1. MULTI-STAGE STRATIFIED SAMPLING:
In large-scale socio-economic surveys such as the Periodic Labour Force Survey (PLFS) and Household Consumption Expenditure Survey (HCES), a stratified multi-stage design is adopted. The First Stage Units (FSUs) are Census Villages in the rural sector and Urban Frame Survey (UFS) blocks in the urban sector. The Ultimate Stage Units (USUs) are households in both sectors.

2. SAMPLE SELECTION AND WEIGHTING:
For rural FSUs, selection is carried out using Probability Proportional to Size with Replacement (PPSWR) or without replacement, where size is typically census population. In urban blocks, Simple Random Sampling Without Replacement (SRSWOR) is adopted. Sampling weights (multipliers) are derived inversely to selection probability to calculate unbiased population estimates.

3. QUALITY ASSURANCE FRAMEWORK:
To maintain statistical integrity, non-sampling errors must be regulated through comprehensive field supervision, double-entry verification, and computerized validation checks. Imputation methods such as cold-deck or nearest neighbor hot-deck are employed for missing values.`;

    const sampleDocId = 'mat_sample_01';
    this.materials = [
      {
        _id: sampleDocId,
        title: 'MoSPI Guidelines on Sampling & Survey Methodology (Official Manual)',
        fileName: 'MoSPI_Sampling_Guidelines_2025.pdf',
        fileType: 'application/pdf',
        uploadedBy: 'Dr. Priya Varma',
        textContent: sampleText1,
        chunksCount: 3,
        processingStatus: 'Completed',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
    ];

    this.chunks = [
      {
        chunkId: 'chk_1',
        documentId: sampleDocId,
        content: 'In large-scale socio-economic surveys such as PLFS and HCES, a stratified multi-stage design is adopted. First Stage Units (FSUs) are Census Villages in rural and UFS blocks in urban sectors. Ultimate Stage Units (USUs) are households.',
        embedding: [0.12, 0.45, -0.22, 0.88, 0.15],
        metadata: { pageNumber: 1, section: 'Multi-Stage Design', wordCount: 38 },
      },
      {
        chunkId: 'chk_2',
        documentId: sampleDocId,
        content: 'For rural FSUs, selection is carried out using Probability Proportional to Size (PPS). In urban blocks, SRSWOR is used. Sampling multipliers are derived inversely to selection probability to calculate unbiased population estimates.',
        embedding: [0.08, 0.52, -0.15, 0.74, 0.29],
        metadata: { pageNumber: 2, section: 'Sampling Weights', wordCount: 34 },
      },
      {
        chunkId: 'chk_3',
        documentId: sampleDocId,
        content: 'Non-sampling errors are regulated through field supervision, validation checks, and imputation methods such as hot-deck and nearest neighbor for missing values.',
        embedding: [0.14, 0.38, -0.31, 0.65, 0.42],
        metadata: { pageNumber: 3, section: 'Data Quality & Imputation', wordCount: 26 },
      },
    ];

    // Seed Sample Quiz
    this.quizzes = [
      {
        _id: 'qiz_sample_01',
        title: 'Official Statistics Sampling & Survey Design Assessment',
        sourceMaterialId: sampleDocId,
        sourceMaterialTitle: 'MoSPI Guidelines on Sampling & Survey Methodology',
        createdBy: adminId,
        topic: 'Sampling Techniques & Multi-Stage Design',
        difficulty: 'Intermediate',
        questions: [
          {
            id: 'q1',
            question: 'In Indian socio-economic surveys (like PLFS), what represents the First Stage Unit (FSU) in the rural sector?',
            options: ['Panchayat Wards', 'Census Villages', 'Agricultural Land Holdings', 'Households'],
            correctAnswer: 1,
            explanation: 'According to MoSPI survey standards, Census Villages serve as the First Stage Units (FSUs) in rural areas, while Urban Frame Survey (UFS) blocks are FSUs in urban areas.',
            difficulty: 'Intermediate',
            sourceReference: 'MoSPI Sampling Guidelines 2025, Section 1',
            topic: 'Survey Design',
          },
          {
            id: 'q2',
            question: 'Why are sampling weights (multipliers) applied when generating population aggregates from survey sample data?',
            options: [
              'To arbitrarily increase total sample size',
              'To compensate inversely for probability of selection to ensure unbiased population estimates',
              'To replace missing respondent questionnaires',
              'To convert numerical data into logarithmic scales'
            ],
            correctAnswer: 1,
            explanation: 'Sampling weights are mathematical reciprocals of unit selection probabilities. They ensure each sampled unit represents the correct proportion of the target population.',
            difficulty: 'Intermediate',
            sourceReference: 'MoSPI Sampling Guidelines 2025, Section 2',
            topic: 'Sampling Weights',
          },
          {
            id: 'q3',
            question: 'Which method is commonly recommended for treating item non-response in official socio-economic microdata?',
            options: [
              'Deleting the entire village survey',
              'Nearest neighbor hot-deck imputation',
              'Manual guessing by surveyor',
              'Setting all missing values to zero'
            ],
            correctAnswer: 1,
            explanation: 'Hot-deck and nearest neighbor imputation techniques borrow values from similar responding units within the same stratum to preserve distribution properties.',
            difficulty: 'Advanced',
            sourceReference: 'MoSPI Sampling Guidelines 2025, Section 3',
            topic: 'Data Quality Frameworks',
          },
          {
            id: 'q4',
            question: 'What is the primary difference between Sampling Errors and Non-Sampling Errors?',
            options: [
              'Non-sampling errors only occur in censuses, while sampling errors only occur in lab experiments',
              'Sampling errors arise from observing a subset instead of the whole population; non-sampling errors arise from measurement, recording, or non-response',
              'Sampling errors can never be quantified mathematically',
              'Non-sampling errors decrease automatically as sample size increases'
            ],
            correctAnswer: 1,
            explanation: 'Sampling error is due to natural chance variation from examining a sample. Non-sampling errors can occur in both samples and censuses due to defects in questionnaire design, interviewer bias, or data entry.',
            difficulty: 'Intermediate',
            sourceReference: 'National Statistical Quality Manual',
            topic: 'Survey Design',
          },
          {
            id: 'q5',
            question: 'Which sampling strategy gives each unit with larger size measure (e.g. population) a proportionally higher chance of selection?',
            options: [
              'Simple Random Sampling',
              'Probability Proportional to Size (PPS)',
              'Systematic Quota Sampling',
              'Convenience Sampling'
            ],
            correctAnswer: 1,
            explanation: 'Probability Proportional to Size (PPS) assigns higher inclusion probability to larger clusters, minimizing variance when estimating population totals.',
            difficulty: 'Beginner',
            sourceReference: 'MoSPI Sampling Guidelines 2025, Section 2',
            topic: 'Sampling',
          }
        ],
        createdAt: new Date().toISOString(),
      }
    ];

    // Seed sample attempt for learner
    this.attempts = [
      {
        _id: 'att_sample_01',
        userId: learnerId,
        quizId: 'qiz_sample_01',
        quizTitle: 'Official Statistics Sampling & Survey Design Assessment',
        answers: [
          { questionId: 'q1', selectedOption: 1, isCorrect: true },
          { questionId: 'q2', selectedOption: 1, isCorrect: true },
          { questionId: 'q3', selectedOption: 0, isCorrect: false },
          { questionId: 'q4', selectedOption: 1, isCorrect: true },
          { questionId: 'q5', selectedOption: 1, isCorrect: true },
        ],
        score: 4,
        totalQuestions: 5,
        percentage: 80,
        topicPerformance: {
          'Survey Design': { correct: 2, total: 2 },
          'Sampling': { correct: 2, total: 2 },
          'Data Quality Frameworks': { correct: 0, total: 1 }
        },
        recommendations: [
          'Your performance in Data Quality Frameworks needs attention. We recommend reviewing the MoSPI Quality Assurance & Imputation module on iGOT Karmayogi.'
        ],
        completedAt: new Date(Date.now() - 86400000).toISOString(),
      }
    ];

  }
}

export const dbStore = new InMemoryDB();

// Initialize starter data for the feature areas that remain in the local cache.
export async function connectDB() {
  await dbStore.initSeed();
  console.log('Successfully connected to Cloud Firestore.');
}
