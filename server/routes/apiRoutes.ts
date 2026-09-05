import { Router } from 'express';
import multer from 'multer';
import { authenticateToken, requireRole } from '../middleware/auth';
import * as controllers from '../controllers/apiControllers';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max
});

const router = Router();

// ==================== AUTH ROUTES ====================
router.post('/auth/register', controllers.register);
router.post('/auth/login', controllers.login);
router.get('/auth/profile', authenticateToken, controllers.getProfile);

// ==================== USER ROUTES ====================
router.get('/users/profile', authenticateToken, controllers.getProfile);
router.put('/users/profile', authenticateToken, controllers.updateProfile);

// ==================== COMPETENCIES ROUTES ====================
router.get('/competencies', authenticateToken, controllers.getCompetencies);
router.post('/competencies', authenticateToken, controllers.addCompetency);
router.put('/competencies/:id', authenticateToken, controllers.updateCompetency);

// ==================== SKILL GAP ROUTES ====================
router.post('/skill-gap/analyze', authenticateToken, controllers.analyzeSkillGap);
router.get('/skill-gap/history', authenticateToken, controllers.getSkillGapHistory);

// ==================== LEARNING PATH ROUTES ====================
router.post('/learning-path/generate', authenticateToken, controllers.generateLearningPath);
router.get('/learning-path', authenticateToken, controllers.getLearningPath);

// ==================== COURSES & IGOT ROUTES ====================
router.get('/courses', controllers.getCourses);
router.get('/courses/recommended', authenticateToken, controllers.getRecommendedCourses);
router.get('/courses/:id', controllers.getCourseById);
router.get('/igot/courses', controllers.getCourses);
router.get('/igot/courses/:id', controllers.getCourseById);
router.get('/igot/recommendations', authenticateToken, controllers.getRecommendedCourses);

// ==================== LEARNING MATERIALS ROUTES ====================
router.post('/materials/upload', authenticateToken, upload.single('file'), controllers.uploadMaterial);
router.get('/materials', controllers.getMaterials);
router.get('/materials/:id', controllers.getMaterialById);
router.delete('/materials/:id', authenticateToken, controllers.deleteMaterial);

// ==================== QUIZ ROUTES ====================
router.post('/quiz/generate', authenticateToken, controllers.generateQuiz);
router.get('/quiz', controllers.getQuizzes);
router.get('/quiz/attempts/history', authenticateToken, controllers.getQuizAttempts);
router.get('/quiz/:id', controllers.getQuizById);
router.post('/quiz/:id/submit', authenticateToken, controllers.submitQuiz);

// ==================== AI ASSISTANT ROUTES ====================
router.post('/ai/chat', authenticateToken, controllers.chatWithAI);
router.get('/ai/chat/history', authenticateToken, controllers.getChatHistory);

// ==================== ADMIN ROUTES ====================
router.get('/admin/dashboard', authenticateToken, requireRole(['Admin']), controllers.getAdminDashboard);
router.get('/admin/users', authenticateToken, requireRole(['Admin']), controllers.getAdminUsers);
router.get('/admin/analytics', authenticateToken, requireRole(['Admin']), controllers.getAdminAnalytics);

export default router;
