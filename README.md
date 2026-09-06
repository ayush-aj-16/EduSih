# SkillSphere AI 
**A full-stack competency and learning prototype for India’s Official Statistical System.**

SkillSphere AI supports learner profiles, skill-gap analysis, course recommendations, learning roadmaps, RAG materials, AI-assisted quizzes, chat, and a prototype admin view.

The complete plain-English technical reference is in `docs/PROJECT_REFERENCE.md`. It covers the architecture, every route and API endpoint, optional Gemini/iGOT integrations, demo credentials, configuration, data flow, and current production limitations.

# Tech Stack
* Frontend: React.js
* Backend: Node.js, Express
* Database: Cloud Firestore (Firebase Admin SDK)
* AI Integration: Google Gemini , chatgpt 

---

### Run Locally

Prerequisite: Node.js installed on your machine.

1. Install Dependencies: 
    ```bash
   npm install
2. Database Configuration :
This project uses Cloud Firestore. To run the backend locally, you must authenticate the server:

* Request the `serviceAccountKey.json` file via the team's private chat.

Place this file inside the server/config/ directory.

Security Warning: This file is gitignored. NEVER commit it to the repository!

3. Start the Server:
   ```Bash
   npm run dev

Open http://localhost:3000 to view the application.

