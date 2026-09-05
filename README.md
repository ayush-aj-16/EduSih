<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# SkillSphere AI

SkillSphere AI is a full-stack competency and learning prototype for India’s Official Statistical System. It supports learner profiles, skill-gap analysis, course recommendations, learning roadmaps, RAG materials, AI-assisted quizzes, chat, and a prototype admin view.

The complete plain-English technical reference is in [docs/PROJECT_REFERENCE.md](docs/PROJECT_REFERENCE.md). It covers the architecture, every route and API endpoint, optional Gemini/iGOT integrations, demo credentials, configuration, data flow, and current production limitations.

## Run locally

Prerequisite: Node.js.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. A Gemini key is optional; without it, AI features use built-in fallbacks. Run `npm run lint` for TypeScript checking and `npm run build` for a production build.

## Important

This prototype keeps application data in memory, so it resets when the server restarts. Do not deploy the included demo credentials, default JWT secret, or public admin-registration behavior. See the reference’s “Known limitations and production blockers” section before sharing it publicly.
