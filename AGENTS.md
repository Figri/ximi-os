<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project workflow

- Install dependencies with `npm ci`.
- Run `npm run check` after code changes.
- Run `npm run test:e2e` for UI, navigation, or responsive-layout changes.
- Keep browser tests isolated from the real Supabase project.
- Never commit `.env` files, access tokens, or Supabase secrets.
- Do not run destructive operations against production data without explicit approval.
