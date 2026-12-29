# Oson Huquq — Architecture Audit (Phase 1)

## Purpose
This document records the current implementation baseline and the safe target architecture. It is intentionally documentation-only: no production HTML, user data, database schema, authentication settings, or RLS policies are changed in this phase.

## Current baseline (audited)
- The deployed application is centered on a single `index.html` file (about 644 KB in the inspected revision), containing the page markup, a large inline style block (about 89 KB), and a large inline script (about 410 KB).
- Existing user-facing areas include the home/test experience, legal terms, built-in legal guides, test collection management, profiles, username/password authentication, follows, premium purchase requests, and premium notifications.
- The browser application talks to the Supabase project through its existing client integration. Preserve the current project and its data.
- Existing public tables observed: `profiles`, `subscriptions`, `follows`, `test_collections`, `admin_testset_drafts`, `premium_requests`, and `premium_notifications`.
- Existing storage buckets observed: public `avatars`; private `premium-receipts` (2 MiB upload limit).
- Existing Edge Function observed: `username-auth` (signup, login, username change).
- Existing database function observed: `get_test_collection_questions` and security-definer `review_premium_request`.
- Existing RLS policies protect profile self-writes, subscription self-reads, follow self-writes, premium request ownership/admin review, notification ownership, and admin-only test collection/draft changes. Public profile/follow reads are enabled.
- Two duplicate HTML IDs were found: `profileAvatarFallback` and `profileEditAvatarFallback`. These must be resolved carefully when the markup is eventually modularized.

## Risks to address before feature expansion
1. A monolithic HTML/CSS/JS entry point increases regression risk and makes ownership boundaries unclear.
2. The current schema is sufficient for the existing features but does not yet represent a complete feed, posts/comments/reactions, direct messages, groups/memberships, user-created test ownership/visibility, learning history, or notification preferences.
3. Public profile reads need a deliberate field-level privacy review before adding more profile attributes. Do not place private fields in a publicly readable profile row.
4. Premium status must remain server-authoritative. Never trust a client-side flag, receipt upload, or user-editable profile value to grant entitlements.
5. Username lookup and updates need race-safe uniqueness enforcement and consistent normalization. Review database uniqueness constraints and Edge Function error handling before modifying auth.
6. Review storage policies and file validation before adding uploads. The private receipt bucket must remain private.
7. Keep administrative privileges in trusted server-side claims and policies; never infer admin status from client-side data.

## Target application structure (incremental migration)
Do not perform a one-shot rewrite. First introduce a maintainable structure around the current working page, then move one feature at a time while verifying behavior.

```text
/
  index.html                 # stable shell and mount points
  assets/
    styles/
      tokens.css             # color, spacing, typography, theme tokens
      base.css               # reset and shared primitives
      layout.css             # responsive shell/navigation
      components.css        # buttons, cards, dialogs, forms
    scripts/
      app.js                 # bootstrap and shared app state
      core/
        supabase.js           # existing client configuration/session
        auth.js               # current username auth/session handling
        navigation.js         # page/modal navigation
        theme.js              # day/night mode
        security.js           # client-side guards (never authorization)
      features/
        tests/
        terms/
        guides/
        profile/
        premium/
        social/               # introduced only when backed by schema
        groups/               # introduced only when backed by schema
      shared/
        dom.js
        dialogs.js
        validation.js
  docs/
    ARCHITECTURE.md
    FEATURE-MAP.md
  supabase/
    migrations/               # versioned, reviewed schema changes
    functions/                # edge functions and shared server code
```

The exact bundler/module strategy is to be chosen only after confirming the current GitHub Pages deployment constraints. If a build step is not available, use small, explicitly ordered ES modules and preserve the current static hosting path.

## Data model expansion map (proposal only; no tables created)
Add new domains only when their corresponding feature is authorized and ready:
- Social: `posts`, `post_media`, `post_comments`, `post_reactions`, `post_saves`.
- Messaging: `conversations`, `conversation_members`, `messages`, `message_reads`.
- Communities: `groups`, `group_members`, `group_posts`, `group_invites`.
- User test builder: `user_test_sets`, `user_test_questions`, `user_test_attempts`, `user_test_answers`.
- Learning analytics: `learning_sessions`, `test_attempts`, `test_attempt_answers`, `user_bookmarks`, `user_notes`, `user_read_progress`.
- Notifications: extend through a single notification model with recipient ownership, event type, read state, and safe metadata.

Every new table must have explicit ownership, foreign keys, constraints, indexes, RLS policies, and tests. Public content and private user records must be separated where practical. Use pagination for feeds and history; do not fetch unbounded collections.

## Safe implementation sequence
1. Keep the current production branch unchanged; work on a dedicated feature branch.
2. Add smoke tests or a repeatable manual test checklist for current flows before refactoring.
3. Resolve duplicate IDs and extract shared tokens/styles without changing appearance or behavior.
4. Extract JavaScript modules in small slices, keeping the old entry points compatible until each slice is verified.
5. Add database migrations separately from front-end changes. Review SQL, RLS, and rollback behavior before applying.
6. Add each new product domain only in its authorized roadmap phase.
7. Test desktop/mobile, light/dark themes, signed-out/signed-in/admin roles, and regression paths after each slice.

## Phase 1 boundaries
Included: repository and database audit, current feature inventory, risk register, target architecture, safe migration plan.
Not included: homepage redesign, feature implementation, schema changes, data migrations, auth changes, payment changes, or production deployment.

## Regression checklist for the existing application
- Home loads and existing navigation opens/closes correctly.
- Existing legal guides and terminology search still render.
- Built-in and custom test collections load; test start, answer selection, timer/progress, finish, review, and restart work.
- Admin-only test collection creation/edit/delete remains restricted.
- Username signup/login/logout and profile editing work.
- Follow/unfollow and follower/following lists remain correct.
- Premium request submission, private receipt handling, admin review, and user notifications work.
- Light/dark theme persists and all dialogs close correctly.
- No emoji or sticker is introduced into the product UI.
