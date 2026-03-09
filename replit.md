# TextCoach

AI-powered text messaging coach that helps users craft, analyze, and practice difficult conversations.

## Architecture

- **Frontend**: Expo React Native with file-based routing (Expo Router)
- **Backend**: Express server with OpenAI API integration (via Replit AI Integrations)
- **State**: AsyncStorage for local persistence (XP, badges, progress)
- **AI**: OpenAI GPT-5.1 via streaming SSE endpoints

## Screens

- `/` - Home: Situation picker grid (6 preset situations + custom)
- `/coach` - Script generation with tone selection and copy-to-clipboard
- `/analyze` - Text analysis with AI-powered insights
- `/practice` - Roleplay practice with AI (inverted FlatList chat)
- `/profile` - User stats, XP/level, daily challenges, badges

## Key Files

- `app/` - All screen files (index, coach, analyze, practice, profile)
- `constants/colors.ts` - Theme colors (indigo/rose/emerald palette)
- `constants/data.ts` - Situations, tones, practice scenes, challenges, badges
- `lib/store.ts` - AsyncStorage persistence and XP/level logic
- `lib/stream.ts` - SSE streaming helper for AI endpoints
- `lib/user-context.tsx` - React context for user data across screens
- `lib/query-client.ts` - API URL and React Query config
- `server/routes.ts` - Express API routes (/api/coach, /api/analyze, /api/practice)

## API Endpoints

- `POST /api/coach` - Generate text scripts (streaming SSE)
- `POST /api/analyze` - Analyze text messages (streaming SSE)
- `POST /api/practice` - Practice roleplay chat (streaming SSE)

## Gamification

- XP earned: 25 per script, 30 per analysis, 40 per practice
- Levels based on cumulative XP (level * 150 XP per level)
- 6 badges unlocked by milestones
- Daily challenges with XP rewards
- Streak tracking

## Environment

- Backend: Port 5000
- Frontend (Expo): Port 8081
- OpenAI via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`
