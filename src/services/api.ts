import axios from 'axios';
import { AuthResponse, User, SkillGapResult, Course, CourseSourceInfo, LearningPath, LearningMaterial, Quiz, QuizAttempt, ChatMessage } from '../types';

const API_BASE_URL = '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('skillsphere_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor to handle unauthorized / expired tokens
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register') && window.location.pathname !== '/') {
        // Token invalid, clear local storage
        localStorage.removeItem('skillsphere_token');
        localStorage.removeItem('skillsphere_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (data: any) => api.post<AuthResponse>('/auth/login', data),
  register: (data: any) => api.post<AuthResponse>('/auth/register', data),
  getProfile: () => api.get<{ success: boolean; user: User }>('/auth/profile'),
  updateProfile: (data: any) => api.put<{ success: boolean; user: User }>('/users/profile', data),
};

// Competency APIs
export const competencyAPI = {
  getCompetencies: () => api.get<{ success: boolean; competencies: any[] }>('/competencies'),
  addCompetency: (data: { skillName: string; category: string; level: number }) => api.post('/competencies', data),
  updateCompetency: (id: string, data: { skillName: string; level: number }) => api.put(`/competencies/${id}`, data),
};

// Skill Gap APIs
export const skillGapAPI = {
  analyze: (data: { currentRole?: string; targetRole?: string; careerGoal?: string }) =>
    api.post<{ success: boolean; analysis: SkillGapResult }>('/skill-gap/analyze', data),
  getHistory: () => api.get<{ success: boolean; history: SkillGapResult[] }>('/skill-gap/history'),
};

// Learning Path APIs
export const learningPathAPI = {
  getLearningPath: () => api.get<{ success: boolean; learningPath: LearningPath }>('/learning-path'),
  generateLearningPath: (data: { goal?: string; targetRole?: string }) =>
    api.post<{ success: boolean; learningPath: LearningPath }>('/learning-path/generate', data),
};

// Course & iGOT APIs
export const courseAPI = {
  getCourses: (params?: { category?: string; search?: string; competencyTag?: string }) =>
    api.get<{ success: boolean; count: number; courses: Course[]; sourceInfo?: CourseSourceInfo }>('/courses', { params }),
  getRecommended: () =>
    api.get<{ success: boolean; recommendations: Course[]; sourceInfo?: CourseSourceInfo }>('/courses/recommended'),
  getCourseById: (id: string) =>
    api.get<{ success: boolean; course: Course; message?: string; igotCatalogUrl?: string }>(`/courses/${id}`),
  getIGOTCourses: (params?: { category?: string; search?: string; competencyTag?: string }) =>
    api.get<{ success: boolean; count: number; courses: Course[]; sourceInfo?: CourseSourceInfo }>('/igot/courses', { params }),
  getIGOTRecommendations: () =>
    api.get<{ success: boolean; recommendations: Course[]; sourceInfo?: CourseSourceInfo }>('/igot/recommendations'),
};

// Learning Materials APIs
export const materialAPI = {
  getMaterials: () => api.get<{ success: boolean; count: number; materials: LearningMaterial[] }>('/materials'),
  getMaterialById: (id: string) => api.get<{ success: boolean; material: LearningMaterial; chunks: any[] }>(`/materials/${id}`),
  uploadMaterial: (formData: FormData) =>
    api.post<{ success: boolean; message: string; material: LearningMaterial }>('/materials/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  uploadTextMaterial: (data: { title: string; textContent: string; fileName?: string }) =>
    api.post<{ success: boolean; message: string; material: LearningMaterial }>('/materials/upload', data),
  deleteMaterial: (id: string) => api.delete(`/materials/${id}`),
};

// Quiz APIs
export const quizAPI = {
  getQuizzes: () => api.get<{ success: boolean; count: number; quizzes: Quiz[] }>('/quiz'),
  getQuizById: (id: string) => api.get<{ success: boolean; quiz: Quiz }>(`/quiz/${id}`),
  generateQuiz: (data: { topic?: string; sourceMaterialId?: string; difficulty?: string; questionCount?: number }) =>
    api.post<{ success: boolean; message: string; quiz: Quiz }>('/quiz/generate', data),
  submitQuiz: (quizId: string, data: { answers: Array<{ questionId: string; selectedOption: number }> }) =>
    api.post<{ success: boolean; result: QuizAttempt; quizReview: any[] }>(`/quiz/${quizId}/submit`, data),
  getAttemptsHistory: () => api.get<{ success: boolean; attempts: QuizAttempt[] }>('/quiz/attempts/history'),
};

// AI Assistant APIs
export const aiAPI = {
  sendMessage: (data: { message: string; documentId?: string }) =>
    api.post<{ success: boolean; reply: string; sources: string[]; timestamp: string }>('/ai/chat', data),
  getHistory: () => api.get<{ success: boolean; history: ChatMessage[] }>('/ai/chat/history'),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get<any>('/admin/dashboard'),
  getUsers: () => api.get<any>('/admin/users'),
  getAnalytics: () => api.get<any>('/admin/analytics'),
};
