import mongoose, { Schema, Document } from 'mongoose';

// User Schema
export interface IUser extends Document {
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
    level: number;
    levelLabel: string;
  }>;
  careerGoals: string[];
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['Learner', 'Admin'], default: 'Learner' },
  department: { type: String, default: 'General Administration' },
  designation: { type: String, default: 'Statistical Officer' },
  experience: { type: String, default: '2-5 Years' },
  education: { type: String, default: 'Graduate' },
  competencies: [
    {
      skillName: String,
      category: String,
      level: Number,
      levelLabel: String,
    },
  ],
  careerGoals: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

// Competency Schema
export interface ICompetency extends Document {
  userId: string;
  skillName: string;
  category: string;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  lastUpdated: Date;
}

const CompetencySchema = new Schema<ICompetency>({
  userId: { type: String, required: true, index: true },
  skillName: { type: String, required: true },
  category: { type: String, required: true },
  currentLevel: { type: Number, required: true },
  requiredLevel: { type: Number, required: true },
  gap: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now },
});

// SkillGapAnalysis Schema
export interface ISkillGapAnalysis extends Document {
  userId: string;
  currentRole: string;
  targetRole: string;
  strengths: Array<{ skillName: string; level: number; category: string }>;
  gaps: Array<{ skillName: string; currentLevel: number; requiredLevel: number; gap: number; priority: string; category: string }>;
  missingSkills: string[];
  recommendations: string[];
  overallScore: number;
  createdAt: Date;
}

const SkillGapAnalysisSchema = new Schema<ISkillGapAnalysis>({
  userId: { type: String, required: true, index: true },
  currentRole: { type: String, required: true },
  targetRole: { type: String, required: true },
  strengths: [{ skillName: String, level: Number, category: String }],
  gaps: [
    {
      skillName: String,
      currentLevel: Number,
      requiredLevel: Number,
      gap: Number,
      priority: { type: String, enum: ['High', 'Medium', 'Low'] },
      category: String,
    },
  ],
  missingSkills: [String],
  recommendations: [String],
  overallScore: Number,
  createdAt: { type: Date, default: Date.now },
});

// Course Schema
export interface ICourse extends Document {
  courseId: string;
  externalCourseId?: string;
  title: string;
  description: string;
  provider: string;
  competencyTags: string[];
  skills: string[];
  duration: string;
  level: string;
  difficulty?: string;
  category: string;
  externalUrl?: string;
  source: string;
  isExternal: boolean;
  learningObjectives?: string[];
  lastSyncedAt?: Date;
  rating: number;
  enrolledCount: number;
}

const CourseSchema = new Schema<ICourse>({
  courseId: { type: String, required: true, unique: true, index: true },
  externalCourseId: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  provider: { type: String, required: true },
  competencyTags: [{ type: String }],
  skills: [String],
  duration: { type: String, required: true },
  level: { type: String, default: 'Intermediate' },
  difficulty: { type: String, default: 'Intermediate' },
  category: { type: String, required: true },
  externalUrl: { type: String, default: '' },
  source: { type: String, default: 'Prototype Course Catalogue' },
  isExternal: { type: Boolean, default: false },
  learningObjectives: [{ type: String }],
  lastSyncedAt: { type: Date, default: Date.now },
  rating: { type: Number, default: 4.5 },
  enrolledCount: { type: Number, default: 0 },
});

// LearningPath Schema
export interface ILearningPath extends Document {
  userId: string;
  goal: string;
  phases: Array<{
    phaseNumber: number;
    name: string;
    description: string;
    courses: any[];
  }>;
  recommendedCourses: string[];
  progress: number;
  createdAt: Date;
}

const LearningPathSchema = new Schema<ILearningPath>({
  userId: { type: String, required: true, index: true },
  goal: { type: String, required: true },
  phases: [
    {
      phaseNumber: Number,
      name: String,
      description: String,
      courses: [Schema.Types.Mixed],
    },
  ],
  recommendedCourses: [String],
  progress: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// LearningMaterial Schema
export interface ILearningMaterial extends Document {
  title: string;
  fileName: string;
  fileType: string;
  uploadedBy: string;
  textContent: string;
  chunksCount: number;
  processingStatus: string;
  createdAt: Date;
}

const LearningMaterialSchema = new Schema<ILearningMaterial>({
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  textContent: { type: String, required: true },
  chunksCount: { type: Number, default: 0 },
  processingStatus: { type: String, enum: ['Processing', 'Completed', 'Failed'], default: 'Processing' },
  createdAt: { type: Date, default: Date.now },
});

// DocumentChunk Schema
export interface IDocumentChunk extends Document {
  documentId: string;
  content: string;
  embedding: number[];
  metadata: {
    pageNumber?: number;
    section?: string;
    wordCount?: number;
  };
}

const DocumentChunkSchema = new Schema<IDocumentChunk>({
  documentId: { type: String, required: true, index: true },
  content: { type: String, required: true },
  embedding: { type: [Number], index: true }, // For vector search index
  metadata: {
    pageNumber: Number,
    section: String,
    wordCount: Number,
  },
});

// Quiz Schema
export interface IQuiz extends Document {
  title: string;
  sourceMaterialId?: string;
  sourceMaterialTitle?: string;
  createdBy: string;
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
  difficulty: string;
  topic: string;
  createdAt: Date;
}

const QuizSchema = new Schema<IQuiz>({
  title: { type: String, required: true },
  sourceMaterialId: { type: String },
  sourceMaterialTitle: { type: String },
  createdBy: { type: String, required: true },
  questions: [
    {
      id: String,
      question: String,
      options: [String],
      correctAnswer: Number,
      explanation: String,
      difficulty: String,
      sourceReference: String,
      topic: String,
    },
  ],
  difficulty: { type: String, default: 'Intermediate' },
  topic: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// QuizAttempt Schema
export interface IQuizAttempt extends Document {
  userId: string;
  quizId: string;
  answers: Array<{
    questionId: string;
    selectedOption: number;
    isCorrect: boolean;
  }>;
  score: number;
  percentage: number;
  topicPerformance: Record<string, { correct: number; total: number }>;
  startedAt: Date;
  completedAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>({
  userId: { type: String, required: true, index: true },
  quizId: { type: String, required: true },
  answers: [
    {
      questionId: String,
      selectedOption: Number,
      isCorrect: Boolean,
    },
  ],
  score: Number,
  percentage: Number,
  topicPerformance: Schema.Types.Mixed,
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: Date.now },
});

// CourseProgress Schema
export interface ICourseProgress extends Document {
  userId: string;
  courseId: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  progress: number;
  completedAt?: Date;
}

const CourseProgressSchema = new Schema<ICourseProgress>({
  userId: { type: String, required: true, index: true },
  courseId: { type: String, required: true },
  status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
  progress: { type: Number, default: 0 },
  completedAt: Date,
});

// ChatHistory Schema
export interface IChatHistory extends Document {
  userId: string;
  messages: Array<{
    sender: 'user' | 'bot';
    text: string;
    sources?: string[];
    timestamp: Date;
  }>;
  createdAt: Date;
}

const ChatHistorySchema = new Schema<IChatHistory>({
  userId: { type: String, required: true, index: true },
  messages: [
    {
      sender: { type: String, enum: ['user', 'bot'] },
      text: String,
      sources: [String],
      timestamp: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const CompetencyModel = mongoose.models.Competency || mongoose.model<ICompetency>('Competency', CompetencySchema);
export const SkillGapModel = mongoose.models.SkillGapAnalysis || mongoose.model<ISkillGapAnalysis>('SkillGapAnalysis', SkillGapAnalysisSchema);
export const CourseModel = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
export const LearningPathModel = mongoose.models.LearningPath || mongoose.model<ILearningPath>('LearningPath', LearningPathSchema);
export const LearningMaterialModel = mongoose.models.LearningMaterial || mongoose.model<ILearningMaterial>('LearningMaterial', LearningMaterialSchema);
export const DocumentChunkModel = mongoose.models.DocumentChunk || mongoose.model<IDocumentChunk>('DocumentChunk', DocumentChunkSchema);
export const QuizModel = mongoose.models.Quiz || mongoose.model<IQuiz>('Quiz', QuizSchema);
export const QuizAttemptModel = mongoose.models.QuizAttempt || mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
export const CourseProgressModel = mongoose.models.CourseProgress || mongoose.model<ICourseProgress>('CourseProgress', CourseProgressSchema);
export const ChatHistoryModel = mongoose.models.ChatHistory || mongoose.model<IChatHistory>('ChatHistory', ChatHistorySchema);
