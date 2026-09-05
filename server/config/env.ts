import dotenv from 'dotenv';

// The Express server is started directly with tsx/node, not through Vite.
// Load local configuration before modules read process.env. `.env` remains a
// useful deployment fallback, while `.env.local` is the developer override.
dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local', override: true });
