# TextCoach

AI-powered text messaging coach that helps users craft, analyze, and practice difficult conversations.

## Architecture

- **Frontend**: Expo React Native with file-based routing (Expo Router)
- **Backend**: Express server with OpenAI API integration (via Replit AI Integrations)
- **State**: AsyncStorage for local persistence (XP, badges, progress)
- **AI**: OpenAI GPT via streaming SSE endpoints
- **Design**: Dark glassmorphism theme with glass-effect cards, gradient text, floating orbs

## Design System

- **Theme**: Dark purple/navy background (`#0F0A1A → #1A1035 → #0D1B2A`)
- **Font**: Plus Jakarta Sans (400/500/600/700/800 weights)
- **Glass Cards**: Semi-transparent (`rgba(255,255,255,0.06)`) with subtle borders
- **Gradients**: Purple-to-cyan (`#8B5CF6 → #06B6D4`) for XP bars and accents
- **Tab Bar**: Custom glassmorphic bottom tab bar with blur
- **Orbs**: Floating radial gradient decorations on backgrounds

## Screens

- `/onboarding` - 4-slide intro (swipe through, stored in AsyncStorage)
- `/(tabs)/` - Tab-based navigation (Home, Analyze, Practice, Profile)
- `/(tabs)/index` - Home: Expandable situation cards with example prompts
- `/(tabs)/analyze` - Text analysis with AI-powered insights
- `/(tabs)/practice` - Roleplay practice with AI (inverted FlatList chat)
- `/(tabs)/profile` - User stats, XP/level, daily challenges, badges
- `/coach` - Script generation with tone selection (pushed from Home)

## Freemium Usage Limits

Daily limits tracked in AsyncStorage (`@textcoach_daily`), resets each day:
- Coach: 3 free script generations/day
- Analyze: 2 free analyses/day
- Practice: 3 free sessions/day

When limit is reached, button turns red and shows "Upgrade to Unlock" with shield icon.

## ShareBar Component

Located at `components/ShareBar.tsx`. Placed below AI result cards.
Three buttons: Copy (expo-clipboard), WhatsApp (Linking/wa.me), iMessage (sms: scheme).

## Key Files

- `app/(tabs)/` - Tab screen files (index, analyze, practice, profile)
- `app/(tabs)/_layout.tsx` - Custom glassmorphic tab bar
- `app/coach.tsx` - Coach detail screen (stack-pushed from home)
- `app/onboarding.tsx` - Intro/onboarding slides
- `app/_layout.tsx` - Root layout with Plus Jakarta Sans font
- `components/DarkBackground.tsx` - Dark gradient background with floating orbs
- `components/GlassCard.tsx` - Reusable glass-effect card component
- `components/IconGlass.tsx` - Glass-style icon component
- `constants/colors.ts` - Dark theme colors
- `constants/data.ts` - Situations (with examples), tones, scenes, challenges, badges
- `lib/store.ts` - AsyncStorage persistence and XP/level logic
- `lib/stream.ts` - SSE streaming helper for AI endpoints
- `lib/user-context.tsx` - React context for user data across screens
- `lib/query-client.ts` - API URL and React Query config
- `server/routes.ts` - Express API routes (rate-limited)

## API Endpoints

- `POST /api/coach` - Generate text scripts (streaming SSE, rate-limited)
- `POST /api/analyze` - Analyze text messages (streaming SSE, rate-limited)
- `POST /api/practice` - Practice roleplay chat (streaming SSE, rate-limited)

## Gamification

- XP earned: 25 per script, 30 per analysis, 40 per practice
- Levels based on cumulative XP (level * 150 XP per level)
- 6 badges unlocked by milestones
- Daily challenges with XP rewards
- Streak tracking

## Subscriptions & Payments

- **Adapty SDK** - Handles in-app purchases and subscriptions
- **Pro Plan**: Unlock unlimited daily uses of all features
- **Mock Mode**: In dev/web, Adapty uses mock SDK with 3 plan tiers (Weekly $6.99, Monthly $14.99, Yearly $69.99)
- **Paywall**: Modal at `components/Paywall.tsx` with plan selection and purchase flow
- **Pro State**: Stored in AsyncStorage (`@textcoach_pro`), synced to `useUser()` context

## Environment

- Backend: Port 5000
- Frontend (Expo): Port 8081
- OpenAI via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`
- Adapty Public Key via `EXPO_PUBLIC_ADAPTY_PUBLIC_KEY` env var
