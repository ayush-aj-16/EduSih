# SkillSphere AI — project reference

> **Audience:** a developer, product owner, or coding assistant joining the project.  
> **Purpose:** explain what exists today, how it works, and what must not be assumed.

## 1. What this application is

SkillSphere AI is a full-stack learning and competency portal for India’s Official Statistical System. It is framed around MoSPI and iGOT Karmayogi: a learner can maintain a skills profile, see skill gaps for a target role, receive course suggestions and a learning roadmap, upload reference material, generate/complete quizzes, and use a RAG-style chat assistant. An administrator can see aggregate prototype reporting and a user directory.

It is a **working prototype**, not a production-ready government platform. Its primary data store is process memory, its course catalogue is normally seeded demo data, and its AI functionality has rule-based/curated fallbacks when Gemini is unavailable.

## 2. Quick start

```bash
npm install
cp .env.example .env.local
# add GEMINI_API_KEY if Gemini features should use the live model
npm run dev
```

Open `http://localhost:3000`. The server hosts both the API and the Vite development UI. `npm run lint` runs TypeScript checking; it currently passes.

Demo accounts are seeded each time the server starts:

| Role | Email | Password |
| --- | --- | --- |
| Learner | `learner@skillsphere.ai` | `Learner123` |
| Admin | `admin@skillsphere.ai` | `Admin123` |

Never use these accounts or the default JWT secret in a public deployment.

## 3. Architecture and request flow

```text
Browser (React 19 + TypeScript + Tailwind + React Router)
  |  axios requests with Bearer JWT from localStorage
  v
Express server (server.ts, port 3000)
  |-- /api/* routes -> controllers -> Cloud Firestore user profiles + local feature cache
  |                              |-- optional Gemini: chat, embeddings, quiz, roadmap
  |                              `-- optional iGOT API: live course catalogue
  `-- Vite middleware in development / built SPA files in production
```

Important implementation detail: authentication and profile controllers use the Cloud Firestore `users` collection. Remaining feature areas continue to use the local `dbStore` cache until their routes are migrated.

## 4. Repository map

| Location | Responsibility |
| --- | --- |
| `server.ts` | Express boot, body limits (30 MB), database startup, `/api/health`, Vite/production SPA hosting. It currently hard-codes port `3000`. |
| `server/routes/apiRoutes.ts` | Complete HTTP route and middleware map. |
| `server/controllers/apiControllers.ts` | API behaviour and response bodies; this is the main backend business layer. |
| `server/config/db.ts` | Cloud Firestore Admin SDK initialization using the local service-account file, plus starter cache data for unmigrated features. |
| `server/services/skillGapService.ts` | Role benchmarks and deterministic skill-gap calculation. |
| `server/services/igotService.ts` | Optional live iGOT catalogue, 10-minute memory cache, demo-catalogue fallback, recommendation scoring. |
| `server/services/ragService.ts` | Text cleaning, 150-word chunks with 30-word overlap, indexing and similarity retrieval. |
| `server/services/embeddingService.ts` | Gemini embeddings when available; otherwise a 128-dimension local hashed vector. |
| `server/services/aiService.ts` | Gemini prompts for chat/MCQs/roadmaps and deterministic domain fallbacks. |
| `server/middleware/auth.ts` | JWT authentication and role checks. |
| `src/App.tsx` | Browser route map and learner/admin route protection. |
| `src/context/AuthContext.tsx` | Login state, token storage, demo login and profile refresh. |
| `src/services/api.ts` | One typed Axios client and all UI-to-API calls. |
| `src/pages/` | Feature screens; `learner/` and `admin/` separate role experiences. |
| `src/components/dashboard/` | Sidebars/layout shells. `common/` contains shared primitives; `charts/` contains Recharts visualizations. |
| `src/types/index.ts` | Client-side shapes for users, courses, RAG materials, quizzes and chat. |

## 5. User-facing routes

Public: `/`, `/login`, `/register`.

Learner routes (require a Learner JWT):

| Route | What it does |
| --- | --- |
| `/learner` | Dashboard: profile statistics, recommendations, latest assessment and gap summary. |
| `/learner/competencies` | Add/update self-assessed skill levels. |
| `/learner/skill-gap` | Compare the profile against an official role benchmark. |
| `/learner/learning-path` | Read or create a three-phase personalized roadmap. |
| `/learner/courses`, `/courses/:id` | Browse course catalogue and course details. |
| `/learner/materials` | Upload/paste, inspect and delete RAG learning material. |
| `/learner/quiz-generator`, `/learner/assessments` | Generate/take quizzes and review attempts. |
| `/learner/ai-assistant` | RAG-grounded SkillBot chat. |
| `/learner/profile` | Update profile and career goals. |

Admin routes require an Admin JWT. Only `/admin`, `/admin/users` and `/admin/reports` have distinct pages today. Several sidebar links intentionally reuse a dashboard, course, material, quiz or analytics screen; they are navigation placeholders, not separate management features.

## 6. API contract

All API endpoints are under `/api`. Protected endpoints require `Authorization: Bearer <JWT>`. Standard errors use `{ success: false, message: string }`.

| Method and path | Auth | Request / purpose |
| --- | --- | --- |
| `GET /health` | No | Runtime health/version metadata. |
| `POST /auth/register` | No | `name`, `email`, `password`; optional profile fields and `role`. Returns user + 7-day JWT. |
| `POST /auth/login` | No | `email`, `password`. Returns user + 7-day JWT. |
| `GET /auth/profile`, `GET /users/profile` | Yes | Current user profile. |
| `PUT /users/profile` | Yes | Updates name, department, designation, experience, education, career goals. |
| `GET /competencies` | Yes | Current user competencies. |
| `POST /competencies` | Yes | Add/update `skillName`, `category`, `level`. |
| `PUT /competencies/:id` | Yes | Updates a competency by `skillName` in the body; the `:id` is currently ignored. |
| `POST /skill-gap/analyze` | Yes | Optional `currentRole`, `targetRole`, `careerGoal`; returns calculated analysis. |
| `GET /skill-gap/history` | Yes | Returns one recalculated result, not a persisted history. |
| `POST /learning-path/generate` | Yes | Optional `goal`, `targetRole`; replaces that user’s existing in-memory path. |
| `GET /learning-path` | Yes | Gets a path; automatically generates one if absent. |
| `GET /courses`, `GET /igot/courses` | No | Optional `category`, `search`, `competencyTag`. Includes `sourceInfo` showing live vs fallback. |
| `GET /courses/recommended`, `GET /igot/recommendations` | Yes | Scores catalogue courses against current profile. |
| `GET /courses/:id`, `GET /igot/courses/:id` | No | Course lookup by internal/course/external ID. |
| `POST /materials/upload` | Yes | Either multipart `file` (20 MB max) or JSON `title`, `textContent`, optional `fileName`. |
| `GET /materials`, `GET /materials/:id` | No | List material or material plus chunks. |
| `DELETE /materials/:id` | Yes | Deletes material/chunks; does not check ownership or Admin role. |
| `POST /quiz/generate` | Yes | Topic or `sourceMaterialId`; optional difficulty and 3–10 question count. |
| `GET /quiz`, `GET /quiz/:id` | No | Lists/retrieves quizzes, including answers. |
| `POST /quiz/:id/submit` | Yes | `answers: [{questionId, selectedOption}]`; stores attempt and may adjust matching topic competency. |
| `GET /quiz/attempts/history` | Yes | Current user’s attempts. |
| `POST /ai/chat` | Yes | `message`, optional `documentId`; retrieves top 3 chunks, replies and stores the conversation. |
| `GET /ai/chat/history` | Yes | Current user’s in-memory conversation. |
| `GET /admin/dashboard`, `/admin/users`, `/admin/analytics` | Admin | Prototype aggregate data/directory/analytics. |

## 7. Core behaviours

### Authentication and authorization

Passwords are bcrypt-hashed. Successful login/register creates a JWT valid for seven days. The browser stores it in `localStorage` as `skillsphere_token`, automatically sends it on API calls, and protects route access client-side. The backend checks JWTs and checks role only for admin endpoints.

### Competencies and skill gap

Levels are numeric (normally 0–100); labels are computed as Beginner `<45`, Intermediate `45–64`, Advanced `65–84`, Expert `85+`. The skill-gap service compares profile skills with one of three hard-coded benchmarks: Senior Statistical Officer, Assistant Director (Data Analytics), or Director (Official Statistics & Governance). An unknown target role falls back to Senior Statistical Officer. Readiness is achieved-required percentage; gaps are prioritized by their size.

### Courses and iGOT

With `IGOT_API_ENABLED=true` plus a valid `IGOT_API_KEY`, the service requests `<IGOT_API_BASE_URL>/courses`, caches results for ten minutes, normalizes them, and exposes them as live. Otherwise it exposes the seeded prototype catalogue. Course navigation opens only verified HTTP(S) external URLs; iGOT items without one fall back to the official iGOT portal.

### Material ingestion, retrieval and AI

Uploaded data is decoded as text, not truly parsed by file format. It is split into 150-word chunks with 30-word overlap and embedded. Chat retrieves the three closest chunks; quiz generation retrieves four. Gemini uses `gemini-3.8-flash` for chat/MCQ/roadmap and `gemini-embedding-2-preview` for vectors. If no key or a Gemini call fails, the app still responds using canned domain content, a fixed question bank, a fixed 3-phase roadmap, and local hashed vectors.

## 8. Configuration

Copy `.env.example` to `.env.local`; do not commit `.env.local`. The Express server explicitly loads `.env` first and then `.env.local`, so local values override shared development defaults.

| Variable | Current effect |
| --- | --- |
| `GEMINI_API_KEY` | Enables Gemini chat, embeddings, MCQ generation and roadmap generation. Optional. |
| `IGOT_API_ENABLED`, `IGOT_API_BASE_URL`, `IGOT_API_KEY` | Enables live iGOT course fetch only when enabled is `true`/`1` and the key is non-empty/non-sample. |
| `IGOT_COURSE_LINKS_JSON` | Optional JSON object mapping a local `courseId` to its exact verified iGOT course URL. It makes prototype catalogue buttons open that course rather than the iGOT home page. |
| `JWT_SECRET` | Signing secret. Required to be a long unique deployment secret. The code has an insecure fallback. |
| `server/config/serviceAccountKey.json` | Server-only Firebase service-account credential used for Cloud Firestore. The file must remain untracked. |
| `PORT` | Documented in env but ignored by `server.ts`, which uses port 3000. |
| `OPENAI_API_KEY`, `APP_URL` | Present in example configuration but unused by current source. |

## 9. Known limitations and production blockers

These are factual current-state findings, not features to rely on:

1. **Only user/profile data is currently persisted in Firestore.** Courses, RAG materials, quizzes, paths, attempts, and chat remain in the local cache until their controllers are migrated.
2. **Privilege escalation on registration.** Public registration accepts `role: 'Admin'`. A production build must ignore this field and establish admins through a trusted workflow.
3. **Insecure default JWT secret.** The fallback secret and example value must be removed/rotated for deployment; require `JWT_SECRET` at startup.
4. **Authorization is incomplete.** Authenticated users can delete any material ID. Materials, courses and quiz contents are readable without authentication; quiz answers are exposed by GET endpoints.
5. **File-format claim exceeds implementation.** PDF/DOCX/PPTX buffers are UTF-8 decoded, not parsed with a PDF/Office parser. Binary uploads will create poor or meaningless RAG text.
6. **Admin metrics mix live and fixed data.** Several dashboard/analytics values are hard-coded and should not be treated as authoritative production reporting.
7. **iGOT integration is unverified.** It assumes a `/courses` endpoint and a response shape; credentials and a real contract are required before calling it a production integration.
8. **No test suite.** Type checking is the available automated verification; add API, permission, persistence and UI tests before deployment.

## 10. Safe change guide for coding assistants

- Start with `src/services/api.ts` and `server/routes/apiRoutes.ts`: they show the client/server contract.
- Keep type shapes in `src/types/index.ts` synchronized with controller responses.
- Keep Firebase service-account credentials server-side and use Firebase security rules to restrict direct client access.
- Preserve the fallback paths unless the product is intentionally made Gemini/iGOT-only.
- Treat user-uploaded material and AI output as untrusted. Add ownership checks, file-type parsing/scanning, rate limiting and output validation.
- When adding an authenticated route, enforce the policy on the server; `ProtectedRoute` is UX, not security.

## 11. Glossary

- **RAG:** Retrieval-Augmented Generation. Relevant uploaded text chunks are supplied to the AI prompt before it answers.
- **Embedding:** a numeric representation of text used to find semantically similar chunks.
- **iGOT Karmayogi:** Government of India learning/capacity-building ecosystem; this app can optionally read a course catalogue from it.
- **MoSPI:** Ministry of Statistics and Programme Implementation.
- **Fallback:** local deterministic behavior used when an external service/key is unavailable.
- **`dbStore`:** the actual runtime source of truth in this codebase; it is an in-memory class seeded at server startup.
