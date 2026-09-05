export interface UserCompetency {
  skillName: string;
  category: string;
  level: number;
  levelLabel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'Learner' | 'Admin';
  department: string;
  designation: string;
  experience: string;
  education: string;
  competencies: UserCompetency[];
  careerGoals: string[];
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}

export interface SkillGapItem {
  skillName: string;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  description: string;
}

export interface SkillGapResult {
  currentRole: string;
  targetRole: string;
  careerGoal: string;
  overallScore: number;
  strengths: Array<{ skillName: string; level: number; category: string }>;
  gaps: SkillGapItem[];
  missingSkills: string[];
  recommendations: string[];
  analyzedAt: string;
}

export interface CourseSourceInfo {
  isLive: boolean;
  isFallback: boolean;
  message?: string;
  sourceName: string;
}

export interface Course {
  _id?: string;
  id?: string;
  courseId?: string;
  externalCourseId?: string;
  title: string;
  description: string;
  provider: string;
  skills: string[];
  competencyTags: string[];
  duration: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  externalUrl?: string;
  source: string;
  isExternal?: boolean;
  thumbnail?: string;
  learningObjectives?: string[];
  lastSyncedAt?: string;
  rating?: number;
  enrolledCount?: number;
  matchScore?: number;
  matchReason?: string;
  matchedGaps?: string[];
}

export interface LearningPhase {
  phaseNumber: number;
  name: string;
  description: string;
  courses: Course[];
}

export interface LearningPath {
  _id: string;
  userId: string;
  goal: string;
  phases: LearningPhase[];
  progress: number;
  createdAt: string;
}

export interface LearningMaterial {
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

export interface DocumentChunk {
  chunkId: string;
  documentId: string;
  content: string;
  metadata: {
    pageNumber?: number;
    section?: string;
    wordCount: number;
  };
}

export interface MCQQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  sourceReference: string;
  topic: string;
}

export interface Quiz {
  _id: string;
  title: string;
  sourceMaterialId?: string;
  sourceMaterialTitle?: string;
  createdBy: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  questions: MCQQuestion[];
  createdAt: string;
}

export interface QuizAttempt {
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

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  sources?: string[];
}
