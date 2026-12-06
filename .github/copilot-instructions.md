# Chez Bizzie Repository Instructions

## Stack and entry points

- React 18 + TypeScript + Vite, with SWC.
- Tailwind CSS, shadcn/Radix UI components, Framer Motion, React Router, and TanStack Query.
- Supabase provides authentication, database access, realtime updates, storage-backed content, and Edge Functions.
- The browser entry is `src/main.tsx`; providers and route composition start in `src/App.tsx`.
- Source aliases: `@/` maps to `src/`.
- Vite serves on `0.0.0.0:8080` for local development.

## Commands

Use npm for repository commands. README setup is `npm install` followed by `npm run dev`.

```sh
npm run dev       # Local Vite server on port 8080
npm run build     # Production build
npm run build:dev # Development-mode build
npm run lint      # ESLint over the repository
npm run preview   # Preview the built app
npx eslint src/path/to/file.tsx
npm run build -- --mode development
```

There is currently no test runner or test script, and no `*.test.*` / `*.spec.*` files. Do not invent a Vitest/Jest command when asked to run tests; validation currently means `npm run build` and `npm run lint`.

Baseline caveat: `npm run lint` currently exits with errors in existing shadcn-generated files and `tailwind.config.ts`; it also reports hook/Fast Refresh warnings. Check the diff-focused lint output before attributing a new failure to the change.

## Environment and generated data

- The frontend expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- The Supabase integration is centralized in `src/integrations/supabase/client.ts`.
- Do not edit `src/integrations/supabase/client.ts` or `src/integrations/supabase/types.ts` as generated Lovable/Supabase files. Update database types by regenerating them, not by hand unless the task explicitly changes generated output.
- Drizzle's schema file is intentionally blank. SQL migrations under `drizzle/migrations/` are the repository's migration source in current practice; `LOVABLE_DB_MIGRATION_URL` configures Drizzle migrations.
- Supabase Edge Functions live under `supabase/functions/`. The `track-play` function currently returns a paused-rewards response and must not be changed to award points unless that behavior is explicitly implemented with server-side verification.

## Application architecture

- `src/pages/` contains route-level screens. Routes are declared centrally in `src/components/PageTransitions.tsx`: `/`, `/gallery`, `/press`, `/events`, `/auth`, `/app`, and `*`.
- `src/App.tsx` owns global providers: TanStack Query, Supabase auth, tooltips/toasts, router, reduced-motion configuration, persistent audio, and route transitions.
- `src/contexts/AuthContext.tsx` is the auth API for components. It establishes `onAuthStateChange` before `getSession()`, and exposes `user`, `session`, `loading`, `signUp`, `signIn`, and `signOut`.
- `/app` is authenticated by `useAuth()` and redirects unauthenticated users to `/auth` with the current path and query as a redirect target.
- `src/hooks/useSiteContent.ts` uses TanStack Query for gallery, event, and press assets. Public gallery and press/event reads filter and sort on the server as shown in each query.
- `src/hooks/useTracks.ts` and `src/hooks/useUserPoints.ts` use direct Supabase state/effect or realtime patterns. Reuse existing hooks and Supabase RPC/realtime conventions rather than introducing a parallel data layer.
- `src/content/` holds curated static artist, track, and video metadata. Spotify IDs and featured order live there.
- `src/lib/press-downloads.ts` builds press-kit ZIPs in the browser with `fflate`. Press assets are public-site resources and should remain usable without authentication.

## Persistent audio and route behavior

- `AudioProvider` and `PersistentPlayer` are outside `PageTransitions` in `src/App.tsx`. Preserve this placement so Spotify playback survives pathname changes.
- Use `useAudio()` for track selection, playback state, seek, expand/collapse, and mounting. The provider reports Spotify IFrame API state; do not replace it with simulated local playback.
- Route transitions are keyed by `location.pathname`, not query parameters. They are opacity-only, respect `prefers-reduced-motion`, and preserve fixed player/navigation viewport behavior.
- Hash links on a page should use `HashPosition` behavior through `PageTransitions`; do not add page-level scrolling that fights route/query transitions.

## Booking and public/member flows

- Reuse `src/components/BookingForm.tsx` for both public press-kit inquiries and authenticated `/app` booking.
- `publicInquiry` means an anonymous booking is allowed. It inserts `booking_requests` with `user_id: null`; non-public booking stores the signed-in `user.id`.
- Preserve the session-storage draft in `BookingForm` for the authenticated redirect path. Zod validation, future-date checks, and exact insert field names are part of the existing contract.
- Public and authenticated booking rules are enforced by RLS and migrations under `drizzle/migrations/`, especially the public anon insert policy.

## Visual conventions

- Shared palette and font roles live in `src/index.css` as CSS variables and are exposed through `tailwind.config.ts`.
- Use Tailwind semantic classes such as `bg-background`, `text-primary`, `border-border`, `bg-brand`, and `font-heading`; avoid duplicating raw HSL palette values in pages/components.
- Fonts are self-hosted in `public/fonts/`: `Manrope` for body text and `Syne` for headings. Preserve this; do not introduce third-party font requests.
- The UI uses shadcn components from `src/components/ui/` with existing `class-variance-authority`/`cn` patterns.
- Fixed navigation and overlays should retain viewport positioning. The persistent player has safe-area and expanded/collapsed embed classes in `src/index.css`.

## Reward feature status

- BeatRewards concepts and target rates are documented in `README.md`, but the current implementation explicitly reports rewards as paused.
- Do not re-enable point awarding locally or in `track-play` as a UI-only change. Server-side validation and ledger rules are required before reward behavior can resume.
