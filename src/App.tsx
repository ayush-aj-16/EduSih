import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Learner Layout & Pages
import { LearnerLayout } from './components/dashboard/LearnerLayout';
import { LearnerDashboard } from './pages/learner/LearnerDashboard';
import { MyCompetencies } from './pages/learner/MyCompetencies';
import { SkillGapAnalysisPage } from './pages/learner/SkillGapAnalysisPage';
import { PersonalizedLearningPathPage } from './pages/learner/PersonalizedLearningPathPage';
import { ExploreCoursesPage } from './pages/learner/ExploreCoursesPage';
import { LearningMaterialsPage } from './pages/learner/LearningMaterialsPage';
import { QuizGeneratorPage } from './pages/learner/QuizGeneratorPage';
import { AssessmentsHistoryPage } from './pages/learner/AssessmentsHistoryPage';
import { AIAssistantPage } from './pages/learner/AIAssistantPage';
import { ProfilePage } from './pages/learner/ProfilePage';
import { CourseDetailsPage } from './pages/learner/CourseDetailsPage';

// Admin Layout & Pages
import { AdminLayout } from './components/dashboard/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Authentication */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Learner Protected Routes */}
          <Route
            path="/learner"
            element={
              <ProtectedRoute allowedRole="Learner">
                <LearnerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<LearnerDashboard />} />
            <Route path="competencies" element={<MyCompetencies />} />
            <Route path="skill-gap" element={<SkillGapAnalysisPage />} />
            <Route path="learning-path" element={<PersonalizedLearningPathPage />} />
            <Route path="courses" element={<ExploreCoursesPage />} />
            <Route path="courses/:id" element={<CourseDetailsPage />} />
            <Route path="materials" element={<LearningMaterialsPage />} />
            <Route path="quiz-generator" element={<QuizGeneratorPage />} />
            <Route path="assessments" element={<AssessmentsHistoryPage />} />
            <Route path="ai-assistant" element={<AIAssistantPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="Admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="competencies" element={<AdminDashboard />} />
            <Route path="skill-gap" element={<AdminDashboard />} />
            <Route path="materials" element={<LearningMaterialsPage />} />
            <Route path="quizzes" element={<QuizGeneratorPage />} />
            <Route path="courses" element={<ExploreCoursesPage />} />
            <Route path="igot" element={<ExploreCoursesPage />} />
            <Route path="reports" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminAnalyticsPage />} />
          </Route>

          {/* Top-level Course Details Route */}
          <Route
            path="/courses/:id"
            element={
              <ProtectedRoute allowedRole="Learner">
                <LearnerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CourseDetailsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
